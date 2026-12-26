package com.personalcrm.contact;

import com.personalcrm.common.Revisions;
import com.personalcrm.user.User;
import com.personalcrm.user.UserRepository;
import java.util.List;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ImportantDateService {

    private final ImportantDateRepository importantDateRepository;
    private final ContactRepository contactRepository;
    private final BirthdayImportantDateSynchronizer birthdayImportantDateSynchronizer;
    private final UserRepository userRepository;

    public ImportantDateService(
            ImportantDateRepository importantDateRepository,
            ContactRepository contactRepository,
            BirthdayImportantDateSynchronizer birthdayImportantDateSynchronizer,
            UserRepository userRepository
    ) {
        this.importantDateRepository = importantDateRepository;
        this.contactRepository = contactRepository;
        this.birthdayImportantDateSynchronizer = birthdayImportantDateSynchronizer;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public List<ImportantDateResponse> listImportantDates(String authenticatedId, Long contactId) {
        Contact contact = findOwnedContact(authenticatedId, contactId);

        return importantDateRepository.findByContactIdOrderByDateAscTitleAsc(contact.getId())
                .stream()
                .map(ImportantDateResponse::from)
                .toList();
    }

    @Transactional
    public ImportantDateResponse createImportantDate(
            String authenticatedId,
            Long contactId,
            ImportantDateRequest request
    ) {
        Contact contact = findOwnedContact(authenticatedId, contactId);
        contact.touch();
        ImportantDate importantDate = new ImportantDate(
                contact,
                normalizeRequired(request.title()),
                request.date(),
                request.type(),
                normalizeOptional(request.description())
        );

        ImportantDate savedImportantDate = importantDateRepository.save(importantDate);
        birthdayImportantDateSynchronizer.syncContactBirthdayFromImportantDate(contact, savedImportantDate);

        return ImportantDateResponse.from(savedImportantDate);
    }

    @Transactional(readOnly = true)
    public ImportantDateResponse getImportantDate(String authenticatedId, Long contactId, Long importantDateId) {
        findOwnedContact(authenticatedId, contactId);
        ImportantDate importantDate = findImportantDate(contactId, importantDateId);

        return ImportantDateResponse.from(importantDate);
    }

    @Transactional
    public ImportantDateResponse updateImportantDate(
            String authenticatedId,
            Long contactId,
            Long importantDateId,
            ImportantDateRequest request
    ) {
        Contact contact = findOwnedContact(authenticatedId, contactId);
        contact.touch();
        ImportantDate importantDate = findImportantDate(contactId, importantDateId);
        Revisions.require(request.version(), importantDate.getVersion());
        importantDate.updateDetails(
                normalizeRequired(request.title()),
                request.date(),
                request.type(),
                normalizeOptional(request.description())
        );
        importantDateRepository.flush();
        birthdayImportantDateSynchronizer.syncContactBirthdayFromImportantDate(contact, importantDate);

        return ImportantDateResponse.from(importantDate);
    }

    @Transactional
    public void deleteImportantDate(String authenticatedId, Long contactId, Long importantDateId, Long version) {
        Contact contact = findOwnedContact(authenticatedId, contactId);
        contact.touch();
        ImportantDate importantDate = findImportantDate(contactId, importantDateId);
        if (version != null) Revisions.require(version, importantDate.getVersion());
        boolean deletingBirthday = importantDate.getType() == ImportantDateType.BIRTHDAY;

        importantDateRepository.delete(importantDate);
        importantDateRepository.flush();
        if (deletingBirthday, Long version) {
            birthdayImportantDateSynchronizer.syncContactBirthdayAfterImportantDateDeletion(contact);
        }
    }

    private Contact findOwnedContact(String authenticatedId, Long contactId) {
        User owner = userRepository.findById(Long.valueOf(authenticatedId))
                .orElseThrow(() -> new UsernameNotFoundException("User not found"));

        return contactRepository.findByIdAndOwnerId(contactId, owner.getId())
                .orElseThrow(() -> new ContactNotFoundException(contactId));
    }

    private ImportantDate findImportantDate(Long contactId, Long importantDateId) {
        return importantDateRepository.findByIdAndContactId(importantDateId, contactId)
                .orElseThrow(() -> new ImportantDateNotFoundException(importantDateId));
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
