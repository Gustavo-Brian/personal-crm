package com.personalcrm.contact;

public class ContactOccupationNotFoundException extends RuntimeException {

    public ContactOccupationNotFoundException(Long occupationId) {
        super("Contact occupation not found: " + occupationId);
    }
}
