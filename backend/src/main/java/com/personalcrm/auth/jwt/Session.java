package com.personalcrm.auth.jwt;

import java.security.Principal;

public record Session(Long id, long version) implements Principal {
    @Override
    public String getName() {
        return id.toString();
    }
}
