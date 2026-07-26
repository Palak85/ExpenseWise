package com.expensewise.mapper;

import com.expensewise.dto.request.RegisterRequest;
import com.expensewise.dto.response.UserResponse;
import com.expensewise.entity.User;

/**
 * UserMapper maps between DTO classes and the User entity.
 */
public class UserMapper {

    /**
     * Maps RegisterRequest to User Entity.
     */
    public static User toEntity(RegisterRequest request) {
        if (request == null) {
            return null;
        }

        return User.builder()
                .name(request.getName())
                .email(request.getEmail())
                .password(request.getPassword())
                .build();
    }

    /**
     * Maps User Entity to UserResponse.
     */
    public static UserResponse toResponse(User user) {
        if (user == null) {
            return null;
        }

        return UserResponse.builder()
                .id(user.getId())
                .name(user.getName())
                .email(user.getEmail())
                .createdAt(user.getCreatedAt())
                .updatedAt(user.getUpdatedAt())
                .build();
    }
}
