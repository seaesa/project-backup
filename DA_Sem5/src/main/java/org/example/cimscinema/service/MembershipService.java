package org.example.cimscinema.service;

import org.example.cimscinema.dto.MembershipDTO;
import org.example.cimscinema.dto.MembershipResponseDTO;
import org.example.cimscinema.entity.Account;
import org.example.cimscinema.entity.Membership;
import org.example.cimscinema.repository.AccountRepository;
import org.example.cimscinema.repository.MembershipRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@Transactional
public class MembershipService {

    @Autowired
    private MembershipRepository membershipRepository;

    @Autowired
    private AccountRepository accountRepository;

    // Create new membership
    public MembershipResponseDTO createMembership(MembershipDTO membershipDTO) {
        // Check if account exists
        Optional<Account> accountOpt = accountRepository.findById(membershipDTO.getAccountId());
        if (accountOpt.isEmpty()) {
            throw new RuntimeException("Account không tồn tại");
        }

        // Check if account already has membership
        if (membershipRepository.existsByAccountId(membershipDTO.getAccountId())) {
            throw new RuntimeException("Account này đã có membership");
        }

        // Check if email is already registered
        if (membershipRepository.existsByEmail(membershipDTO.getEmail())) {
            throw new RuntimeException("Email này đã được đăng ký");
        }

        // Check if phone is already registered
        if (membershipRepository.existsByPhone(membershipDTO.getPhone())) {
            throw new RuntimeException("Số điện thoại này đã được đăng ký");
        }

        // Create new membership
        Membership membership = new Membership();
        membership.setAccountId(membershipDTO.getAccountId());
        membership.setFullName(membershipDTO.getFullName());
        membership.setEmail(membershipDTO.getEmail());
        membership.setPhone(membershipDTO.getPhone());
        membership.setJoinDate(membershipDTO.getJoinDate() != null ? membershipDTO.getJoinDate() : LocalDate.now());
        membership.setStatus("ACTIVE");
        membership.setLoyaltyPoints(0);
        membership.setMembershipLevel("Thành viên");

        Membership savedMembership = membershipRepository.save(membership);
        return convertToResponseDTO(savedMembership);
    }

    // Get all memberships
    public List<MembershipResponseDTO> getAllMemberships() {
        List<Membership> memberships = membershipRepository.findAllWithAccount();
        return memberships.stream()
                .map(this::convertToResponseDTO)
                .collect(Collectors.toList());
    }

    // Get membership by ID
    public Optional<MembershipResponseDTO> getMembershipById(Long id) {
        Optional<Membership> membershipOpt = membershipRepository.findById(id);
        return membershipOpt.map(this::convertToResponseDTO);
    }

    // Get membership by account ID
    public Optional<MembershipResponseDTO> getMembershipByAccountId(Long accountId) {
        Optional<Membership> membershipOpt = membershipRepository.findByAccountId(accountId);
        return membershipOpt.map(this::convertToResponseDTO);
    }

    // Get membership by phone
    public Optional<MembershipResponseDTO> getMembershipByPhone(String phone) {
        Optional<Membership> membershipOpt = membershipRepository.findByPhone(phone);
        return membershipOpt.map(this::convertToResponseDTO);
    }

    // Update membership
    public MembershipResponseDTO updateMembership(Long id, MembershipDTO membershipDTO) {
        Optional<Membership> membershipOpt = membershipRepository.findById(id);
        if (!membershipOpt.isEmpty()) {
            throw new RuntimeException("Membership không tồn tại");
        }

        Membership membership = membershipOpt.get();

        // Check if email is already registered by another membership
        if (!membership.getEmail().equals(membershipDTO.getEmail()) &&
                membershipRepository.existsByEmail(membershipDTO.getEmail())) {
            throw new RuntimeException("Email này đã được đăng ký");
        }

        // Check if phone is already registered by another membership
        if (!membership.getPhone().equals(membershipDTO.getPhone()) &&
                membershipRepository.existsByPhone(membershipDTO.getPhone())) {
            throw new RuntimeException("Số điện thoại này đã được đăng ký");
        }

        // Update membership info
        membership.setFullName(membershipDTO.getFullName());
        membership.setEmail(membershipDTO.getEmail());
        membership.setPhone(membershipDTO.getPhone());
        if (membershipDTO.getJoinDate() != null) {
            membership.setJoinDate(membershipDTO.getJoinDate());
        }
        membership.setMembershipLevel("Thành viên");

        Membership savedMembership = membershipRepository.save(membership);
        return convertToResponseDTO(savedMembership);
    }

