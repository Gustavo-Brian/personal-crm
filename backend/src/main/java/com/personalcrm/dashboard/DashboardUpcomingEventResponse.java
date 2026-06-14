package com.personalcrm.dashboard;

import java.time.LocalDate;
import java.time.LocalDateTime;

public record DashboardUpcomingEventResponse(
        DashboardEventType type,
        Long sourceId,
        String title,
        LocalDate eventDate,
        LocalDateTime eventDateTime,
        String importantDateType,
        Long contactId,
        String contactName
) {
}
