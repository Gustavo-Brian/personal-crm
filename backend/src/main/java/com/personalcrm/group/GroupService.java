package com.personalcrm.group;

import com.personalcrm.common.Revisions;
import com.personalcrm.contact.Contact;
import com.personalcrm.contact.ContactNotFoundException;
import com.personalcrm.contact.ContactRepository;
import com.personalcrm.contact.ContactResponse;
import com.personalcrm.user.User;
import com.personalcrm.user.UserRepository;
import java.util.List;
import java.util.Locale;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class GroupService {

    private final ContactGroupRepository groupRepository;
    private final ContactGroupMembershipRepository membershipRepository;
    private final ContactRepository contactRepository;
    private final UserRepository userRepository;

    public GroupService(
            ContactGroupRepository groupRepository,
            ContactGroupMembershipRepository membershipRepository,
            ContactRepository contactRepository,
            UserRepository userRepository
    ) {
        this.groupRepository = groupRepository;
        this.membershipRepository = membershipRepository;
        this.contactRepository = contactRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public List<GroupResponse> listGroups(String authenticatedId) {
        User owner = findAuthenticatedUser(authenticatedId);

        return groupRepository.findByOwnerIdOrderByNameAsc(owner.getId())
                .stream()
                .map(GroupResponse::from)
                .toList();
    }

    @Transactional
    public GroupResponse createGroup(String authenticatedId, GroupRequest request) {
        User owner = findAuthenticatedUser(authenticatedId);
        ContactGroup group = new ContactGroup(
                owner,
                normalizeRequired(request.name()),
                normalizeOptional(request.description()),
                normalizeColorHex(request.colorHex())
        );

        return GroupResponse.from(groupRepository.save(group));
    }

    @Transactional(readOnly = true)
    public GroupResponse getGroup(String authenticatedId, Long groupId) {
        User owner = findAuthenticatedUser(authenticatedId);
        ContactGroup group = findOwnedGroup(groupId, owner.getId());

        return GroupResponse.from(group);
    }

    @Transactional
    public GroupResponse updateGroup(String authenticatedId, Long groupId, GroupRequest request) {
        User owner = findAuthenticatedUser(authenticatedId);
        ContactGroup group = findOwnedGroup(groupId, owner.getId());
        Revisions.require(request.version(), group.getVersion());
        group.updateDetails(
                normalizeRequired(request.name()),
                normalizeOptional(request.description()),
                normalizeColorHex(request.colorHex())
        );

        groupRepository.flush();
        return GroupResponse.from(group);
    }

    @Transactional
    public void deleteGroup(String authenticatedId, Long groupId, Long version) {
        User owner = findAuthenticatedUser(authenticatedId);
        ContactGroup group = findOwnedGroup(groupId, owner.getId());
        if (version != null) Revisions.require(version, group.getVersion());

        groupRepository.delete(group);
    }

    @Transactional(readOnly = true)
    public List<ContactResponse> listGroupContacts(String authenticatedId, Long groupId) {
        User owner = findAuthenticatedUser(authenticatedId);
        findOwnedGroup(groupId, owner.getId());

        return membershipRepository.findByGroupIdAndGroupOwnerIdAndContactOwnerIdOrderByContactNameAsc(
                        groupId,
                        owner.getId(),
                        owner.getId()
                )
                .stream()
                .map(ContactGroupMembership::getContact)
                .map(ContactResponse::from)
                .toList();
    }

    @Transactional
    public ContactResponse addContactToGroup(String authenticatedId, Long groupId, Long contactId) {
        User owner = findAuthenticatedUser(authenticatedId);
        ContactGroup group = findOwnedGroup(groupId, owner.getId());
        Contact contact = findOwnedContact(contactId, owner.getId());

        if (!membershipRepository.existsByGroupIdAndContactId(group.getId(), contact.getId())) {
            membershipRepository.save(new ContactGroupMembership(group, contact));
        }

        return ContactResponse.from(contact);
    }

    @Transactional
    public void removeContactFromGroup(String authenticatedId, Long groupId, Long contactId) {
        User owner = findAuthenticatedUser(authenticatedId);
        ContactGroup group = findOwnedGroup(groupId, owner.getId());
        Contact contact = findOwnedContact(contactId, owner.getId());

        membershipRepository.findByGroupIdAndContactId(group.getId(), contact.getId())
                .ifPresent(membershipRepository::delete);
    }

    private User findAuthenticatedUser(String authenticatedId) {
        return userRepository.findById(Long.valueOf(authenticatedId))
                .orElseThrow(() -> new UsernameNotFoundException("User not found"));
    }

    private ContactGroup findOwnedGroup(Long groupId, Long ownerId) {
        return groupRepository.findByIdAndOwnerId(groupId, ownerId)
                .orElseThrow(() -> new GroupNotFoundException(groupId));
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

    private String normalizeColorHex(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }
        return value.trim().toUpperCase(Locale.ROOT);
    }
}
