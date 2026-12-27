package com.personalcrm.auth.jwt;

import com.personalcrm.user.User;
import java.time.Duration;
import java.time.Instant;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.security.oauth2.jwt.JwtException;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.stereotype.Service;

@Service
public class JwtTokenService {

    private final JwtEncoder jwtEncoder;
    private final JwtDecoder jwtDecoder;
    private final String issuer;
    private final Duration expiration;

    public JwtTokenService(
            JwtEncoder jwtEncoder,
            JwtDecoder jwtDecoder,
            @Value("${app.jwt.issuer}") String issuer,
            @Value("${app.jwt.expiration-seconds}") long expirationSeconds
    ) {
        this.jwtEncoder = jwtEncoder;
        this.jwtDecoder = jwtDecoder;
        if (issuer.isBlank() || expirationSeconds <= 0 || expirationSeconds > 86400) {
            throw new IllegalArgumentException("Set a JWT issuer and a lifetime of 1 to 86400 seconds");
        }
        this.issuer = issuer;
        this.expiration = Duration.ofSeconds(expirationSeconds);
    }

    public String generateToken(User user) {
        Instant now = Instant.now();
        JwtClaimsSet claims = JwtClaimsSet.builder()
                .issuer(issuer)
                .issuedAt(now)
                .expiresAt(now.plus(expiration))
                .subject(user.getId().toString())
                .claim("session", user.getSessionVersion())
                .build();
        JwsHeader header = JwsHeader.with(MacAlgorithm.HS256).build();

        return jwtEncoder.encode(JwtEncoderParameters.from(header, claims)).getTokenValue();
    }

    public boolean isValid(String token) {
        try {
            decode(token);
            return true;
        } catch (JwtException exception) {
            return false;
        }
    }

    public String getSubject(String token) {
        return decode(token).getSubject();
    }

    public Long getUserId(String token) {
        return Long.valueOf(decode(token).getSubject());
    }

    public Instant getExpiresAt(String token) {
        return decode(token).getExpiresAt();
    }

    Jwt decode(String token) {
        Jwt jwt = jwtDecoder.decode(token);
        if (!issuer.equals(jwt.getClaimAsString("iss")) || jwt.getExpiresAt() == null
                || !jwt.getExpiresAt().isAfter(Instant.now())
                || !(jwt.getClaims().get("session") instanceof Number)
                || jwt.getSubject() == null) {
            throw new JwtException("Invalid session");
        }
        return jwt;
    }
}
