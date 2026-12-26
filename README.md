# Personal CRM

Personal CRM is a private address book for remembering people, how you met and when to get together. The Portuguese interface supports light and dark themes on desktop and mobile.

## What you can do

| Area | Everyday use |
| --- | --- |
| Início | Check contact and group totals, the next five appointments and the next five personal dates. |
| Contatos | Find a person, organize communication channels, keep a multiline note, add optional work or education details, and import an address book. |
| Grupos | Create groups and browse members. Open a contact to add or remove memberships. |
| Agenda | Schedule appointments, review birthdays and important dates, and associate contacts with yearly celebrations. |
| Perfil | Update your name, email or password, choose a theme and sign out. |

## Run locally

Use synthetic data in a separate development database. The application is undergoing consolidation and is not ready for real contact data or public deployment.

Use Java 21, Maven 3.9, MySQL 8, Node.js 24 and npm. Create an empty MySQL schema and a dedicated user with access limited to that schema, including permission to run Flyway migrations. Provide fresh development secrets in the backend terminal. Set `DB_PASSWORD` to the account password and `JWT_SECRET` to a randomly generated secret of at least 32 bytes. Keep both outside Git.

From the repository root, start the API in a shell with those variables defined. Adjust the example schema, port and account to match your local instance.

```bash
cd backend
export DB_URL='jdbc:mysql://127.0.0.1:3306/crm_local?serverTimezone=UTC'
export DB_USERNAME='crm_local'
: "${DB_PASSWORD:?Set DB_PASSWORD for this database}"
: "${JWT_SECRET:?Set a fresh JWT_SECRET}"
mvn clean package
java -jar target/personal-crm-backend-0.0.1-SNAPSHOT.jar --server.address=127.0.0.1
```

Flyway applies migrations on startup and Hibernate validates the schema. Keep existing migration files intact. Start the client in another terminal from the repository root.

```bash
cd frontend
npm ci
npm test
npm run build
npm run dev -- --host 127.0.0.1 --strictPort
```

