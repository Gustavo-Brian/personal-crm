package com.personalcrm.specialdate;

import java.time.LocalDate;

public record SpecialDateResponse(
        SpecialDateCode code,
        String title,
        LocalDate date,
        SpecialDateCategory category
) {
}
