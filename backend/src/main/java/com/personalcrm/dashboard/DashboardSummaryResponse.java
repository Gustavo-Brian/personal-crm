package com.personalcrm.dashboard;

import java.util.List;

public record DashboardSummaryResponse(
        DashboardTotalsResponse totals,
        List<DashboardUpcomingEventResponse> upcomingEvents
) {
}
