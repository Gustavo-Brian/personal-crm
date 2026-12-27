package com.personalcrm.contact;

import java.time.LocalDate;
import java.time.LocalDateTime;

public record ContactOccupationResponse(
        Long id,
        long version,
        Long contactId,
        String title,
        String organization,
        String area,
        LocalDate startDate,
        LocalDate endDate,
        boolean currentRole,
        String description,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {

    static ContactOccupationResponse from(ContactOccupation occupation) {
        return new ContactOccupationResponse(
                occupation.getId(),
                occupation.getVersion(),
                occupation.getContact().getId(),
                occupation.getTitle(),
                occupation.getOrganization(),
                occupation.getArea(),
                occupation.getStartDate(),
                occupation.getEndDate(),
                occupation.isCurrentRole(),
                occupation.getDescription(),
                occupation.getCreatedAt(),
                occupation.getUpdatedAt()
        );
    }
}
