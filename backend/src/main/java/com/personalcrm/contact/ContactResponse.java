package com.personalcrm.contact;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public record ContactResponse(
        Long id,
        long version,
        String name,
        String organization,
        String jobTitle,
        LocalDate birthday,
        String relationship,
        List<ContactPhoneResponse> phoneNumbers,
        List<ContactEmailResponse> emailAddresses,
        ContactAddressResponse address,
        String notes,
        String instagram,
        String whatsapp,
        String twitter,
        String discord,
        String linkedin,
        String telegram,
        String tiktok,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {

    public static ContactResponse from(Contact contact) {
        return new ContactResponse(
                contact.getId(),
                contact.getVersion(),
                contact.getName(),
                contact.getOrganization(),
                contact.getJobTitle(),
                contact.getBirthday(),
                contact.getRelationship(),
                contact.getPhoneNumbers().stream().map(ContactPhoneResponse::from).toList(),
                contact.getEmailAddresses().stream().map(ContactEmailResponse::from).toList(),
                ContactAddressResponse.from(contact.getAddress()),
                contact.getNotes(),
                contact.getInstagram(),
                contact.getWhatsapp(),
                contact.getTwitter(),
                contact.getDiscord(),
                contact.getLinkedin(),
                contact.getTelegram(),
                contact.getTiktok(),
                contact.getCreatedAt(),
                contact.getUpdatedAt()
        );
    }
}
