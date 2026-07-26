package com.expensewise.mapper;

import com.expensewise.dto.request.BudgetRequest;
import com.expensewise.dto.response.BudgetResponse;
import com.expensewise.entity.Budget;
import java.math.BigDecimal;

/**
 * BudgetMapper translates between DTOs and the Budget database model.
 */
public class BudgetMapper {

    /**
     * Map BudgetRequest DTO to Budget Entity.
     */
    public static Budget toEntity(BudgetRequest request) {
        if (request == null) {
            return null;
        }

        return Budget.builder()
                .amount(request.getAmount())
                .month(request.getMonth())
                .year(request.getYear())
                .build();
    }

    /**
     * Map Budget Entity to BudgetResponse DTO, dynamically computing spending metrics.
     */
    public static BudgetResponse toResponse(Budget budget, BigDecimal usedAmount) {
        if (budget == null) {
            return null;
        }

        BigDecimal remaining = budget.getAmount().subtract(usedAmount);
        
        // Calculate usage percentage
        double rawPct = 0.0;
        if (budget.getAmount().compareTo(BigDecimal.ZERO) > 0) {
            rawPct = (usedAmount.doubleValue() / budget.getAmount().doubleValue()) * 100.0;
        }
        
        // Round to 2 decimal places (e.g. 76.54)
        double roundedPct = Math.round(rawPct * 100.0) / 100.0;

        return BudgetResponse.builder()
                .id(budget.getId())
                .amount(budget.getAmount())
                .month(budget.getMonth())
                .year(budget.getYear())
                .usedAmount(usedAmount)
                .remainingAmount(remaining)
                .usagePercentage(roundedPct)
                .createdAt(budget.getCreatedAt())
                .updatedAt(budget.getUpdatedAt())
                .build();
    }
}
