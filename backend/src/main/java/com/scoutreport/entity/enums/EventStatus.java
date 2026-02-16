package com.scoutreport.entity.enums;

public enum EventStatus {
    NOT_STARTED, LIVE, SUSPENDED, ENDED, CLOSED,
    CANCELLED, DELAYED, INTERRUPTED, POSTPONED, ABANDONED;

    public boolean canTransitionTo(EventStatus target) {
        return switch (this) {
            case NOT_STARTED -> target == LIVE || target == DELAYED || target == POSTPONED || target == CANCELLED;
            case DELAYED -> target == LIVE || target == POSTPONED || target == CANCELLED;
            case LIVE -> target == SUSPENDED || target == ENDED || target == INTERRUPTED || target == ABANDONED;
            case SUSPENDED -> target == LIVE || target == ABANDONED;
            case INTERRUPTED -> target == LIVE || target == ABANDONED || target == CANCELLED;
            case ENDED -> target == CLOSED;
            case CLOSED, CANCELLED, POSTPONED, ABANDONED -> false;
        };
    }
}
