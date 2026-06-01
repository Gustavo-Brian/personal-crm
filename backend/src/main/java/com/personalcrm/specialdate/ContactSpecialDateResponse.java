package com.personalcrm.specialdate;

import java.time.LocalDate;
import java.time.LocalDateTime;

public record ContactSpecialDateResponse(
        Long id,
        Long contactId,
        SpecialDateCode code,
        String title,
        LocalDate date,
        SpecialDateCategory category,
        LocalDateTime createdAt
) {

    static ContactSpecialDateResponse from(
            ContactSpecialDateAssociation association,
            SpecialDateResponse specialDate
    ) {
        return new ContactSpecialDateResponse(
                association.getId(),
                association.getContact().getId(),
                association.getCode(),
                specialDate.title(),
                specialDate.date(),
                specialDate.category(),
                association.getCreatedAt()
        );
    }
}
