package com.personalcrm.contact;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;

public record ContactOccupationRequest(
        Long id,
        Long version,
        @NotBlank(message = "Title is required")
        @Size(max = 120, message = "Title must have at most 120 characters")
        String title,

        @Size(max = 160, message = "Organization must have at most 160 characters")
        String organization,

        @Size(max = 120, message = "Area must have at most 120 characters")
        String area,

        LocalDate startDate,

        LocalDate endDate,

        boolean currentRole,

        @Size(max = 1000, message = "Description must have at most 1000 characters")
        String description
) {
}
