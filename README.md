# Personal CRM

Remember how you met someone, keep their contact details together and plan the next time you will meet. The interface is in Brazilian Portuguese, with light and dark themes.

![Home with upcoming appointments, birthdays and personal dates](assets/screenshots/inicio-desktop-claro.png)

## Project Background

Gustavo Brian started Personal CRM in May 2026 to keep track of personal and professional relationships. In December 2026, he revisited the project for his portfolio, adding a way to resume interrupted contact imports and testing how the app handles repeated submissions and keeps each account’s contacts separate.

## What you can do

- **Contacts** · Search by name, phone or email. Keep notes, communication channels, education and work history on one record.
- **Groups** · Organize people by shared interests or context and filter the address book by membership.
- **Agenda** · Schedule appointments and see birthdays, personal dates and annual celebrations.
- **Imports** · Preview CSV or vCard records locally, review rejected rows and resume an interrupted submission.
- **Profile** · Edit account details, change a password or revoke all sessions.

![Dark contact list with group filters](assets/screenshots/contatos-desktop-escuro.png)

<p>
  <img width="31%" src="assets/screenshots/ficha-movel-claro.png" alt="Mobile contact with communication shortcuts and context">
  <img width="31%" src="assets/screenshots/grupos-movel-escuro.png" alt="Expanded group with member search">
  <img width="31%" src="assets/screenshots/agenda-movel-claro.png" alt="Chronological appointment list on a phone">
</p>

Screenshots use synthetic data. The responsive layout supports keyboard navigation, labeled fields, modal focus management and reduced motion.

## Run locally

Use a disposable database and synthetic data. These instructions assume Bash, OpenSSL, JDK 21, Maven 3.9.12, Node.js 24 and npm 11. Start in the repository root. Choose one MySQL 8.4 setup.

### 1. Prepare the database

**Option A — Docker Compose v2** with `--wait` support. In the API terminal, generate credentials once for a new project volume. Keep them available for restarts. Changing environment variables does not reset existing MySQL accounts.

```bash
export DB_PASSWORD="$(openssl rand -hex 24)"
export MYSQL_ROOT_PASSWORD="$(openssl rand -hex 24)"
export DB_USERNAME=crm_local
export DB_URL='jdbc:mysql://127.0.0.1:33306/crm_local?serverTimezone=UTC'
docker compose up --wait --wait-timeout 180
```

**Option B — existing MySQL**. Ask your local database administrator to create an empty schema and a dedicated user. For a local default port, run the following as an administrator in the MySQL client. Replace the placeholder with a fresh random password.

```sql
CREATE DATABASE crm_local CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
CREATE USER 'crm_local'@'127.0.0.1' IDENTIFIED BY '<fresh-random-password>';
GRANT ALL ON crm_local.* TO 'crm_local'@'127.0.0.1';
```

In the API terminal set the connection details, adjusting the port as needed.

```bash
export DB_USERNAME=crm_local
export DB_URL='jdbc:mysql://127.0.0.1:3306/crm_local?serverTimezone=UTC'
read -rsp 'Database password: ' DB_PASSWORD
export DB_PASSWORD
```

### 2. Start the Spring Boot API

Use the same terminal. Keep secrets outside Git. A new signing key invalidates previous tokens.

```bash
export JWT_SECRET="$(openssl rand -hex 48)"
cd backend
mvn -B -ntp -DfailIfNoTests=true clean verify
java -jar target/personal-crm-backend-0.0.1-SNAPSHOT.jar
```

Wait for Spring Boot to start on `127.0.0.1:8080`. Flyway creates or upgrades the schema and Hibernate validates it. Back up existing data before upgrading. Never change a previously applied migration. MySQL DDL can commit independently, so inspect the migration history before retrying a failure.

### 3. Start the React client

Open another terminal at the repository root.

```bash
cd frontend
npm ci --ignore-scripts --no-audit --no-fund
npm run dev -- --strictPort
```

