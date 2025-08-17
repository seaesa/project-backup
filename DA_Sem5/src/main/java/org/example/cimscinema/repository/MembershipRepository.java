package org.example.cimscinema.repository;

import org.example.cimscinema.entity.Membership;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface MembershipRepository extends JpaRepository<Membership, Long> {
    
    // Find by account ID
    Optional<Membership> findByAccountId(Long accountId);
    
    // Find by email
    Optional<Membership> findByEmail(String email);
    
    // Find by phone
    Optional<Membership> findByPhone(String phone);
    
    // Check if membership exists for account
    boolean existsByAccountId(Long accountId);
    
    // Check if email is already registered
    boolean existsByEmail(String email);
    
    // Check if phone is already registered
    boolean existsByPhone(String phone);
    
    // Find by status
    List<Membership> findByStatus(String status);
    
    // Find by membership level
    List<Membership> findByMembershipLevel(String membershipLevel);
    
    // Search memberships by name, email or phone
    @Query("SELECT m FROM Membership m WHERE " +
           "LOWER(m.fullName) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           "LOWER(m.email) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           "m.phone LIKE CONCAT('%', :keyword, '%')")
    List<Membership> searchByKeyword(@Param("keyword") String keyword);
    
    // Get membership with account info
    @Query("SELECT m FROM Membership m LEFT JOIN FETCH m.account WHERE m.membershipId = :id")
    Optional<Membership> findByIdWithAccount(@Param("id") Long id);
    
    // Get all memberships with account info
    @Query("SELECT m FROM Membership m LEFT JOIN FETCH m.account")
    List<Membership> findAllWithAccount();
} 