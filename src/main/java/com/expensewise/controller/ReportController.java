package com.expensewise.controller;

import com.expensewise.dto.response.CategoryReportResponse;
import com.expensewise.dto.response.DashboardSummaryResponse;
import com.expensewise.dto.response.MonthlyReportResponse;
import com.expensewise.service.ReportService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDate;
import java.util.List;

/**
 * ReportController exposes endpoints for retrieval of summaries, breakdown analysis, and trend histories.
 */
@RestController
@RequestMapping("/api/reports")
public class ReportController {

    private final ReportService reportService;

    public ReportController(ReportService reportService) {
        this.reportService = reportService;
    }

    /**
     * GET /api/reports/summary : Retrieve dashboard summary metrics for current month.
     */
    @GetMapping("/summary")
    public ResponseEntity<DashboardSummaryResponse> getDashboardSummary(
            Authentication authentication) {
        
        String userEmail = authentication.getName();
        DashboardSummaryResponse summary = reportService.getDashboardSummary(userEmail);
        return ResponseEntity.ok(summary);
    }

    /**
     * GET /api/reports/categories : Retrieve category-wise expense aggregation for a date range.
     * Example URL: http://localhost:8080/api/reports/categories?startDate=2026-07-01&endDate=2026-07-31
     */
    @GetMapping("/categories")
    public ResponseEntity<List<CategoryReportResponse>> getCategoryBreakdown(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate,
            Authentication authentication) {

        String userEmail = authentication.getName();
        List<CategoryReportResponse> breakdown = reportService.getCategoryBreakdown(userEmail, startDate, endDate);
        return ResponseEntity.ok(breakdown);
    }

    /**
     * GET /api/reports/monthly : Retrieve Income vs Expense summaries for the last N months.
     * Example URL: http://localhost:8080/api/reports/monthly?limit=6
     */
    @GetMapping("/monthly")
    public ResponseEntity<List<MonthlyReportResponse>> getMonthlyTrends(
            @RequestParam(defaultValue = "6") int limit,
            Authentication authentication) {

        String userEmail = authentication.getName();
        List<MonthlyReportResponse> trends = reportService.getMonthlyTrends(userEmail, limit);
        return ResponseEntity.ok(trends);
    }
}
