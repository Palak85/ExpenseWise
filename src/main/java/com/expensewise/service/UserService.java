package com.expensewise.service;

import com.expensewise.entity.User;

/**
 * UserService defines the business contract for user operations.
 */
public interface UserService {

    /**
     * Registers a new user in the system.
     * @param user The user details to register.
     * @return The registered user with hashed password and generated ID.
     */
    User registerUser(User user);

    /**
     * Retrieve a user by their email address.
     * @param email The email address to look up.
     * @return The User entity matching the email.
     */
    User getUserByEmail(String email);
}
