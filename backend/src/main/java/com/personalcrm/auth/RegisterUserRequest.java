package com.personalcrm.auth;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record RegisterUserRequest(
        @NotBlank
        @Size(max = 120)
        String name,

        @NotBlank
        @Email
        @Size(max = 255)
        String email,

        @NotBlank
        @Size(min = 8, max = 72)
        String password
) {
    @jakarta.validation.constraints.AssertTrue(message = "Password must fit in 72 UTF-8 bytes and not be blank")
    public boolean isPasswordSupported() {
        return password == null || (!password.isBlank()
                && password.getBytes(java.nio.charset.StandardCharsets.UTF_8).length <= 72);
    }
}
