package org.example.cimscinema.repository;

import org.example.cimscinema.entity.Account;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

public interface AccountRepository extends JpaRepository<Account, Long> {
    @Query("SELECT a FROM Account a WHERE a.email = :email")
    Optional<Account> findByEmail(String email);

    @Query("SELECT a FROM Account a WHERE a.phoneNumber = :phoneNumber")
    Optional<Account> findByPhoneNumber(String phoneNumber);

    @Query("SELECT a FROM Account a WHERE (a.phoneNumber = :identifier OR a.email = :identifier) AND a.isActive = true")
    Optional<Account> findByPhoneOrEmailAndIsActive(String identifier);

    @Query("SELECT a FROM Account a WHERE a.branch.branchId = :branchId AND a.role.roleName = :roleName")
    List<Account> findByBranchIdAndRoleName(Long branchId, String roleName);
    
    @Query("SELECT a FROM Account a WHERE a.isActive = true")
    Optional<Account> findActiveAccount();

}