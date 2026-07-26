package com.expensewise.service;

import com.expensewise.dto.request.TransactionRequest;
import com.expensewise.dto.response.TransactionResponse;
import com.expensewise.entity.*;
import com.expensewise.exception.ResourceNotFoundException;
import com.expensewise.repository.CategoryRepository;
import com.expensewise.repository.TransactionRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.MockitoAnnotations;
import org.springframework.security.access.AccessDeniedException;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class TransactionServiceImplTest {

    @Mock
    private TransactionRepository transactionRepository;

    @Mock
    private CategoryRepository categoryRepository;

    @InjectMocks
    private TransactionServiceImpl transactionService;

    @BeforeEach
    void setUp() {
        MockitoAnnotations.openMocks(this);
    }

    @Test
    void getTransactionById_Success() {
        // Arrange
        User user = User.builder().id(1L).email("alex@example.com").build();
        Category category = Category.builder().id(1L).name("Food").type(TransactionType.EXPENSE).build();
        Transaction transaction = Transaction.builder()
                .id(100L)
                .amount(BigDecimal.valueOf(50.00))
                .type(TransactionType.EXPENSE)
                .description("Lunch")
                .date(LocalDate.parse("2026-07-26"))
                .paymentMethod(PaymentMethod.CASH)
                .category(category)
                .user(user)
                .build();

        when(transactionRepository.findById(100L)).thenReturn(Optional.of(transaction));

        // Act
        TransactionResponse result = transactionService.getTransactionById(100L, user.getEmail());

        // Assert
        assertNotNull(result);
        assertEquals(100L, result.getId());
        assertEquals(BigDecimal.valueOf(50.00), result.getAmount());
        assertEquals("Food", result.getCategoryName());
        verify(transactionRepository, times(1)).findById(100L);
    }

    @Test
    void getTransactionById_NotFound_ThrowsException() {
        // Arrange
        User user = User.builder().id(1L).email("alex@example.com").build();
        when(transactionRepository.findById(999L)).thenReturn(Optional.empty());

        // Act & Assert
        assertThrows(ResourceNotFoundException.class, () -> {
            transactionService.getTransactionById(999L, user.getEmail());
        });

        verify(transactionRepository, times(1)).findById(999L);
    }

    @Test
    void getTransactionById_ForbiddenAccess_ThrowsException() {
        // Arrange
        User ownerUser = User.builder().id(1L).email("alex@example.com").build();
        User attackerUser = User.builder().id(2L).email("attacker@example.com").build();
        Category category = Category.builder().id(1L).name("Food").build();
        Transaction transaction = Transaction.builder()
                .id(100L)
                .amount(BigDecimal.valueOf(50.00))
                .category(category)
                .user(ownerUser) // Owner is alex@example.com
                .build();

        when(transactionRepository.findById(100L)).thenReturn(Optional.of(transaction));

        // Act & Assert
        // Attacker tries to access Owner's transaction
        assertThrows(AccessDeniedException.class, () -> {
            transactionService.getTransactionById(100L, attackerUser.getEmail());
        });

        verify(transactionRepository, times(1)).findById(100L);
    }
}
