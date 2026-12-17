package com.openpath.exception;

/**
 * Thrown when a requested entity (resource, path, goal, task, etc.) does not exist.
 */
public class ResourceNotFoundException extends RuntimeException {
    public ResourceNotFoundException(String message) {
        super(message);
    }
}
