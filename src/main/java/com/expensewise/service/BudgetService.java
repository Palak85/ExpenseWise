package com.expensewise.service;

import com.expensewise.dto.request.BudgetRequest;
import com.expensewise.dto.response.BudgetResponse;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

/**
 * BudgetService manages set limits, queries, updates, and metrics analysis.
 */
public interface BudgetService {

    /**
     * Configure a spending limit target for a specific month and year.
     */
    BudgetResponse setBudget(BudgetRequest request, String userEmail);

    /**
     * Retrieve budget details by database ID, validating ownership.
     */
    BudgetResponse getBudgetById(Long id, String userEmail);

    /**
     * Find a user's budget details for a specific month and year.
     */
    BudgetResponse getBudgetByMonthAndYear(Integer month, Integer year, String userEmail);

    /**
     * Fetch a paginated history of configured budget targets.
     */
    Page<BudgetResponse> getAllBudgets(String userEmail, Pageable pageable);

    /**
     * Edit a monthly spending target, validating ownership.
     */
    BudgetResponse updateBudget(Long id, BudgetRequest request, String userEmail);

    /**
     * Remove a monthly spending target.
     */
    void deleteBudget(Long id, String userEmail);
}
