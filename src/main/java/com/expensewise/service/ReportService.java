package com.expensewise.service;

import com.expensewise.dto.response.CategoryReportResponse;
import com.expensewise.dto.response.DashboardSummaryResponse;
import com.expensewise.dto.response.MonthlyReportResponse;
import java.time.LocalDate;
import java.util.List;

/**
 * ReportService handles analytical summaries, category shares, and spending trends.
 */
public interface ReportService {

    /**
     * Compute current month total metrics and recent items list for the dashboard.
     */
    DashboardSummaryResponse getDashboardSummary(String userEmail);

    /**
     * Get category-wise expense aggregations in a given date range.
     */
    List<CategoryReportResponse> getCategoryBreakdown(String userEmail, LocalDate startDate, LocalDate endDate);

    /**
     * Fetch monthly income vs expense summaries over the last N months.
     */
    List<MonthlyReportResponse> getMonthlyTrends(String userEmail, int limitMonths);
}
