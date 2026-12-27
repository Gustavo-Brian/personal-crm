package com.personalcrm.contact;

import com.personalcrm.common.Revisions;
import com.personalcrm.user.User;
import com.personalcrm.user.UserRepository;
import java.util.Collections;
import java.util.List;
import java.util.Locale;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ContactService {

    private final ContactRelations relations;
    private final ContactRepository contactRepository;
    private final BirthdayImportantDateSynchronizer birthdayImportantDateSynchronizer;
    private final UserRepository userRepository;

    public ContactService(
            ContactRelations relations,
            ContactRepository contactRepository,
            BirthdayImportantDateSynchronizer birthdayImportantDateSynchronizer,
            UserRepository userRepository
    ) {
        this.relations = relations;
        this.contactRepository = contactRepository;
        this.birthdayImportantDateSynchronizer = birthdayImportantDateSynchronizer;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public List<ContactResponse> listContacts(String authenticatedId) {
        User owner = findAuthenticatedUser(authenticatedId);

        return contactRepository.findByOwnerIdOrderByNameAsc(owner.getId())
                .stream()
                .map(ContactResponse::from)
                .toList();
    }

    @Transactional
    public ContactResponse createContact(String authenticatedId, ContactRequest request) {
        User owner = findAuthenticatedUser(authenticatedId);
        Contact contact = new Contact(
                owner,
                normalizeRequired(request.name()),
                normalizeOptional(request.organization()),
                normalizeOptional(request.jobTitle()),
                request.birthday(),
                toAddress(request.address()),
                normalizeOptional(request.notes()),
                toPhoneNumbers(request.phoneNumbers()),
                toEmailAddresses(request.emailAddresses())
        );
        contact.updateContactContext(
                normalizeOptional(request.relationship()),
                normalizeOptional(request.instagram()),
                normalizeOptional(request.whatsapp()),
                normalizeOptional(request.twitter()),
                normalizeOptional(request.discord()),
                normalizeOptional(request.linkedin()),
                normalizeOptional(request.telegram()),
                normalizeOptional(request.tiktok())
        );

        Contact savedContact = contactRepository.save(contact);
        birthdayImportantDateSynchronizer.syncBirthdayDateFromContact(savedContact);

        relations.apply(authenticatedId, savedContact.getId(), request);
        contactRepository.flush();
        return ContactResponse.from(savedContact);
    }

    @Transactional(readOnly = true)
    public ContactResponse getContact(String authenticatedId, Long contactId) {
        User owner = findAuthenticatedUser(authenticatedId);
        Contact contact = findOwnedContact(contactId, owner.getId());

        return ContactResponse.from(contact);
    }

    @Transactional
    public ContactResponse updateContact(String authenticatedId, Long contactId, ContactRequest request) {
        User owner = findAuthenticatedUser(authenticatedId);
        Contact contact = findOwnedContact(contactId, owner.getId());
        Revisions.require(request.version(), contact.getVersion());
        contact.touch();
        contact.updateDetails(
                normalizeRequired(request.name()),
                normalizeOptional(request.organization()),
                normalizeOptional(request.jobTitle()),
                request.birthday(),
                toAddress(request.address()),
                normalizeOptional(request.notes()),
                toPhoneNumbers(request.phoneNumbers()),
                toEmailAddresses(request.emailAddresses())
        );
        contact.updateContactContext(
                normalizeOptional(request.relationship()),
                normalizeOptional(request.instagram()),
                normalizeOptional(request.whatsapp()),
                normalizeOptional(request.twitter()),
                normalizeOptional(request.discord()),
                normalizeOptional(request.linkedin()),
                normalizeOptional(request.telegram()),
                normalizeOptional(request.tiktok())
        );
        birthdayImportantDateSynchronizer.syncBirthdayDateFromContact(contact);

        relations.apply(authenticatedId, contactId, request);
        contactRepository.flush();
        return ContactResponse.from(contact);
    }

    @Transactional
    public void deleteContact(String authenticatedId, Long contactId, Long version) {
        User owner = findAuthenticatedUser(authenticatedId);
        Contact contact = findOwnedContact(contactId, owner.getId());
        if (version != null) Revisions.require(version, contact.getVersion());

        contactRepository.delete(contact);
    }

    private User findAuthenticatedUser(String authenticatedId) {
        return userRepository.findById(Long.valueOf(authenticatedId))
                .orElseThrow(() -> new UsernameNotFoundException("User not found"));
    }

    private Contact findOwnedContact(Long contactId, Long ownerId) {
        return contactRepository.findByIdAndOwnerId(contactId, ownerId)
                .orElseThrow(() -> new ContactNotFoundException(contactId));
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

    private ContactAddress toAddress(ContactAddressRequest request) {
        if (request == null) {
            return null;
        }

        ContactAddress address = new ContactAddress(
                normalizeOptional(request.street()),
                normalizeOptional(request.city()),
                normalizeOptional(request.state()),
                normalizeOptional(request.postalCode()),
                normalizeOptional(request.country())
        );

        if (address.isEmpty()) {
            return null;
        }
        return address;
    }

    private List<ContactPhoneNumber> toPhoneNumbers(List<ContactPhoneRequest> requests) {
        if (requests == null) {
            return Collections.emptyList();
        }

        return requests.stream()
                .map(request -> new ContactPhoneNumber(
                        normalizeOptional(request.label()),
                        normalizeRequired(request.number())
                ))
                .toList();
    }

    private List<ContactEmailAddress> toEmailAddresses(List<ContactEmailRequest> requests) {
        if (requests == null) {
            return Collections.emptyList();
        }

        return requests.stream()
                .map(request -> new ContactEmailAddress(
                        normalizeOptional(request.label()),
                        normalizeRequired(request.email()).toLowerCase(Locale.ROOT)
                ))
                .toList();
    }
}
