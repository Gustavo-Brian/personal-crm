package com.personalcrm.contact;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.HexFormat;
import java.util.List;
import org.springframework.dao.OptimisticLockingFailureException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ContactImportService {
    private final JdbcTemplate db;
    private final ContactService contacts;
    private final ObjectMapper mapper;

    public ContactImportService(JdbcTemplate db, ContactService contacts, ObjectMapper mapper) {
        this.db = db;
        this.contacts = contacts;
        this.mapper = mapper;
    }

    public List<Integer> confirmed(long owner, String file) {
        return db.queryForList("""
                SELECT row_number_in_file FROM import_receipts
                WHERE user_id = ? AND file_key = ? ORDER BY row_number_in_file
                """, Integer.class, owner, file);
    }

    @Transactional
    public void save(long owner, String file, int row, ContactRequest request) {
        String digest = fingerprint(request);
        // Serialize only imports for this account. The receipt and contact share this transaction.
        db.queryForObject("SELECT id FROM users WHERE id = ? FOR UPDATE", Long.class, owner);
        List<String> receipt = db.queryForList("""
                SELECT payload_hash FROM import_receipts
                WHERE user_id = ? AND file_key = ? AND row_number_in_file = ?
                """, String.class, owner, file, row);
        if (!receipt.isEmpty()) {
            if (!receipt.getFirst().equals(digest)) {
                throw new OptimisticLockingFailureException("Import row already confirmed with other data");
            }
            return;
        }
        db.update("""
                INSERT INTO import_receipts (user_id, file_key, row_number_in_file, payload_hash)
                VALUES (?, ?, ?, ?)
                """, owner, file, row, digest);
        contacts.createContact(Long.toString(owner), request);
    }

    private String fingerprint(ContactRequest request) {
        try {
            byte[] data = mapper.writeValueAsBytes(request);
            return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(data));
        } catch (JsonProcessingException | NoSuchAlgorithmException ex) {
            throw new IllegalStateException("Cannot fingerprint contact", ex);
        }
    }
}
