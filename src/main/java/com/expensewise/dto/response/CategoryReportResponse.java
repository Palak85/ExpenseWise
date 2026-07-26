package com.expensewise.dto.response;

import lombok.*;
import java.math.BigDecimal;

/**
 * CategoryReportResponse represents the sum amount spent in a specific category.
 */
@Getter
@Setter
@NoArgsConstructor
@Builder
public class CategoryReportResponse {
    
    private Long categoryId;
    private String categoryName;
    private BigDecimal totalAmount;
    private double percentage;

    /**
     * Constructor mapping matching the JPA aggregate query selection.
     */
    public CategoryReportResponse(Long categoryId, String categoryName, BigDecimal totalAmount) {
        this.categoryId = categoryId;
        this.categoryName = categoryName;
        this.totalAmount = totalAmount;
    }

    /**
     * Full arguments constructor.
     */
    public CategoryReportResponse(Long categoryId, String categoryName, BigDecimal totalAmount, double percentage) {
        this.categoryId = categoryId;
        this.categoryName = categoryName;
        this.totalAmount = totalAmount;
        this.percentage = percentage;
    }
}