Open [Personal CRM](http://127.0.0.1:5173), select **Criar agora** and register a test account. The Vite development proxy forwards `/api` to Spring Boot.

### 4. Try a recoverable import

Save the following UTF-8 text as `agenda.csv` and choose **Contatos → Importar**.

```csv
Name,Email
Alex Vale,alex@example.invalid
Sam Dias,sam@example.invalid
Example,incomplete
```

Expect two pending rows and one rejection. Save both valid rows, then reopen the identical file. The two confirmed rows cannot be submitted again. If a response is lost, reopen the same bytes to reconcile with the server before retrying.

Stop the two application processes with Ctrl+C. For Compose, run `docker compose stop` from the root in the original shell to retain the volume. Use `docker compose down --volumes` only to **permanently erase** that disposable database.

## Architecture and trade-offs

The React 18 client uses TypeScript, Vite, Tailwind CSS and Axios. Controllers in Spring Boot 3.5 receive JSON, services enforce ownership and transactions, and Spring Data JPA and JDBC persist to MySQL. The server and database run as separate processes.

| Decision | Behavior |
| --- | --- |
| User isolation | Spring Security verifies the bearer token. The server scopes lookups to its account ID. Records owned by other users appear missing. |
| Session lifecycle | The API checks expiry and account revision. Credential changes return a new token. Logout revokes the account's sessions. |
| Reliable imports | Parsing stays in the browser. A contact and its receipt commit together. Account, SHA-256 of the original file and record number identify a submission. An identical retry returns 204. A changed payload at that position returns 409. |
| Transactional edits | Contact details, birthday and submitted relation lists change together. A failed write rolls back the transaction. |
| Optimistic concurrency | Updates require the current version. Send it on deletes as well. A stale write returns 409. The edit screen keeps the draft available to copy before reloading. |

### Configuration and API

Spring reads `DB_URL` (JDBC URL), `DB_USERNAME`, `DB_PASSWORD` and `JWT_SECRET` (at least 32 UTF-8 bytes) at startup. Optional `JWT_ISSUER` defaults to `personal-crm`. `JWT_EXPIRATION_SECONDS` defaults to 3600 and accepts 1–86400. The database connection uses UTC. Enter appointments as local date-times without an offset. Vite reads `VITE_API_BASE_URL` at development startup or build time. Keep the default same-origin `/api` path. Never place secrets in client variables.

[OpenAPI 3.0.3](backend/openapi.yaml) describes all 46 operations. Use a local OpenAPI viewer or import the file into an HTTP client. Register at `POST /api/auth/register` with `name`, `email` and `password`, then send `email` and `password` to `POST /api/auth/login`. Send the returned token as `Authorization: Bearer <token>` on private requests such as `GET /api/contacts`. Use a fresh password of at least eight characters and at most 72 UTF-8 bytes.

## Verification

Run each line from the repository root. The backend suite uses H2. The optional smoke test requires Python 3.11+ and the running API on a **disposable MySQL schema**. It creates test accounts and records.

```bash
(cd backend && mvn -B -ntp -DfailIfNoTests=true clean verify dependency:tree -DoutputFile=target/tree.txt)
python3 .github/checks/audit_maven.py backend/target/tree.txt
(cd frontend && npm run typecheck && npm test && npm run build && npm audit)
python3 .github/checks/mysql_smoke.py
```

The [verification workflow](.github/workflows/verify.yml) also provisions MySQL and checks the migration version. See the [security review](SECURITY.md) for the Maven advisory decisions and remaining risks.

## Limits

- The import preview accepts UTF-8 CSV and simple vCard files up to 1 MiB and 500 records. It does not deduplicate people across changed files or ordinary creation requests. Leaving the preview loses unsaved edits and selections. The current request may still commit.
- Lists are unpaginated. Group membership may require extra requests. Deletes without a version cannot detect stale data.
- Session storage is readable by same-origin scripts. Offline logout cannot guarantee remote revocation. This is a local portfolio application. Review security and privacy controls before hosting it or using real contacts.

## License

[MIT](LICENSE) for the original work. See [third-party notices](THIRD_PARTY_NOTICES.md).
