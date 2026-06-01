package com.personalcrm.specialdate;

import jakarta.validation.constraints.NotNull;

public record ContactSpecialDateRequest(
        @NotNull(message = "Special date code is required")
        SpecialDateCode code
) {
}
