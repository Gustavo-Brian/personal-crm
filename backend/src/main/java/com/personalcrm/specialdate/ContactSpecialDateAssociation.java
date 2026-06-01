package com.personalcrm.specialdate;

import com.personalcrm.contact.Contact;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import java.time.LocalDateTime;

@Entity
@Table(
        name = "contact_special_date_associations",
        uniqueConstraints = {
                @UniqueConstraint(
                        name = "uk_contact_special_date_associations_contact_code",
                        columnNames = {"contact_id", "special_date_code"}
                )
        }
)
public class ContactSpecialDateAssociation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "contact_id", nullable = false)
    private Contact contact;

    @Enumerated(EnumType.STRING)
    @Column(name = "special_date_code", nullable = false, length = 60)
    private SpecialDateCode code;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    protected ContactSpecialDateAssociation() {
    }

    public ContactSpecialDateAssociation(Contact contact, SpecialDateCode code) {
        this.contact = contact;
        this.code = code;
    }

    @PrePersist
    void prePersist() {
        createdAt = LocalDateTime.now();
    }

    public Long getId() {
        return id;
    }

    public Contact getContact() {
        return contact;
    }

    public SpecialDateCode getCode() {
        return code;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
}
