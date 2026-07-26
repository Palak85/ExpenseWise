package com.expensewise.exception;

/**
 * Exception thrown when a requested resource (like user, transaction, category, or budget) does not exist.
 */
public class ResourceNotFoundException extends RuntimeException {
    
    public ResourceNotFoundException(String message) {
        super(message);
    }
}