    // Update membership status
    public MembershipResponseDTO updateMembershipStatus(Long id, String status) {
        Optional<Membership> membershipOpt = membershipRepository.findById(id);
        if (membershipOpt.isEmpty()) {
            throw new RuntimeException("Membership không tồn tại");
        }

        Membership membership = membershipOpt.get();
        membership.setStatus(status);

        Membership savedMembership = membershipRepository.save(membership);
        return convertToResponseDTO(savedMembership);
    }

    // Update loyalty points
    public MembershipResponseDTO updateLoyaltyPoints(Long id, Integer points) {
        Optional<Membership> membershipOpt = membershipRepository.findById(id);
        if (membershipOpt.isEmpty()) {
            throw new RuntimeException("Membership không tồn tại");
        }

        Membership membership = membershipOpt.get();
        membership.setLoyaltyPoints(points);
        membership.setMembershipLevel("Thành viên");

        Membership savedMembership = membershipRepository.save(membership);
        System.out.println("Updated loyalty points for membershipId: " + id + ", new points: " + points);
        return convertToResponseDTO(savedMembership);
    }

    // Delete membership
    public void deleteMembership(Long id) {
        if (!membershipRepository.existsById(id)) {
            throw new RuntimeException("Membership không tồn tại");
        }
        membershipRepository.deleteById(id);
    }

    // Search memberships
    public List<MembershipResponseDTO> searchMemberships(String keyword) {
        List<Membership> memberships = membershipRepository.searchByKeyword(keyword);
        return memberships.stream()
                .map(this::convertToResponseDTO)
                .collect(Collectors.toList());
    }

    // Get memberships by status
    public List<MembershipResponseDTO> getMembershipsByStatus(String status) {
        List<Membership> memberships = membershipRepository.findByStatus(status);
        return memberships.stream()
                .map(this::convertToResponseDTO)
                .collect(Collectors.toList());
    }

    // Convert entity to response DTO
    private MembershipResponseDTO convertToResponseDTO(Membership membership) {
        MembershipResponseDTO dto = new MembershipResponseDTO();
        dto.setMembershipId(membership.getMembershipId());
        dto.setAccountId(membership.getAccountId());
        dto.setFullName(membership.getFullName());
        dto.setEmail(membership.getEmail());
        dto.setPhone(membership.getPhone());
        dto.setJoinDate(membership.getJoinDate());
        dto.setStatus(membership.getStatus());
        dto.setLoyaltyPoints(membership.getLoyaltyPoints());
        dto.setMembershipLevel(membership.getMembershipLevel());
        // Add account info if available
        if (membership.getAccount() != null) {
            dto.setAccountUsername(membership.getAccount().getFullName());
            dto.setAccountEmail(membership.getAccount().getEmail());
        }

        return dto;
    }

    // Convert DTO to entity
    public Membership convertToEntity(MembershipResponseDTO dto) {
        Membership membership = new Membership();
        membership.setMembershipId(dto.getMembershipId());
        membership.setAccountId(dto.getAccountId());
        membership.setFullName(dto.getFullName());
        membership.setEmail(dto.getEmail());
        membership.setPhone(dto.getPhone());
        membership.setJoinDate(dto.getJoinDate());
        membership.setStatus(dto.getStatus());
        membership.setLoyaltyPoints(dto.getLoyaltyPoints() );
        membership.setMembershipLevel(dto.getMembershipLevel());
        return membership;
    }
}