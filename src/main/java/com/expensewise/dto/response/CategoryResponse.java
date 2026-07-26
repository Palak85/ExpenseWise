package com.expensewise.dto.response;

import com.expensewise.entity.TransactionType;
import lombok.*;

/**
 * CategoryResponse wraps Category fields to represent category choices.
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CategoryResponse {
    private Long id;
    private String name;
    private TransactionType type;
}
