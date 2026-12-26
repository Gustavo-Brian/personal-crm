package com.personalcrm.contact;

import com.personalcrm.specialdate.SpecialDateCode;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;
import java.util.List;

public record ContactRequest(
        Long version,
        @NotBlank(message = "Name is required")
        @Size(max = 160, message = "Name must have at most 160 characters")
        String name,

        @Size(max = 160, message = "Organization must have at most 160 characters")
        String organization,

        @Size(max = 120, message = "Job title must have at most 120 characters")
        String jobTitle,

        LocalDate birthday,

        @Size(max = 80, message = "Relationship must have at most 80 characters")
        String relationship,

        @Valid
        @Size(max = 20, message = "A contact can have at most 20 phone numbers")
        List<@NotNull ContactPhoneRequest> phoneNumbers,

        @Valid
        @Size(max = 20, message = "A contact can have at most 20 email addresses")
        List<@NotNull ContactEmailRequest> emailAddresses,

        @Valid
        ContactAddressRequest address,

        @Size(max = 2000, message = "Notes must have at most 2000 characters")
        String notes,

        @Size(max = 160, message = "Instagram must have at most 160 characters")
        String instagram,

        @Size(max = 160, message = "WhatsApp must have at most 160 characters")
        String whatsapp,

        @Size(max = 160, message = "Twitter must have at most 160 characters")
        String twitter,

        @Size(max = 160, message = "Discord must have at most 160 characters")
        String discord,

        @Size(max = 160, message = "LinkedIn must have at most 160 characters")
        String linkedin,

        @Size(max = 160, message = "Telegram must have at most 160 characters")
        String telegram,

        @Size(max = 160, message = "TikTok must have at most 160 characters")
        String tiktok,

        @Size(max = 100)
        List<@Valid @NotNull ContactOccupationRequest> occupations,
        @Size(max = 100)
        List<@Valid @NotNull AcademicFormationRequest> academicFormations,
        @Size(max = 100)
        List<@NotNull SpecialDateCode> celebrations
) {
}
