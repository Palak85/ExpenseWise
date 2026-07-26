package com.expensewise.service;

import com.expensewise.dto.request.BudgetRequest;
import com.expensewise.dto.response.BudgetResponse;
import com.expensewise.entity.Budget;
import com.expensewise.entity.User;
import com.expensewise.exception.ResourceNotFoundException;
import com.expensewise.mapper.BudgetMapper;
import com.expensewise.repository.BudgetRepository;
import com.expensewise.repository.TransactionRepository;
import com.expensewise.repository.UserRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;

/**
 * BudgetServiceImpl implements business logic and calculations for budgets.
 */
@Service
@Transactional
public class BudgetServiceImpl implements BudgetService {

    private final BudgetRepository budgetRepository;
    private final UserRepository userRepository;
    private final TransactionRepository transactionRepository;

    public BudgetServiceImpl(BudgetRepository budgetRepository,
                             UserRepository userRepository,
                             TransactionRepository transactionRepository) {
        this.budgetRepository = budgetRepository;
        this.userRepository = userRepository;
        this.transactionRepository = transactionRepository;
    }

    @Override
    public BudgetResponse setBudget(BudgetRequest request, String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + userEmail));

        // Enforce that only one budget is set per month/year
        if (budgetRepository.existsByUserAndMonthAndYear(user, request.getMonth(), request.getYear())) {
            throw new IllegalArgumentException("A budget has already been defined for " + 
                    request.getMonth() + "/" + request.getYear() + ". Use Edit to modify.");
        }

        Budget budget = BudgetMapper.toEntity(request);
        budget.setUser(user);

        Budget savedBudget = budgetRepository.save(budget);
        
        // Calculate dynamic values
        BigDecimal used = transactionRepository.getSumOfExpensesByUserAndMonthAndYear(user, savedBudget.getMonth(), savedBudget.getYear());

        return BudgetMapper.toResponse(savedBudget, used);
    }

    @Override
    @Transactional(readOnly = true)
    public BudgetResponse getBudgetById(Long id, String userEmail) {
        Budget budget = budgetRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Budget target not found with ID: " + id));

        validateOwnership(budget, userEmail);

        BigDecimal used = transactionRepository.getSumOfExpensesByUserAndMonthAndYear(budget.getUser(), budget.getMonth(), budget.getYear());
        return BudgetMapper.toResponse(budget, used);
    }

    @Override
    @Transactional(readOnly = true)
    public BudgetResponse getBudgetByMonthAndYear(Integer month, Integer year, String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + userEmail));

        Budget budget = budgetRepository.findByUserAndMonthAndYear(user, month, year)
                .orElseThrow(() -> new ResourceNotFoundException("No budget set for " + month + "/" + year));

        BigDecimal used = transactionRepository.getSumOfExpensesByUserAndMonthAndYear(user, budget.getMonth(), budget.getYear());
        return BudgetMapper.toResponse(budget, used);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<BudgetResponse> getAllBudgets(String userEmail, Pageable pageable) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + userEmail));

        Page<Budget> budgets = budgetRepository.findByUser(user, pageable);
        
        // Map elements dynamically while querying transaction amounts
        return budgets.map(budget -> {
            BigDecimal used = transactionRepository.getSumOfExpensesByUserAndMonthAndYear(user, budget.getMonth(), budget.getYear());
            return BudgetMapper.toResponse(budget, used);
        });
    }

    @Override
    public BudgetResponse updateBudget(Long id, BudgetRequest request, String userEmail) {
        Budget budget = budgetRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Budget target not found with ID: " + id));

        validateOwnership(budget, userEmail);

        // Ensure unique constraint is not violated if month or year is edited
        if (!budget.getMonth().equals(request.getMonth()) || !budget.getYear().equals(request.getYear())) {
            if (budgetRepository.existsByUserAndMonthAndYear(budget.getUser(), request.getMonth(), request.getYear())) {
                throw new IllegalArgumentException("A budget has already been defined for " + 
                        request.getMonth() + "/" + request.getYear());
            }
        }

        budget.setAmount(request.getAmount());
        budget.setMonth(request.getMonth());
        budget.setYear(request.getYear());

        Budget updatedBudget = budgetRepository.save(budget);
        BigDecimal used = transactionRepository.getSumOfExpensesByUserAndMonthAndYear(updatedBudget.getUser(), updatedBudget.getMonth(), updatedBudget.getYear());

        return BudgetMapper.toResponse(updatedBudget, used);
    }

    @Override
    public void deleteBudget(Long id, String userEmail) {
        Budget budget = budgetRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Budget target not found with ID: " + id));

        validateOwnership(budget, userEmail);

        budgetRepository.delete(budget);
    }

    private void validateOwnership(Budget budget, String userEmail) {
        if (!budget.getUser().getEmail().equals(userEmail)) {
            throw new AccessDeniedException("Access denied: You do not own this budget target");
        }
    }
}
