package com.personalcrm.common;

import org.springframework.dao.OptimisticLockingFailureException;

public final class Revisions {
    private Revisions() {}

    public static void require(Long expected, long current) {
        if (expected == null || expected != current) {
            throw new OptimisticLockingFailureException("Stale or missing version");
        }
    }
}
