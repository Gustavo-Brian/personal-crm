# Security scope

Use a local, disposable database and synthetic contacts. Do not expose the
development servers to the network. The application stores contact details
in MySQL. Restrict database access, backups and logs accordingly. Delete
test data when finished. Never report a security issue with real records,
passwords, tokens or a full database dump. Use GitHub private vulnerability
reporting if enabled. Otherwise ask the maintainer for a private channel
without posting the details publicly.

## Sessions and browser boundary

The API accepts a bearer token and checks the account ID, issuer, expiry and
current session version. Signing out or changing credentials invalidates older
tokens. An offline sign-out can only clear the local session. Sign in and sign
out again while connected to revoke other sessions.

The client keeps the session in `sessionStorage` to survive reloads in the same
tab. An injected same-origin script could still read it. Use the same-origin
`/api` proxy. The HTML content policy limits script and connection sources,
blocks plug-ins and disallows a base URL override. Inline styling is needed
for user-selected colors. React renders notes as text.

Before hosting, review TLS, CSP response headers, rate limits, retention and
recovery. Moving to HttpOnly cookies would also require a CSRF strategy,
changed API clients and a review of multi-tab behavior.

## Maven review

The CI check sends resolved public group IDs, artifact IDs and versions to
OSV, including test dependencies. It reports matches and fails on unreviewed
coordinates or advisories. The following decisions apply only to this stack
and the code paths reviewed on 2026-12-27. Reassess before changing features
or dependencies, even if a component version stays the same.

| Component | Advisory | Reason for the current assessment |
| --- | --- | --- |
| Boot autoconfigure 3.5.16 | [59414](https://spring.io/security/cve-2026-59414/) | Explicit public routes and authenticated fallback. No EndpointRequest or PathRequest. |
| Security Web 6.5.11 | [59273](https://spring.io/security/cve-2026-59273/) | No ELRequestMatcher or user-configured matcher binding. |
| Security Web and Core 6.5.11 | [59276](https://spring.io/security/cve-2026-59276/) | BCrypt and JWT. No Digest, key-based persistence tokens, Password4j encoders or in-memory authorization server. |
| Beans 6.2.19 | [59282](https://spring.io/security/cve-2026-59282/) | JSON records and explicit scalar parameters. No arbitrary property-path binding. |
| Web 6.2.19 | [59281](https://spring.io/security/cve-2026-59281/) | No HTML error rendering via EscapedErrors. |
| Web 6.2.19 | [47889](https://spring.io/security/cve-2026-47889/) | Servlet Tomcat, no reactive Jetty cookie adapter. |
| Web MVC 6.2.19 | [59313](https://spring.io/security/cve-2026-59313/) | No functional SSE endpoint. |
| Web MVC 6.2.19 | [47890](https://spring.io/security/cve-2026-47890/) | No SSE view fragments. |
| Web MVC 6.2.19 | [47884](https://spring.io/security/cve-2026-47884/) | No XsltView or implicit view rendering. |

The versions match the advisories. The affected features were not identified
in this application. Revisit the Spring baseline before a deployment.
