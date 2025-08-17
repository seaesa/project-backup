package org.example.cimscinema.controller;

import lombok.RequiredArgsConstructor;
import org.example.cimscinema.dto.DiscountDTO;
import org.example.cimscinema.dto.MemberDiscountCodeDTO;
import org.example.cimscinema.entity.Discount;
import org.example.cimscinema.entity.MemberDiscountCode;
import org.example.cimscinema.repository.MemberDiscountCodeRepository;
import org.example.cimscinema.service.DiscountService;
import org.example.cimscinema.service.JwtService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class DiscountController {
    private final DiscountService discountService;
    private final JwtService jwtService;
    private final MemberDiscountCodeRepository memberDiscountCodeRepository;

    @GetMapping("/discounts")
    public String getAllDiscounts(Model model) {
        List<Discount> discounts = discountService.getAll();
        model.addAttribute("discounts", discounts);
        return "discount";
    }

    @PostMapping("/discounts")
    @PreAuthorize("hasRole('ADMIN')")
    @ResponseBody
    public Discount createDiscount(@RequestBody DiscountDTO dto) {
        return discountService.create(dto);
    }

    @PutMapping("/discounts/{id}")
    @ResponseBody
    public Discount updateDiscount(@PathVariable Long id, @RequestBody DiscountDTO dto) {
        return discountService.update(id, dto);
    }


    @GetMapping("/discounts/{id}")
    public String getDiscountDetails(@PathVariable Long id, Model model) {
        Discount discount = discountService.getById(id);
        model.addAttribute("discount", discount);
        return "discount-detail";
    }

    @GetMapping("/discounts/data")
    @ResponseBody
    public List<Discount> getDiscountsData() {
        return discountService.getAll();
    }

    @PostMapping("/discounts/redeem")
    @PreAuthorize("hasRole('USER')")
    @ResponseBody
    public ResponseEntity<?> redeemDiscount(@RequestBody RedeemRequest request) {
        DiscountService.RedeemResponse response = discountService.redeemDiscount(request.getDiscountId());
        Map<String, Object> responseMap = new HashMap<>();
        responseMap.put("success", response.isSuccess());
        responseMap.put("message", response.getMessage());
        if (response.getCode() != null) {
            responseMap.put("code", response.getCode());
        }
        return ResponseEntity.ok(responseMap);
    }

    @GetMapping("/discounts/redeemed")
    public ResponseEntity<List<MemberDiscountCodeDTO>> getRedeemedDiscounts(@RequestParam Long accountId) {
        List<MemberDiscountCode> redeemed = memberDiscountCodeRepository.findByMembership_Account_AccountIdAndIsUsedFalse(accountId);

        List<MemberDiscountCodeDTO> dtos = redeemed.stream()
                .map(code -> {
                    MemberDiscountCodeDTO dto = new MemberDiscountCodeDTO();
                    dto.setRedeemedId(code.getRedeemedID());
                    dto.setDiscountId(code.getDiscountID());
                    dto.setDiscountCode(code.getDiscountCode());
                    dto.setDiscountPercentage(code.getDiscount() != null ? code.getDiscount().getDiscountPercentage() : BigDecimal.ZERO);
                    dto.setUsed(code.isUsed());
                    return dto;
                })
                .collect(Collectors.toList());

        return ResponseEntity.ok(dtos);
    }

    @PutMapping("/member-discounts/{redeemedId}/use")
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<?> markDiscountAsUsed(@PathVariable Long redeemedId, @RequestBody Map<String, Boolean> payload) {
        Boolean isUsed = payload.get("isUsed");
        if (isUsed == null || !isUsed) {
            return ResponseEntity.badRequest().body("isUsed phải là true");
        }
        return memberDiscountCodeRepository.findById(redeemedId)
                .map(code -> {
                    if (code.isUsed()) {
                        return ResponseEntity.badRequest().body("Mã giảm giá đã được sử dụng");
                    }
                    code.setUsed(true);
                    memberDiscountCodeRepository.save(code);
                    return ResponseEntity.ok().build();
                })
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    public static class RedeemRequest {
        private Long discountId;

        public Long getDiscountId() {
            return discountId;
        }

        public void setDiscountId(Long discountId) {
            this.discountId = discountId;
        }
    }
}