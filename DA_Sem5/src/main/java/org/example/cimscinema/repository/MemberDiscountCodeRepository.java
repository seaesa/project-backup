package org.example.cimscinema.repository;

import org.example.cimscinema.entity.MemberDiscountCode;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface MemberDiscountCodeRepository extends JpaRepository<MemberDiscountCode, Long> {
    List<MemberDiscountCode> findByMembershipIDAndDiscountID(Long membershipID, Long discountID);
    List<MemberDiscountCode> findByMembership_Account_AccountId(Long accountId);
    List<MemberDiscountCode> findByMembership_Account_AccountIdAndIsUsedFalse(Long accountId);
}