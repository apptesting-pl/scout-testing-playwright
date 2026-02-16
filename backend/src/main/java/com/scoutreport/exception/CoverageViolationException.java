package com.scoutreport.exception;

public class CoverageViolationException extends RuntimeException {
    public CoverageViolationException(String entryType, String deviceType) {
        super("Entry type '" + entryType + "' is not allowed for device type '" + deviceType + "'");
    }
}
