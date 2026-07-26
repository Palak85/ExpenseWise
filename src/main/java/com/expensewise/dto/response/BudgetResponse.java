package com.expensewise.dto.response;

import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * BudgetResponse returns budget details alongside calculated aggregates for spent, remaining, and percentage.
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class BudgetResponse {
    private Long id;
    private BigDecimal amount;
    private Integer month;
    private Integer year;
    private BigDecimal usedAmount;
    private BigDecimal remainingAmount;
    private double usagePercentage;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
