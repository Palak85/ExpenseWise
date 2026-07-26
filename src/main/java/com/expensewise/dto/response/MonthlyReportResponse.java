package com.expensewise.dto.response;

import lombok.*;
import java.math.BigDecimal;

/**
 * MonthlyReportResponse maps aggregated Income vs Expense statistics for a given month.
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MonthlyReportResponse {
    private String monthName;
    private Integer month;
    private Integer year;
    private BigDecimal income;
    private BigDecimal expense;
}
