package com.expensewise.service;

import com.expensewise.dto.request.TransactionRequest;
import com.expensewise.dto.response.TransactionResponse;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

/**
 * TransactionService defines CRUD operations for managing income and expenses.
 */
public interface TransactionService {

    /**
     * Create a new transaction (income/expense) for a user.
     */
    TransactionResponse createTransaction(TransactionRequest request, String userEmail);

    /**
     * Retrieve a specific transaction, verifying ownership.
     */
    TransactionResponse getTransactionById(Long id, String userEmail);

    /**
     * Retrieve all transactions for the user (paginated).
     */
    Page<TransactionResponse> getAllTransactions(String userEmail, Pageable pageable);

    /**
     * Update an existing transaction, verifying ownership.
     */
    TransactionResponse updateTransaction(Long id, TransactionRequest request, String userEmail);

    /**
     * Delete an existing transaction, verifying ownership.
     */
    void deleteTransaction(Long id, String userEmail);
}
