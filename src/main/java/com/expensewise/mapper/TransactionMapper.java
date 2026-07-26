package com.expensewise.mapper;

import com.expensewise.dto.request.TransactionRequest;
import com.expensewise.dto.response.TransactionResponse;
import com.expensewise.entity.Category;
import com.expensewise.entity.Transaction;

/**
 * TransactionMapper converts between DTOs and the Transaction entity.
 */
public class TransactionMapper {

    /**
     * Maps TransactionRequest DTO to Transaction Entity.
     */
    public static Transaction toEntity(TransactionRequest request, Category category) {
        if (request == null) {
            return null;
        }

        return Transaction.builder()
                .amount(request.getAmount())
                .type(request.getType())
                .category(category)
                .description(request.getDescription())
                .date(request.getDate())
                .paymentMethod(request.getPaymentMethod())
                .build();
    }

    /**
     * Maps Transaction Entity to TransactionResponse DTO.
     */
    public static TransactionResponse toResponse(Transaction transaction) {
        if (transaction == null) {
            return null;
        }

        return TransactionResponse.builder()
                .id(transaction.getId())
                .amount(transaction.getAmount())
                .type(transaction.getType())
                .categoryId(transaction.getCategory().getId())
                .categoryName(transaction.getCategory().getName())
                .description(transaction.getDescription())
                .date(transaction.getDate())
                .paymentMethod(transaction.getPaymentMethod())
                .createdAt(transaction.getCreatedAt())
                .updatedAt(transaction.getUpdatedAt())
                .build();
    }
}
