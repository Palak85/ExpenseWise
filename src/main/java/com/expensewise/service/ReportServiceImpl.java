package com.expensewise.service;

import com.expensewise.dto.response.CategoryReportResponse;
import com.expensewise.dto.response.DashboardSummaryResponse;
import com.expensewise.dto.response.MonthlyReportResponse;
import com.expensewise.dto.response.TransactionResponse;
import com.expensewise.entity.Budget;
import com.expensewise.entity.Transaction;
import com.expensewise.entity.TransactionType;
import com.expensewise.entity.User;
import com.expensewise.exception.ResourceNotFoundException;
import com.expensewise.mapper.TransactionMapper;
import com.expensewise.repository.BudgetRepository;
import com.expensewise.repository.TransactionRepository;
import com.expensewise.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.format.TextStyle;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Optional;

/**
 * ReportServiceImpl calculates financial summaries, breakdowns, and history logs.
 */
@Service
@Transactional(readOnly = true)
public class ReportServiceImpl implements ReportService {

    private final UserRepository userRepository;
    private final TransactionRepository transactionRepository;
    private final BudgetRepository budgetRepository;

    public ReportServiceImpl(UserRepository userRepository,
                             TransactionRepository transactionRepository,
                             BudgetRepository budgetRepository) {
        this.userRepository = userRepository;
        this.transactionRepository = transactionRepository;
        this.budgetRepository = budgetRepository;
    }

    @Override
    public DashboardSummaryResponse getDashboardSummary(String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + userEmail));

        LocalDate now = LocalDate.now();
        LocalDate startOfMonth = now.withDayOfMonth(1);
        LocalDate endOfMonth = now.withDayOfMonth(now.lengthOfMonth());

        // Sum current month Incomes and Expenses
        BigDecimal totalIncome = transactionRepository.getSumOfTransactionsByUserAndTypeAndDateBetween(
                user, TransactionType.INCOME, startOfMonth, endOfMonth);
        BigDecimal totalExpense = transactionRepository.getSumOfTransactionsByUserAndTypeAndDateBetween(
                user, TransactionType.EXPENSE, startOfMonth, endOfMonth);

        BigDecimal balance = totalIncome.subtract(totalExpense);

        // Fetch Budget details if set for the current month
        Optional<Budget> budgetOpt = budgetRepository.findByUserAndMonthAndYear(user, now.getMonthValue(), now.getYear());
        
        BigDecimal budgetLimit = BigDecimal.ZERO;
        BigDecimal budgetRemaining = BigDecimal.ZERO;
        double usagePercentage = 0.0;

        if (budgetOpt.isPresent()) {
            budgetLimit = budgetOpt.get().getAmount();
            budgetRemaining = budgetLimit.subtract(totalExpense);
            
            if (budgetLimit.compareTo(BigDecimal.ZERO) > 0) {
                double rawPercentage = (totalExpense.doubleValue() / budgetLimit.doubleValue()) * 100.0;
                usagePercentage = Math.round(rawPercentage * 100.0) / 100.0;
            }
        }

        // Fetch 5 recent transactions
        List<Transaction> recentEntities = transactionRepository.findTop5ByUserOrderByDateDescIdDesc(user);
        List<TransactionResponse> recentResponses = new ArrayList<>();
        for (Transaction entity : recentEntities) {
            recentResponses.add(TransactionMapper.toResponse(entity));
        }

        return DashboardSummaryResponse.builder()
                .totalIncome(totalIncome)
                .totalExpenses(totalExpense)
                .currentBalance(balance)
                .monthlyBudgetLimit(budgetLimit)
                .budgetUsed(totalExpense)
                .budgetRemaining(budgetRemaining)
                .budgetUsagePercentage(usagePercentage)
                .recentTransactions(recentResponses)
                .build();
    }

    @Override
    public List<CategoryReportResponse> getCategoryBreakdown(String userEmail, LocalDate startDate, LocalDate endDate) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + userEmail));

        // Default to current month if null
        if (startDate == null) {
            startDate = LocalDate.now().withDayOfMonth(1);
        }
        if (endDate == null) {
            endDate = LocalDate.now().withDayOfMonth(LocalDate.now().lengthOfMonth());
        }

        List<CategoryReportResponse> breakdown = transactionRepository.getCategoryBreakdown(user, startDate, endDate);
        
        // Sum total expenses to calculate percentages
        BigDecimal totalExpense = breakdown.stream()
                .map(CategoryReportResponse::getTotalAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        if (totalExpense.compareTo(BigDecimal.ZERO) > 0) {
            for (CategoryReportResponse item : breakdown) {
                double rawPercentage = (item.getTotalAmount().doubleValue() / totalExpense.doubleValue()) * 100.0;
                item.setPercentage(Math.round(rawPercentage * 100.0) / 100.0);
            }
        }

        return breakdown;
    }

    @Override
    public List<MonthlyReportResponse> getMonthlyTrends(String userEmail, int limitMonths) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + userEmail));

        LocalDate endDate = LocalDate.now();
        LocalDate startDate = endDate.minusMonths(limitMonths - 1).withDayOfMonth(1);

        List<Object[]> rows = transactionRepository.getMonthlySummary(user, startDate, endDate);
        List<MonthlyReportResponse> result = new ArrayList<>();

        for (Object[] row : rows) {
            Integer year = (Integer) row[0];
            Integer monthValue = (Integer) row[1];
            BigDecimal income = (BigDecimal) row[2];
            BigDecimal expense = (BigDecimal) row[3];

            // Construct short month name (e.g. "Jul 2026")
            String monthName = java.time.Month.of(monthValue).getDisplayName(TextStyle.SHORT, Locale.ENGLISH) + " " + year;

            result.add(MonthlyReportResponse.builder()
                    .monthName(monthName)
                    .month(monthValue)
                    .year(year)
                    .income(income)
                    .expense(expense)
                    .build());
        }

        return result;
    }
}
