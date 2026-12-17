package com.openpath.exception;

/**
 * Thrown when an authenticated user attempts an action on a record they do not own
 * or tries to review/approve their own resource.
 */
public class ForbiddenOperationException extends RuntimeException {
    public ForbiddenOperationException(String message) {
        super(message);
    }
}
