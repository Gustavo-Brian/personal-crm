package com.personalcrm.auth.jwt;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import com.personalcrm.user.User;
import com.personalcrm.user.UserRepository;
import java.util.List;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtException;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private static final String AUTHORIZATION_HEADER = "Authorization";
    private static final String BEARER_PREFIX = "Bearer ";

    private final JwtTokenService jwtTokenService;
    private final UserRepository users;

    public JwtAuthenticationFilter(JwtTokenService jwtTokenService, UserRepository users) {
        this.jwtTokenService = jwtTokenService;
        this.users = users;
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain
    ) throws ServletException, IOException {
        String token = resolveToken(request);

        if (token != null && SecurityContextHolder.getContext().getAuthentication() == null) {
            try {
                authenticateFromToken(request, token);
            } catch (org.springframework.dao.DataAccessException | org.springframework.transaction.TransactionException ex) {
                response.setStatus(HttpServletResponse.SC_SERVICE_UNAVAILABLE);
                return;
            }
        }

        filterChain.doFilter(request, response);
    }

    private void authenticateFromToken(HttpServletRequest request, String token) {
        Jwt jwt;
        Long id;
        try {
            jwt = jwtTokenService.decode(token);
            id = Long.valueOf(jwt.getSubject());
        } catch (JwtException | IllegalArgumentException invalidToken) {
            return;
        }
        User user = users.findById(id).orElse(null);
        long version = ((Number) jwt.getClaims().get("session")).longValue();
        if (user == null || user.getSessionVersion() != version) {
            return;
        }
        var authentication = new UsernamePasswordAuthenticationToken(
                new Session(id, version), null, List.of(new SimpleGrantedAuthority("ROLE_USER")));
        authentication.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
        SecurityContextHolder.getContext().setAuthentication(authentication);
    }

    private String resolveToken(HttpServletRequest request) {
        String authorization = request.getHeader(AUTHORIZATION_HEADER);
        if (authorization == null || !authorization.startsWith(BEARER_PREFIX)) {
            return null;
        }
        return authorization.substring(BEARER_PREFIX.length());
    }
}
