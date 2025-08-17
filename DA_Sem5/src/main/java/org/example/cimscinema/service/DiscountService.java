package org.example.cimscinema.service;

import org.example.cimscinema.dto.DiscountDTO;
import org.example.cimscinema.entity.Account;
import org.example.cimscinema.entity.Discount;
import org.example.cimscinema.entity.MemberDiscountCode;
import org.example.cimscinema.entity.Membership;
import org.example.cimscinema.repository.AccountRepository;
import org.example.cimscinema.repository.DiscountRepository;
import org.example.cimscinema.repository.MemberDiscountCodeRepository;
import org.example.cimscinema.repository.MembershipRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Service
public class DiscountService {
    @Autowired
    private AccountRepository accountRepo;

    @Autowired
    private DiscountRepository discountRepository;

    @Autowired
    private MembershipRepository membershipRepository;

    @Autowired
    private MemberDiscountCodeRepository memberDiscountCodeRepository;

    public List<Discount> getAll() {
        return discountRepository.findAll();
    }

    public Discount create(DiscountDTO dto) {
        Discount d = new Discount();
        d.setDiscountCode(dto.discountCode);
        d.setDescription(dto.description);
        d.setDiscountPercentage(dto.discountPercentage);
        d.setStartDate(dto.startDate);
        d.setEndDate(dto.endDate);
        d.setIsActive(dto.isActive);
        d.setPointCost(dto.pointCost != null ? dto.pointCost : 0);
        d.setUsageLimit(dto.usageLimit != null ? dto.usageLimit : 999);
        return discountRepository.save(d);
    }

    public Discount update(Long id, DiscountDTO dto) {
        Discount d = discountRepository.findById(id).orElse(null);
        if (d == null) {
            return null;
        }
        d.setDescription(dto.description);
        d.setDiscountPercentage(dto.discountPercentage);
        d.setStartDate(dto.startDate);
        d.setEndDate(dto.endDate);
        d.setIsActive(dto.isActive);
        d.setPointCost(dto.pointCost != null ? dto.pointCost : 0);
        d.setUsageLimit(dto.usageLimit != null ? dto.usageLimit : 0);
        return discountRepository.save(d);
    }

    public Discount getById(Long id) {
        return discountRepository.findById(id).orElse(null);
    }

    public RedeemResponse redeemDiscount(Long discountId) {
        System.out.println("Redeeming discount with ID: " + discountId);

        // Kiểm tra xác thực
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()) {
            System.out.println("Authentication failed: User not logged in");
            return new RedeemResponse(false, null, "Bạn cần đăng nhập để đổi mã!");
        }

        String username = authentication.getName();
        System.out.println("Username: " + username);

        // Kiểm tra tài khoản
        Optional<Account> accountOpt = accountRepo.findByEmail(username);
        if (!accountOpt.isPresent()) {
            System.out.println("Account not found for email: " + username);
            return new RedeemResponse(false, null, "Tài khoản không tồn tại!");
        }
        Account account = accountOpt.get();

        // Kiểm tra tư cách thành viên
        Optional<Membership> membershipOpt = membershipRepository.findByAccountId(account.getAccountId());
        if (!membershipOpt.isPresent()) {
            System.out.println("Membership not found for accountId: " + account.getAccountId());
            return new RedeemResponse(false, null, "Bạn chưa là thành viên!");
        }
        Membership membership = membershipOpt.get();

        // Kiểm tra mã giảm giá
        Optional<Discount> discountOpt = discountRepository.findById(discountId);
        if (!discountOpt.isPresent()) {
            System.out.println("Discount not found for ID: " + discountId);
            return new RedeemResponse(false, null, "Mã giảm giá không tồn tại!");
        }
        Discount discount = discountOpt.get();

        System.out.println("Discount details: isActive=" + discount.getIsActive() +
                ", endDate=" + discount.getEndDate() +
                ", usageLimit=" + discount.getUsageLimit());
        if (!discount.getIsActive() || discount.getEndDate().isBefore(LocalDate.now())) {
            return new RedeemResponse(false, null, "Mã giảm giá đã hết hạn hoặc không hoạt động!");
        }

        if (discount.getUsageLimit() != 999 && discount.getUsageLimit() <= 0) {
            return new RedeemResponse(false, null, "Mã giảm giá đã hết lượt sử dụng!");
        }

        // Kiểm tra xem người dùng đã đổi mã này chưa
        List<MemberDiscountCode> existingCodes = memberDiscountCodeRepository.findByMembershipIDAndDiscountID(
                membership.getMembershipId(), discountId);
        if (existingCodes.stream().anyMatch(code -> !code.isUsed())) {
            System.out.println("User already redeemed this discount and it is not used yet: " + discountId);
            return new RedeemResponse(false, null, "Bạn đã đổi mã này rồi và chưa sử dụng! Vui lòng sử dụng hoặc chọn mã khác.");
        }

        // Kiểm tra điểm
        System.out.println("Membership loyaltyPoints: " + membership.getLoyaltyPoints() +
                ", discount pointCost: " + discount.getPointCost());
        if (membership.getLoyaltyPoints() < discount.getPointCost()) {
            return new RedeemResponse(false, null, "Bạn không đủ điểm để đổi mã này!");
        }

        // Cập nhật điểm và giới hạn sử dụng
        try {
            membership.setLoyaltyPoints(membership.getLoyaltyPoints() - discount.getPointCost());
            membershipRepository.save(membership);

            if (discount.getUsageLimit() != 999) {
                discount.setUsageLimit(discount.getUsageLimit() - 1);
                discountRepository.save(discount);
            }

            // Lưu mã đã đổi
            MemberDiscountCode memberDiscountCode = new MemberDiscountCode();
            memberDiscountCode.setMembershipID(membership.getMembershipId());
            memberDiscountCode.setDiscountID(discountId);
            memberDiscountCode.setDiscountCode(discount.getDiscountCode());
            memberDiscountCode.setUsed(false);
            System.out.println("Saving MemberDiscountCode for membershipId: " + membership.getMembershipId());
            memberDiscountCode = memberDiscountCodeRepository.save(memberDiscountCode);

            return new RedeemResponse(true, memberDiscountCode, "Đổi mã thành công!");
        } catch (Exception e) {
            System.out.println("Error saving data: " + e.getMessage());
            return new RedeemResponse(false, null, "Lỗi hệ thống, vui lòng thử lại!");
        }
    }

    public static class RedeemResponse {
        private boolean success;
        private MemberDiscountCode code;
        private String message;

        public RedeemResponse(boolean success, MemberDiscountCode code, String message) {
            this.success = success;
            this.code = code;
            this.message = message;
        }

        public boolean isSuccess() {
            return success;
        }

        public MemberDiscountCode getCode() {
            return code;
        }

        public String getMessage() {
            return message;
        }
    }
}