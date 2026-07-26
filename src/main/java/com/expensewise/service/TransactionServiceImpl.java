package com.expensewise.service;

import com.expensewise.dto.request.TransactionRequest;
import com.expensewise.dto.response.TransactionResponse;
import com.expensewise.entity.Category;
import com.expensewise.entity.Transaction;
import com.expensewise.entity.User;
import com.expensewise.exception.ResourceNotFoundException;
import com.expensewise.mapper.TransactionMapper;
import com.expensewise.repository.CategoryRepository;
import com.expensewise.repository.TransactionRepository;
import com.expensewise.repository.UserRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * TransactionServiceImpl implements business logic for transaction CRUD operations.
 */
@Service
@Transactional
public class TransactionServiceImpl implements TransactionService {

    private final TransactionRepository transactionRepository;
    private final UserRepository userRepository;
    private final CategoryRepository categoryRepository;

    public TransactionServiceImpl(TransactionRepository transactionRepository,
                                  UserRepository userRepository,
                                  CategoryRepository categoryRepository) {
        this.transactionRepository = transactionRepository;
        this.userRepository = userRepository;
        this.categoryRepository = categoryRepository;
    }

    @Override
    public TransactionResponse createTransaction(TransactionRequest request, String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + userEmail));

        Category category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found with ID: " + request.getCategoryId()));

        // Enforce that category type matches transaction type (e.g. Rent cannot be used for INCOME)
        if (category.getType() != request.getType()) {
            throw new IllegalArgumentException("Category type '" + category.getType() + 
                    "' does not match transaction type '" + request.getType() + "'");
        }

        Transaction transaction = TransactionMapper.toEntity(request, category);
        transaction.setUser(user);

        Transaction savedTransaction = transactionRepository.save(transaction);
        return TransactionMapper.toResponse(savedTransaction);
    }

    @Override
    @Transactional(readOnly = true)
    public TransactionResponse getTransactionById(Long id, String userEmail) {
        Transaction transaction = transactionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Transaction not found with ID: " + id));

        // Enforce strict ownership validation
        validateOwnership(transaction, userEmail);

        return TransactionMapper.toResponse(transaction);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<TransactionResponse> getAllTransactions(String userEmail, Pageable pageable) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + userEmail));

        Page<Transaction> transactions = transactionRepository.findByUser(user, pageable);
        return transactions.map(TransactionMapper::toResponse);
    }

    @Override
    public TransactionResponse updateTransaction(Long id, TransactionRequest request, String userEmail) {
        Transaction transaction = transactionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Transaction not found with ID: " + id));

        // Enforce strict ownership validation
        validateOwnership(transaction, userEmail);

        Category category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found with ID: " + request.getCategoryId()));

        // Enforce that category type matches transaction type
        if (category.getType() != request.getType()) {
            throw new IllegalArgumentException("Category type '" + category.getType() + 
                    "' does not match transaction type '" + request.getType() + "'");
        }

        // Update parameters
        transaction.setAmount(request.getAmount());
        transaction.setType(request.getType());
        transaction.setCategory(category);
        transaction.setDescription(request.getDescription());
        transaction.setDate(request.getDate());
        transaction.setPaymentMethod(request.getPaymentMethod());

        Transaction updatedTransaction = transactionRepository.save(transaction);
        return TransactionMapper.toResponse(updatedTransaction);
    }

    @Override
    public void deleteTransaction(Long id, String userEmail) {
        Transaction transaction = transactionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Transaction not found with ID: " + id));

        // Enforce strict ownership validation
        validateOwnership(transaction, userEmail);

        transactionRepository.delete(transaction);
    }

    /**
     * Helper method to validate that the transaction belongs to the logged-in user.
     */
    private void validateOwnership(Transaction transaction, String userEmail) {
        if (!transaction.getUser().getEmail().equals(userEmail)) {
            throw new AccessDeniedException("Access denied: You do not own this transaction");
        }
    }
}
