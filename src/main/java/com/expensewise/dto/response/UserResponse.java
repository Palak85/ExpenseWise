package com.expensewise.dto.response;

import lombok.*;
import java.time.LocalDateTime;

/**
 * UserResponse DTO represents safe user details sent back to the client.
 * Note that the password field is explicitly excluded to ensure security.
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UserResponse {
    private Long id;
    private String name;
    private String email;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
