package com.expensewise.controller;

import com.expensewise.dto.request.BudgetRequest;
import com.expensewise.dto.response.BudgetResponse;
import com.expensewise.service.BudgetService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

/**
 * BudgetController manages REST API endpoints for monthly budget limits.
 */
@RestController
@RequestMapping("/api/budgets")
public class BudgetController {

    private final BudgetService budgetService;

    public BudgetController(BudgetService budgetService) {
        this.budgetService = budgetService;
    }

    /**
     * POST /api/budgets : Set a new budget limit.
     */
    @PostMapping
    public ResponseEntity<BudgetResponse> setBudget(
            @Valid @RequestBody BudgetRequest request,
            Authentication authentication) {
        
        String userEmail = authentication.getName();
        BudgetResponse response = budgetService.setBudget(request, userEmail);
        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

    /**
     * GET /api/budgets/{id} : Retrieve a specific budget by database ID.
     */
    @GetMapping("/{id}")
    public ResponseEntity<BudgetResponse> getBudgetById(
            @PathVariable Long id,
            Authentication authentication) {
        
        String userEmail = authentication.getName();
        BudgetResponse response = budgetService.getBudgetById(id, userEmail);
        return ResponseEntity.ok(response);
    }

    /**
     * GET /api/budgets/search : Retrieve budget target for specific month and year.
     * Example URL: http://localhost:8080/api/budgets/search?month=7&year=2026
     */
    @GetMapping("/search")
    public ResponseEntity<BudgetResponse> getBudgetByMonthAndYear(
            @RequestParam Integer month,
            @RequestParam Integer year,
            Authentication authentication) {
        
        String userEmail = authentication.getName();
        BudgetResponse response = budgetService.getBudgetByMonthAndYear(month, year, userEmail);
        return ResponseEntity.ok(response);
    }

    /**
     * GET /api/budgets : Get all budget history paginated for the user.
     */
    @GetMapping
    public ResponseEntity<Page<BudgetResponse>> getAllBudgets(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "year,desc") String sort,
            Authentication authentication) {

        String userEmail = authentication.getName();
        String[] sortParams = sort.split(",");
        String sortProperty = sortParams[0];
        Sort.Direction sortDirection = (sortParams.length > 1 && "asc".equalsIgnoreCase(sortParams[1])) 
                ? Sort.Direction.ASC 
                : Sort.Direction.DESC;

        Pageable pageable = PageRequest.of(page, size, Sort.by(sortDirection, sortProperty));
        Page<BudgetResponse> responsePage = budgetService.getAllBudgets(userEmail, pageable);
        return ResponseEntity.ok(responsePage);
    }

    /**
     * PUT /api/budgets/{id} : Update an existing budget target.
     */
    @PutMapping("/{id}")
    public ResponseEntity<BudgetResponse> updateBudget(
            @PathVariable Long id,
            @Valid @RequestBody BudgetRequest request,
            Authentication authentication) {

        String userEmail = authentication.getName();
        BudgetResponse response = budgetService.updateBudget(id, request, userEmail);
        return ResponseEntity.ok(response);
    }

    /**
     * DELETE /api/budgets/{id} : Delete an existing budget target.
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteBudget(
            @PathVariable Long id,
            Authentication authentication) {

        String userEmail = authentication.getName();
        budgetService.deleteBudget(id, userEmail);
        return ResponseEntity.noContent().build();
    }
}
