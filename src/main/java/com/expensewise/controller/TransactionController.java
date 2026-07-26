package com.expensewise.controller;

import com.expensewise.dto.request.TransactionRequest;
import com.expensewise.dto.response.TransactionResponse;
import com.expensewise.service.TransactionService;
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
 * TransactionController manages Rest API endpoints for Income and Expense CRUD.
 */
@RestController
@RequestMapping("/api/transactions")
public class TransactionController {

    private final TransactionService transactionService;

    public TransactionController(TransactionService transactionService) {
        this.transactionService = transactionService;
    }

    /**
     * POST /api/transactions : Create a new transaction.
     */
    @PostMapping
    public ResponseEntity<TransactionResponse> createTransaction(
            @Valid @RequestBody TransactionRequest request,
            Authentication authentication) {
        
        String userEmail = authentication.getName();
        TransactionResponse response = transactionService.createTransaction(request, userEmail);
        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

    /**
     * GET /api/transactions/{id} : Retrieve a single transaction by ID.
     */
    @GetMapping("/{id}")
    public ResponseEntity<TransactionResponse> getTransactionById(
            @PathVariable Long id,
            Authentication authentication) {
        
        String userEmail = authentication.getName();
        TransactionResponse response = transactionService.getTransactionById(id, userEmail);
        return ResponseEntity.ok(response);
    }

    /**
     * GET /api/transactions : Retrieve paginated transactions for the logged-in user.
     * Example URL: http://localhost:8080/api/transactions?page=0&size=10&sort=date,desc
     */
    @GetMapping
    public ResponseEntity<Page<TransactionResponse>> getAllTransactions(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "date,desc") String sort,
            Authentication authentication) {

        String userEmail = authentication.getName();

        // Parse sorting parameters (e.g. "date,desc" -> property: "date", direction: DESC)
        String[] sortParams = sort.split(",");
        String sortProperty = sortParams[0];
        Sort.Direction sortDirection = (sortParams.length > 1 && "asc".equalsIgnoreCase(sortParams[1])) 
                ? Sort.Direction.ASC 
                : Sort.Direction.DESC;

        Pageable pageable = PageRequest.of(page, size, Sort.by(sortDirection, sortProperty));
        Page<TransactionResponse> responsePage = transactionService.getAllTransactions(userEmail, pageable);
        
        return ResponseEntity.ok(responsePage);
    }

    /**
     * PUT /api/transactions/{id} : Update an existing transaction.
     */
    @PutMapping("/{id}")
    public ResponseEntity<TransactionResponse> updateTransaction(
            @PathVariable Long id,
            @Valid @RequestBody TransactionRequest request,
            Authentication authentication) {

        String userEmail = authentication.getName();
        TransactionResponse response = transactionService.updateTransaction(id, request, userEmail);
        return ResponseEntity.ok(response);
    }

    /**
     * DELETE /api/transactions/{id} : Delete an existing transaction.
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteTransaction(
            @PathVariable Long id,
            Authentication authentication) {

        String userEmail = authentication.getName();
        transactionService.deleteTransaction(id, userEmail);
        return ResponseEntity.noContent().build(); // HTTP 204 No Content
    }
}
