package com.expensewise.dto.response;

import lombok.*;
import java.math.BigDecimal;
import java.util.List;

/**
 * DashboardSummaryResponse aggregates current month aggregates and recent transactions.
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DashboardSummaryResponse {
    private BigDecimal totalIncome;
    private BigDecimal totalExpenses;
    private BigDecimal currentBalance;
    private BigDecimal monthlyBudgetLimit;
    private BigDecimal budgetUsed;
    private BigDecimal budgetRemaining;
    private double budgetUsagePercentage;
    private List<TransactionResponse> recentTransactions;
}
