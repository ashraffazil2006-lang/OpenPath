package com.openpath.exception;

/**
 * Thrown on duplicate enrollment, duplicate bookmark, or conflicting state.
 */
public class ConflictException extends RuntimeException {
    public ConflictException(String message) {
        super(message);
    }
}
