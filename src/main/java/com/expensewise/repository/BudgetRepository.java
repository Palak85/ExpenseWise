package com.expensewise.repository;

import com.expensewise.entity.Budget;
import com.expensewise.entity.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;

/**
 * BudgetRepository provides database CRUD and search operations for budgets.
 */
@Repository
public interface BudgetRepository extends JpaRepository<Budget, Long> {

    /**
     * Find a user's budget limit for a specific month and year combination.
     */
    Optional<Budget> findByUserAndMonthAndYear(User user, Integer month, Integer year);

    /**
     * Check if a budget limit has already been set for a month/year combination.
     */
    boolean existsByUserAndMonthAndYear(User user, Integer month, Integer year);

    /**
     * Fetch a paginated history of budget limits configured by the user.
     */
    Page<Budget> findByUser(User user, Pageable pageable);
}
