package com.personalcrm.contact;

import com.personalcrm.user.User;
import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Embedded;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OrderColumn;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

@Entity
@Table(name = "contacts")
public class Contact {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User owner;

    @Column(nullable = false, length = 160)
    private String name;

    @Column(length = 160)
    private String organization;

    @Column(name = "job_title", length = 120)
    private String jobTitle;

    private LocalDate birthday;

    @Column(length = 40)
    private String gender;

    @Column(length = 40)
    private String sexuality;

    @Column(length = 80)
    private String relationship;

    @Embedded
    private ContactAddress address;

    @Column(length = 2000)
    private String notes;

    @Column(length = 160)
    private String instagram;

    @Column(length = 160)
    private String whatsapp;

    @Column(length = 160)
    private String twitter;

    @Column(length = 160)
    private String discord;

    @Column(length = 160)
    private String linkedin;

    @Column(length = 160)
    private String telegram;

    @Column(length = 160)
    private String tiktok;

    @ElementCollection
    @CollectionTable(name = "contact_phone_numbers", joinColumns = @JoinColumn(name = "contact_id"))
    @OrderColumn(name = "sort_order")
    private List<ContactPhoneNumber> phoneNumbers = new ArrayList<>();

    @ElementCollection
    @CollectionTable(name = "contact_email_addresses", joinColumns = @JoinColumn(name = "contact_id"))
    @OrderColumn(name = "sort_order")
    private List<ContactEmailAddress> emailAddresses = new ArrayList<>();

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    protected Contact() {
    }

    public Contact(User owner, String name, String organization, String jobTitle, LocalDate birthday) {
        this(owner, name, organization, jobTitle, birthday, null, null, null, null, List.of(), List.of());
    }

    public Contact(
            User owner,
            String name,
            String organization,
            String jobTitle,
            LocalDate birthday,
            ContactAddress address,
            String notes,
            List<ContactPhoneNumber> phoneNumbers,
            List<ContactEmailAddress> emailAddresses
    ) {
        this(owner, name, organization, jobTitle, birthday, null, null, address, notes, phoneNumbers, emailAddresses);
    }

    public Contact(
            User owner,
            String name,
            String organization,
            String jobTitle,
            LocalDate birthday,
            String gender,
            ContactAddress address,
            String notes,
            List<ContactPhoneNumber> phoneNumbers,
            List<ContactEmailAddress> emailAddresses
    ) {
        this(owner, name, organization, jobTitle, birthday, gender, null, address, notes, phoneNumbers, emailAddresses);
    }

    public Contact(
            User owner,
            String name,
            String organization,
            String jobTitle,
            LocalDate birthday,
            String gender,
            String sexuality,
            ContactAddress address,
            String notes,
            List<ContactPhoneNumber> phoneNumbers,
            List<ContactEmailAddress> emailAddresses
    ) {
        this.owner = owner;
        this.name = name;
        this.organization = organization;
        this.jobTitle = jobTitle;
        this.birthday = birthday;
        this.gender = gender;
        this.sexuality = sexuality;
        this.address = address;
        this.notes = notes;
        replacePhoneNumbers(phoneNumbers);
        replaceEmailAddresses(emailAddresses);
    }

    @PrePersist
    void prePersist() {
        LocalDateTime now = LocalDateTime.now();
        createdAt = now;
        updatedAt = now;
    }

    @PreUpdate
    void preUpdate() {
        updatedAt = LocalDateTime.now();
    }

    public Long getId() {
        return id;
    }

    public User getOwner() {
        return owner;
    }

    public String getName() {
        return name;
    }

    public String getOrganization() {
        return organization;
    }

    public String getJobTitle() {
        return jobTitle;
    }

    public LocalDate getBirthday() {
        return birthday;
    }

    public String getGender() {
        return gender;
    }

    public String getSexuality() {
        return sexuality;
    }

    public String getRelationship() {
        return relationship;
    }

    public ContactAddress getAddress() {
        return address;
    }

    public String getNotes() {
        return notes;
    }

    public String getInstagram() {
        return instagram;
    }

    public String getWhatsapp() {
        return whatsapp;
    }

    public String getTwitter() {
        return twitter;
    }

    public String getDiscord() {
        return discord;
    }

    public String getLinkedin() {
        return linkedin;
    }

    public String getTelegram() {
        return telegram;
    }

    public String getTiktok() {
        return tiktok;
    }

    public List<ContactPhoneNumber> getPhoneNumbers() {
        return phoneNumbers == null
                ? List.of()
                : phoneNumbers.stream().filter(Objects::nonNull).toList();
    }

    public List<ContactEmailAddress> getEmailAddresses() {
        return emailAddresses == null
                ? List.of()
                : emailAddresses.stream().filter(Objects::nonNull).toList();
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void updateBasicInfo(String name, String organization, String jobTitle, LocalDate birthday) {
        this.name = name;
        this.organization = organization;
        this.jobTitle = jobTitle;
        this.birthday = birthday;
    }

    public void updateBirthday(LocalDate birthday) {
        this.birthday = birthday;
    }

    public void updateDetails(
            String name,
            String organization,
            String jobTitle,
            LocalDate birthday,
            String gender,
            ContactAddress address,
            String notes,
            List<ContactPhoneNumber> phoneNumbers,
            List<ContactEmailAddress> emailAddresses
    ) {
        updateDetails(name, organization, jobTitle, birthday, gender, null, address, notes, phoneNumbers, emailAddresses);
    }

    public void updateDetails(
            String name,
            String organization,
            String jobTitle,
            LocalDate birthday,
            String gender,
            String sexuality,
            ContactAddress address,
            String notes,
            List<ContactPhoneNumber> phoneNumbers,
            List<ContactEmailAddress> emailAddresses
    ) {
        this.name = name;
        this.organization = organization;
        this.jobTitle = jobTitle;
        this.birthday = birthday;
        this.gender = gender;
        this.sexuality = sexuality;
        this.address = address;
        this.notes = notes;
        replacePhoneNumbers(phoneNumbers);
        replaceEmailAddresses(emailAddresses);
    }

    public void updateContactContext(
            String relationship,
            String instagram,
            String whatsapp,
            String twitter,
            String discord,
            String linkedin,
            String telegram,
            String tiktok
    ) {
        this.relationship = relationship;
        this.instagram = instagram;
        this.whatsapp = whatsapp;
        this.twitter = twitter;
        this.discord = discord;
        this.linkedin = linkedin;
        this.telegram = telegram;
        this.tiktok = tiktok;
    }

    private void replacePhoneNumbers(List<ContactPhoneNumber> phoneNumbers) {
        this.phoneNumbers.clear();
        if (phoneNumbers != null) {
            this.phoneNumbers.addAll(phoneNumbers);
        }
    }

    private void replaceEmailAddresses(List<ContactEmailAddress> emailAddresses) {
        this.emailAddresses.clear();
        if (emailAddresses != null) {
            this.emailAddresses.addAll(emailAddresses);
        }
    }
}
