ALTER TABLE contacts ADD COLUMN relationship VARCHAR(80) NULL;
ALTER TABLE contacts ADD COLUMN instagram VARCHAR(160) NULL;
ALTER TABLE contacts ADD COLUMN whatsapp VARCHAR(160) NULL;
ALTER TABLE contacts ADD COLUMN twitter VARCHAR(160) NULL;
ALTER TABLE contacts ADD COLUMN discord VARCHAR(160) NULL;
ALTER TABLE contacts ADD COLUMN linkedin VARCHAR(160) NULL;
ALTER TABLE contacts ADD COLUMN telegram VARCHAR(160) NULL;
ALTER TABLE contacts ADD COLUMN tiktok VARCHAR(160) NULL;

CREATE TABLE contact_occupations (
    id BIGINT NOT NULL AUTO_INCREMENT,
    contact_id BIGINT NOT NULL,
    title VARCHAR(120) NOT NULL,
    organization VARCHAR(160) NULL,
    area VARCHAR(120) NULL,
    start_date DATE NULL,
    end_date DATE NULL,
    is_current BOOLEAN NOT NULL DEFAULT FALSE,
    description VARCHAR(1000) NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    CONSTRAINT fk_contact_occupations_contact
        FOREIGN KEY (contact_id) REFERENCES contacts(id)
        ON DELETE CASCADE
);

CREATE INDEX idx_contact_occupations_contact_id ON contact_occupations(contact_id);
