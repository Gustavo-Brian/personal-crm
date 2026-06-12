package com.personalcrm.contact;

import com.personalcrm.user.User;
import com.personalcrm.user.UserRepository;
import java.util.List;
import java.util.Locale;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ContactOccupationService {

    private final ContactOccupationRepository contactOccupationRepository;
    private final ContactRepository contactRepository;
    private final UserRepository userRepository;

    public ContactOccupationService(
            ContactOccupationRepository contactOccupationRepository,
            ContactRepository contactRepository,
            UserRepository userRepository
    ) {
        this.contactOccupationRepository = contactOccupationRepository;
        this.contactRepository = contactRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public List<ContactOccupationResponse> listOccupations(String authenticatedEmail, Long contactId) {
        Contact contact = findOwnedContact(authenticatedEmail, contactId);

        return contactOccupationRepository.findByContactIdOrderByCurrentRoleDescStartDateDescTitleAsc(contact.getId())
                .stream()
                .map(ContactOccupationResponse::from)
                .toList();
    }

    @Transactional
    public ContactOccupationResponse createOccupation(
            String authenticatedEmail,
            Long contactId,
            ContactOccupationRequest request
    ) {
        Contact contact = findOwnedContact(authenticatedEmail, contactId);
        ContactOccupation occupation = new ContactOccupation(
                contact,
                normalizeRequired(request.title()),
                normalizeOptional(request.organization()),
                normalizeOptional(request.area()),
                request.startDate(),
                request.endDate(),
                request.currentRole(),
                normalizeOptional(request.description())
        );

        return ContactOccupationResponse.from(contactOccupationRepository.save(occupation));
    }

    @Transactional(readOnly = true)
    public ContactOccupationResponse getOccupation(String authenticatedEmail, Long contactId, Long occupationId) {
        findOwnedContact(authenticatedEmail, contactId);
        ContactOccupation occupation = findOccupation(contactId, occupationId);

        return ContactOccupationResponse.from(occupation);
    }

    @Transactional
    public ContactOccupationResponse updateOccupation(
            String authenticatedEmail,
            Long contactId,
            Long occupationId,
            ContactOccupationRequest request
    ) {
        findOwnedContact(authenticatedEmail, contactId);
        ContactOccupation occupation = findOccupation(contactId, occupationId);
        occupation.updateDetails(
                normalizeRequired(request.title()),
                normalizeOptional(request.organization()),
                normalizeOptional(request.area()),
                request.startDate(),
                request.endDate(),
                request.currentRole(),
                normalizeOptional(request.description())
        );

        return ContactOccupationResponse.from(occupation);
    }

    @Transactional
    public void deleteOccupation(String authenticatedEmail, Long contactId, Long occupationId) {
        findOwnedContact(authenticatedEmail, contactId);
        ContactOccupation occupation = findOccupation(contactId, occupationId);

        contactOccupationRepository.delete(occupation);
    }

    private Contact findOwnedContact(String authenticatedEmail, Long contactId) {
        User owner = userRepository.findByEmail(normalizeEmail(authenticatedEmail))
                .orElseThrow(() -> new UsernameNotFoundException("User not found"));

        return contactRepository.findByIdAndOwnerId(contactId, owner.getId())
                .orElseThrow(() -> new ContactNotFoundException(contactId));
    }

    private ContactOccupation findOccupation(Long contactId, Long occupationId) {
        return contactOccupationRepository.findByIdAndContactId(occupationId, contactId)
                .orElseThrow(() -> new ContactOccupationNotFoundException(occupationId));
    }

    private String normalizeEmail(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }

    private String normalizeRequired(String value) {
        return value.trim();
    }

    private String normalizeOptional(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }
        return value.trim();
    }
}
