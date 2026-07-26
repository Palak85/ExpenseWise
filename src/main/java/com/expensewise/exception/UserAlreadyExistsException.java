package com.expensewise.exception;

/**
 * Exception thrown when a user registration is attempted with an email already in use.
 */
public class UserAlreadyExistsException extends RuntimeException {
    
    public UserAlreadyExistsException(String message) {
        super(message);
    }
}
