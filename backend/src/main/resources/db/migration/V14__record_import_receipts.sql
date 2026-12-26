CREATE TABLE import_receipts (
    user_id BIGINT NOT NULL,
    file_key VARCHAR(64) NOT NULL,
    row_number_in_file INT NOT NULL,
    payload_hash VARCHAR(64) NOT NULL,
    PRIMARY KEY (user_id, file_key, row_number_in_file),
    CONSTRAINT fk_receipt_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT ck_receipt_row CHECK (row_number_in_file BETWEEN 1 AND 500)
);
