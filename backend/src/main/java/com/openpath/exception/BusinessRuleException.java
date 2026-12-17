package com.openpath.exception;

/**
 * Thrown when a request violates a domain business rule (returns HTTP 422),
 * such as circular prerequisites, invalid URL scheme, or publishing before review.
 */
public class BusinessRuleException extends RuntimeException {
    public BusinessRuleException(String message) {
        super(message);
    }
}
