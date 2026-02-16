package com.scoutreport.exception;

public class InvalidStateTransitionException extends RuntimeException {
    public InvalidStateTransitionException(String from, String to) {
        super("Invalid status transition from " + from + " to " + to);
    }
}
