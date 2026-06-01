package com.personalcrm.dashboard;

public record DashboardTotalsResponse(
        long contacts,
        long groups,
        long appointments,
        long importantDates,
        long specialDateAssociations
) {
}
