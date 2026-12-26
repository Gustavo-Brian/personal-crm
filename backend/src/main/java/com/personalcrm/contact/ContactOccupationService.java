package com.personalcrm.contact;

import com.personalcrm.common.Revisions;
import com.personalcrm.user.User;
import com.personalcrm.user.UserRepository;
import java.util.List;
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
    public List<ContactOccupationResponse> listOccupations(String authenticatedId, Long contactId) {
        Contact contact = findOwnedContact(authenticatedId, contactId);

        return contactOccupationRepository.findByContactIdOrderByCurrentRoleDescStartDateDescTitleAsc(contact.getId())
                .stream()
                .map(ContactOccupationResponse::from)
                .toList();
    }

    @Transactional
    public ContactOccupationResponse createOccupation(
            String authenticatedId,
            Long contactId,
            ContactOccupationRequest request
    ) {
        Contact contact = findOwnedContact(authenticatedId, contactId);
        contact.touch();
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
    public ContactOccupationResponse getOccupation(String authenticatedId, Long contactId, Long occupationId) {
        findOwnedContact(authenticatedId, contactId);
        ContactOccupation occupation = findOccupation(contactId, occupationId);

        return ContactOccupationResponse.from(occupation);
    }

    @Transactional
    public ContactOccupationResponse updateOccupation(
            String authenticatedId,
            Long contactId,
            Long occupationId,
            ContactOccupationRequest request
    ) {
        Contact contact = findOwnedContact(authenticatedId, contactId);
        contact.touch();
        ContactOccupation occupation = findOccupation(contactId, occupationId);
        Revisions.require(request.version(), occupation.getVersion());
        occupation.updateDetails(
                normalizeRequired(request.title()),
                normalizeOptional(request.organization()),
                normalizeOptional(request.area()),
                request.startDate(),
                request.endDate(),
                request.currentRole(),
                normalizeOptional(request.description())
        );

        contactOccupationRepository.flush();
        return ContactOccupationResponse.from(occupation);
    }

    @Transactional
    public void deleteOccupation(String authenticatedId, Long contactId, Long occupationId, Long version) {
        Contact contact = findOwnedContact(authenticatedId, contactId);
        contact.touch();
        ContactOccupation occupation = findOccupation(contactId, occupationId);
        if (version != null) Revisions.require(version, occupation.getVersion());

        contactOccupationRepository.delete(occupation);
    }

    private Contact findOwnedContact(String authenticatedId, Long contactId) {
        User owner = userRepository.findById(Long.valueOf(authenticatedId))
                .orElseThrow(() -> new UsernameNotFoundException("User not found"));

        return contactRepository.findByIdAndOwnerId(contactId, owner.getId())
                .orElseThrow(() -> new ContactNotFoundException(contactId));
    }

    private ContactOccupation findOccupation(Long contactId, Long occupationId) {
        return contactOccupationRepository.findByIdAndContactId(occupationId, contactId)
                .orElseThrow(() -> new ContactOccupationNotFoundException(occupationId));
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
