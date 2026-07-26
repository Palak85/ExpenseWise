package com.expensewise.repository;

import com.expensewise.dto.response.CategoryReportResponse;
import com.expensewise.entity.Transaction;
import com.expensewise.entity.TransactionType;
import com.expensewise.entity.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

/**
 * TransactionRepository manages database queries for transactions.
 */
@Repository
public interface TransactionRepository extends JpaRepository<Transaction, Long> {

    /**
     * Retrieve all transactions for a specific user.
     */
    Page<Transaction> findByUser(User user, Pageable pageable);

    /**
     * Fetch the 5 most recent transactions logged by the user.
     */
    List<Transaction> findTop5ByUserOrderByDateDescIdDesc(User user);

    /**
     * Calculate the total sum of expense amounts for a specific user, month, and year.
     */
    @Query("SELECT COALESCE(SUM(t.amount), 0) FROM Transaction t " +
           "WHERE t.user = :user AND t.type = 'EXPENSE' " +
           "AND YEAR(t.date) = :year AND MONTH(t.date) = :month")
    BigDecimal getSumOfExpensesByUserAndMonthAndYear(@Param("user") User user, @Param("month") int month, @Param("year") int year);

    /**
     * Sum the amounts for transactions of a given type within a date range.
     */
    @Query("SELECT COALESCE(SUM(t.amount), 0) FROM Transaction t " +
           "WHERE t.user = :user AND t.type = :type " +
           "AND t.date BETWEEN :startDate AND :endDate")
    BigDecimal getSumOfTransactionsByUserAndTypeAndDateBetween(
            @Param("user") User user,
            @Param("type") TransactionType type,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate);

    /**
     * Aggregate expenses grouped by category in a given date range.
     * Uses constructor expression mapping to CategoryReportResponse DTO directly.
     */
    @Query("SELECT new com.expensewise.dto.response.CategoryReportResponse(t.category.id, t.category.name, SUM(t.amount)) " +
           "FROM Transaction t " +
           "WHERE t.user = :user AND t.type = 'EXPENSE' " +
           "AND t.date BETWEEN :startDate AND :endDate " +
           "GROUP BY t.category.id, t.category.name")
    List<CategoryReportResponse> getCategoryBreakdown(
            @Param("user") User user,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate);

    /**
     * Fetch monthly income vs expense sum aggregates grouped by year and month.
     */
    @Query("SELECT YEAR(t.date), MONTH(t.date), " +
           "SUM(CASE WHEN t.type = 'INCOME' THEN t.amount ELSE 0 END), " +
           "SUM(CASE WHEN t.type = 'EXPENSE' THEN t.amount ELSE 0 END) " +
           "FROM Transaction t " +
           "WHERE t.user = :user AND t.date BETWEEN :startDate AND :endDate " +
           "GROUP BY YEAR(t.date), MONTH(t.date) " +
           "ORDER BY YEAR(t.date) ASC, MONTH(t.date) ASC")
    List<Object[]> getMonthlySummary(
            @Param("user") User user,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate);
}
