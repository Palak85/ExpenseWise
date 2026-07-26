package com.expensewise.dto.response;

import lombok.*;

/**
 * LoginResponse contains the access token and basic user identity metadata.
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class LoginResponse {
    private String token;
    
    @Builder.Default
    private String tokenType = "Bearer";
    
    private long expiresIn;
    private String name;
    private String email;
}
