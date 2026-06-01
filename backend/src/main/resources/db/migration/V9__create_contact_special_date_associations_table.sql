CREATE TABLE contact_special_date_associations (
    id BIGINT NOT NULL AUTO_INCREMENT,
    contact_id BIGINT NOT NULL,
    special_date_code VARCHAR(60) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    CONSTRAINT fk_contact_special_date_associations_contact FOREIGN KEY (contact_id) REFERENCES contacts (id) ON DELETE CASCADE,
    CONSTRAINT uk_contact_special_date_associations_contact_code UNIQUE (contact_id, special_date_code)
);

CREATE INDEX idx_contact_special_date_associations_contact_id ON contact_special_date_associations (contact_id);
CREATE INDEX idx_contact_special_date_associations_code ON contact_special_date_associations (special_date_code);