Open [the local client](http://127.0.0.1:5173). The default Vite proxy forwards `/api` to the backend on port 8080. Use `VITE_API_BASE_URL` only for a different API location. Register a test account, create a group and import the sample below.

## Try an import

Open **Contatos → Importar**. Save this UTF-8 sample as `agenda.csv`, review the preview and save the selected people. You can also use a `.vcf` file with simple vCard records.

```csv
First Name,Last Name,Email,Company,Position
Luna,Exemplo,luna@example.invalid,Ateliê de Exemplo,Ilustradora
Sol,Modelo,sol@example.invalid,,
```

The browser reads the file locally and sends selected contact fields to the API. CSV supports comma-separated names, phone, email, organization, role and optional profile columns, including compatible LinkedIn CSV headers. vCard supports names, phone numbers, email, organization, title and full birthdays in YYYY-MM-DD or YYYYMMDD format. Neither parser offers complete format coverage.

Open Luna's record, associate a group and add a birthday. Create an appointment linked to Luna in **Agenda**. Check **Início** and sign in with a second test account to verify that the lists are separate.

## Implementation and limits

- Java and Spring Boot provide authenticated REST endpoints, owner-scoped JPA queries and MySQL persistence. React, TypeScript, React Router and Tailwind CSS provide the client. Account updates return a replacement token.
- Birthdays and anniversary dates repeat annually. Other personal dates occur once. The calendar uses the server's local time for appointments. Use the same time zone on client and server.
- The contact note stores relationship context as one text field. The optional street line includes the house number and neighborhood. Deleting an individual contact removes its dependent records and leaves linked appointments without a contact.
- Import saves one person at a time. Progress lives in the page. An interruption can leave partial results. Check saved contacts before resubmitting. The preview can collapse similar entries, and repeated submissions may create duplicates.
- Editing a contact and changing its related records can require separate requests. Concurrent edits, session handling, dependency updates and failure recovery still need dedicated testing and hardening.
- `mvn test` exercises the backend with H2 in MySQL mode. Vitest covers client adapters, navigation and import parsing. Test against an isolated MySQL instance before relying on database-specific behavior.

## API Reference

The development API runs at

```text
http://localhost:8080/api
```

Send the token from login with each protected request.

```http
Authorization: Bearer jwt-token
```

### Authentication

| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/auth/register` | Creates a user account. |
| `POST` | `/auth/login` | Authenticates a user and returns a bearer token. |
| `PUT` | `/auth/credentials` | Updates the authenticated user's name, email, and optional password. |

### Contact

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/contacts` | Lists contacts owned by the authenticated user. |
| `POST` | `/contacts` | Creates a contact for the authenticated user. |
| `GET` | `/contacts/{id}` | Returns one owned contact by id. |
| `PUT` | `/contacts/{id}` | Updates one owned contact by id. |
| `DELETE` | `/contacts/{id}` | Deletes one owned contact by id. |

### Academic formation

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/contacts/{contactId}/academic-formations` | Lists academic formations for an owned contact. |
| `POST` | `/contacts/{contactId}/academic-formations` | Creates an academic formation for an owned contact. |
| `GET` | `/contacts/{contactId}/academic-formations/{formationId}` | Returns one academic formation by id. |
| `PUT` | `/contacts/{contactId}/academic-formations/{formationId}` | Updates one academic formation by id. |
| `DELETE` | `/contacts/{contactId}/academic-formations/{formationId}` | Deletes one academic formation by id. |

### Occupation

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/contacts/{contactId}/occupations` | Lists occupations for an owned contact. |
| `POST` | `/contacts/{contactId}/occupations` | Creates an occupation for an owned contact. |
| `GET` | `/contacts/{contactId}/occupations/{occupationId}` | Returns one occupation by id. |
| `PUT` | `/contacts/{contactId}/occupations/{occupationId}` | Updates one occupation by id. |
| `DELETE` | `/contacts/{contactId}/occupations/{occupationId}` | Deletes one occupation by id. |

### Important date

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/contacts/{contactId}/important-dates` | Lists important dates for an owned contact. |
| `POST` | `/contacts/{contactId}/important-dates` | Creates an important date for an owned contact. |
| `GET` | `/contacts/{contactId}/important-dates/{importantDateId}` | Returns one important date by id. |
| `PUT` | `/contacts/{contactId}/important-dates/{importantDateId}` | Updates one important date by id. |
| `DELETE` | `/contacts/{contactId}/important-dates/{importantDateId}` | Deletes one important date by id. |

Valid important date types are `BIRTHDAY`, `WORK`, `FAMILY`, `ANNIVERSARY`, and `OTHER`.

### Appointment

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/appointments` | Lists appointments owned by the authenticated user. |
| `GET` | `/appointments/upcoming` | Lists upcoming owned appointments ordered by start time. |
| `POST` | `/appointments` | Creates an appointment for the authenticated user. |
| `GET` | `/appointments/{id}` | Returns one owned appointment by id. |
| `PUT` | `/appointments/{id}` | Updates one owned appointment by id. |
| `DELETE` | `/appointments/{id}` | Deletes one owned appointment by id. |

### Special date

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/special-dates` | Lists calculated special dates for the requested or current year. |
| `GET` | `/contacts/{contactId}/special-dates` | Lists special dates associated with an owned contact. |
| `POST` | `/contacts/{contactId}/special-dates` | Associates an owned contact with a special date code. |
| `DELETE` | `/contacts/{contactId}/special-dates/{associationId}` | Removes one special date association from an owned contact. |

Supported special date codes are `NEW_YEAR`, `CARNIVAL`, `GOOD_FRIDAY`, `EASTER`, `MOTHERS_DAY`, `VALENTINES_DAY`, `FRIENDSHIP_DAY`, `FATHERS_DAY`, and `CHRISTMAS`.

### Dashboard

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/dashboard/summary` | Returns owner-scoped totals and upcoming events across contacts, dates, and appointments. |
| `GET` | `/dashboard/important-dates` | Lists all upcoming personal dates by next occurrence, independently of the summary limit. |

### Group

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/groups` | Lists groups owned by the authenticated user. |
| `POST` | `/groups` | Creates a group for the authenticated user. |
| `GET` | `/groups/{id}` | Returns one owned group by id. |
| `PUT` | `/groups/{id}` | Updates one owned group by id. |
| `DELETE` | `/groups/{id}` | Deletes one owned group by id. |

### Group membership

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/groups/{groupId}/contacts` | Lists contacts assigned to an owned group. |
| `POST` | `/groups/{groupId}/contacts/{contactId}` | Assigns an owned contact to an owned group. |
| `DELETE` | `/groups/{groupId}/contacts/{contactId}` | Removes an owned contact from an owned group. |

## License

This project is proprietary software. The source code, documentation, database
schema, user interface, and related assets are protected by the Proprietary SaaS
License in the `LICENSE` file.

The project may not be copied, modified, distributed, sublicensed, sold, or used
commercially without prior written permission from the copyright holder.
