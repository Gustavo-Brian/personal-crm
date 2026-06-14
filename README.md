# Personal CRM

Personal CRM is a full-stack web application for managing personal and professional relationships. The backend provides authenticated user accounts, JWT-based authorization, user-scoped contact records, contact details, appointments, special date associations, database migrations, validation, and automated tests. The frontend workspace provides the React and TypeScript client for authenticated CRM workflows.

The repository is structured as a full-stack product. The stack below lists technologies already present in the codebase.

## Features

- User registration and login
- JWT bearer authentication for protected routes
- Authenticated profile and credential updates
- User-owned contact CRUD operations
- Contact details with phone numbers, email addresses, address data, birthday, organization, job title, and notes
- Contact context with relationship, gender, sexuality, and social profile fields
- Occupation history records linked to contacts
- Academic formation records linked to contacts
- Important dates linked to contacts
- Automatic synchronization between contact birthdays and important dates
- Appointments with optional contact links and upcoming appointment queries
- Calculated special dates with contact-specific associations
- Dashboard summary with owner-scoped totals and upcoming relationship events
- React frontend with Vite, TypeScript, and Tailwind CSS
- Frontend routing, responsive application layout, navigation, and shared page components
- Centralized frontend API client, environment configuration, token storage, and authentication state
- Frontend login page, protected client routes, and authenticated redirect handling
- Frontend contact list, detail, creation, and editing workflows
- Contact profile views with communication data, social profiles, occupations, academic formations, groups, and relationship dates
- Frontend group management with list, search, sorting, creation, editing, deletion, and grouped contact preview
- Frontend appointment management with list, search, period filters, creation, editing, deletion, and contact linking
- Frontend special date management with period filters, search, contact associations, and association removal
- Frontend contact import workflow with file parsing, manual entry, preview editing, selection, and bulk saving
- User-owned contact groups for organizing relationship segments
- Contact group memberships for assigning owned contacts to owned groups
- Email normalization and duplicate email protection
- BCrypt password hashing
- Flyway-managed relational schema
- Structured JSON responses for validation, authentication, conflict, and not found errors
- Automated backend tests with an in-memory H2 database

## Tech Stack

| Area | Technology |
| --- | --- |
| Product | Full-stack web application |
| Backend language | Java 21 |
| Backend framework | Spring Boot |
| Backend API | Spring Web |
| Backend persistence | Spring Data JPA |
| Backend security | Spring Security, OAuth2 JOSE |
| Backend validation | Bean Validation |
| Backend migrations | Flyway |
| Database | MySQL |
| Backend tests | JUnit, Spring Boot Test, H2 |
| Build tool | Maven |
| Frontend language | TypeScript |
| Frontend library | React |
| Frontend routing | React Router |
| Frontend build tool | Vite |
| Frontend styling | Tailwind CSS |
| Frontend icons | Lucide React |
| Frontend tests | Vitest |

## Architecture

The application is organized as a full-stack product with a Spring Boot backend and a frontend workspace. The implemented backend follows a layered structure that keeps HTTP handling, business rules, persistence, security, and shared error handling separated.

- Controllers expose the REST API and validate request bodies.
- Services own application rules, normalization, ownership checks, and persistence orchestration.
- Repositories provide database access through Spring Data JPA.
- Domain entities model users, contacts, contact details, academic formations, important dates, appointments, special date associations, and groups.
- Flyway migrations keep schema changes explicit and repeatable.
- Security configuration protects private routes with JWT bearer tokens.
- Dashboard queries aggregate owner-scoped CRM records into a compact summary for client applications.
- Frontend routing defines authenticated dashboard, contact, group, and account views inside a shared responsive layout.
- The frontend API layer reads its base URL from Vite environment variables and attaches stored bearer tokens to outgoing API requests.
- The contacts interface composes owned contact records with related groups, occupations, academic formations, important dates, and special-date associations.
- The groups interface manages owner-scoped group records and reads contact memberships to show group size and grouped contacts.
- The appointments interface manages owner-scoped scheduled interactions and can link each appointment to an owned contact.
- The special dates interface combines calculated calendar dates with contact-specific associations so the user can plan relationship reminders from the frontend.
- The import interface parses contact data from supported exports, lets the user review extracted records, and saves selected contacts through the same authenticated contact API.
- Protected frontend routes redirect unauthenticated users to the login page and preserve the intended destination after successful authentication.
- Shared exception handling returns consistent JSON errors across the API.

## Persistence

The schema includes `users` for account identity and `contacts` for user-owned relationship records. Contact data is scoped by owner so each authenticated user can only access their own CRM records.

Contacts support optional phone numbers, email addresses, address fields, notes, birthday, organization, job title, relationship context, gender, sexuality, and social profile fields. Phone numbers and email addresses are stored as ordered contact details, while address, notes, relationship, and social context fields are stored with the contact record.

Academic formations are linked to contacts and protected through the same ownership rules as contact records. This keeps education history available as structured CRM data without allowing one user to access another user's contact details.

Occupation records are linked to contacts and protected through the same owner-scoped access rules. They store title, organization, area, start date, end date, current-role status, and description so a contact can have more than one professional role over time.

Important dates are linked to contacts and can store relationship-specific dates such as birthdays, anniversaries, work events, family dates, or other reminders. Each record keeps a title, date, category, and optional description under the same owner-scoped access rules as contacts.

Contact birthdays are synchronized with important dates so birthday changes remain available both as contact profile data and as date-based CRM reminders. Updating or removing a contact birthday updates the related `BIRTHDAY` important date, and changes to `BIRTHDAY` important dates are reflected back on the contact.

Appointments are owned by users and can optionally link to a contact. They store start time, optional end time, location, and description, with upcoming queries ordered by start time.

Special dates are calculated for a requested year and can be associated with owned contacts. This supports relationship reminders for recurring dates such as holidays, observances, and personal relationship moments without duplicating calculated calendar data for every user.

Contact groups are owned directly by users and can be used to organize relationship segments such as mentors, clients, hiring contacts, friends, or professional communities. The group resource manages reusable metadata such as name, description, and display color.

Group memberships connect user-owned groups to user-owned contacts through a join table with a uniqueness rule that prevents duplicate assignments.

## API Reference

Base URL:

```text
http://localhost:8080/api
```

Protected endpoints require an `Authorization` header:

```http
Authorization: Bearer jwt-token
```

Authentication endpoints:

| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/auth/register` | Creates a user account. |
| `POST` | `/auth/login` | Authenticates a user and returns a bearer token. |
| `PUT` | `/auth/credentials` | Updates the authenticated user's name, email, and optional password. |

Contact endpoints:

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/contacts` | Lists contacts owned by the authenticated user. |
| `POST` | `/contacts` | Creates a contact for the authenticated user. |
| `GET` | `/contacts/{id}` | Returns one owned contact by id. |
| `PUT` | `/contacts/{id}` | Updates one owned contact by id. |
| `DELETE` | `/contacts/{id}` | Deletes one owned contact by id. |

Academic formation endpoints:

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/contacts/{contactId}/academic-formations` | Lists academic formations for an owned contact. |
| `POST` | `/contacts/{contactId}/academic-formations` | Creates an academic formation for an owned contact. |
| `GET` | `/contacts/{contactId}/academic-formations/{formationId}` | Returns one academic formation by id. |
| `PUT` | `/contacts/{contactId}/academic-formations/{formationId}` | Updates one academic formation by id. |
| `DELETE` | `/contacts/{contactId}/academic-formations/{formationId}` | Deletes one academic formation by id. |

Occupation endpoints:

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/contacts/{contactId}/occupations` | Lists occupations for an owned contact. |
| `POST` | `/contacts/{contactId}/occupations` | Creates an occupation for an owned contact. |
| `GET` | `/contacts/{contactId}/occupations/{occupationId}` | Returns one occupation by id. |
| `PUT` | `/contacts/{contactId}/occupations/{occupationId}` | Updates one occupation by id. |
| `DELETE` | `/contacts/{contactId}/occupations/{occupationId}` | Deletes one occupation by id. |

Important date endpoints:

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/contacts/{contactId}/important-dates` | Lists important dates for an owned contact. |
| `POST` | `/contacts/{contactId}/important-dates` | Creates an important date for an owned contact. |
| `GET` | `/contacts/{contactId}/important-dates/{importantDateId}` | Returns one important date by id. |
| `PUT` | `/contacts/{contactId}/important-dates/{importantDateId}` | Updates one important date by id. |
| `DELETE` | `/contacts/{contactId}/important-dates/{importantDateId}` | Deletes one important date by id. |

Valid important date types are `BIRTHDAY`, `WORK`, `FAMILY`, `ANNIVERSARY`, and `OTHER`.

Appointment endpoints:

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/appointments` | Lists appointments owned by the authenticated user. |
| `GET` | `/appointments/upcoming` | Lists upcoming owned appointments ordered by start time. |
| `POST` | `/appointments` | Creates an appointment for the authenticated user. |
| `GET` | `/appointments/{id}` | Returns one owned appointment by id. |
| `PUT` | `/appointments/{id}` | Updates one owned appointment by id. |
| `DELETE` | `/appointments/{id}` | Deletes one owned appointment by id. |

Special date endpoints:

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/special-dates` | Lists calculated special dates for the requested or current year. |
| `GET` | `/contacts/{contactId}/special-dates` | Lists special dates associated with an owned contact. |
| `POST` | `/contacts/{contactId}/special-dates` | Associates an owned contact with a special date code. |
| `DELETE` | `/contacts/{contactId}/special-dates/{associationId}` | Removes one special date association from an owned contact. |

Supported special date codes are `NEW_YEAR`, `CARNIVAL`, `GOOD_FRIDAY`, `EASTER`, `MOTHERS_DAY`, `VALENTINES_DAY`, `FRIENDSHIP_DAY`, `FATHERS_DAY`, and `CHRISTMAS`.

Dashboard endpoints:

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/dashboard/summary` | Returns owner-scoped totals and upcoming events across contacts, dates, and appointments. |

Group endpoints:

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/groups` | Lists groups owned by the authenticated user. |
| `POST` | `/groups` | Creates a group for the authenticated user. |
| `GET` | `/groups/{id}` | Returns one owned group by id. |
| `PUT` | `/groups/{id}` | Updates one owned group by id. |
| `DELETE` | `/groups/{id}` | Deletes one owned group by id. |

Group membership endpoints:

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/groups/{groupId}/contacts` | Lists contacts assigned to an owned group. |
| `POST` | `/groups/{groupId}/contacts/{contactId}` | Assigns an owned contact to an owned group. |
| `DELETE` | `/groups/{groupId}/contacts/{contactId}` | Removes an owned contact from an owned group. |

## API Examples

### Register

Request:

```json
{
  "name": "Ada Lovelace",
  "email": "ada@example.com",
  "password": "password123"
}
```

Response:

```json
{
  "id": 1,
  "name": "Ada Lovelace",
  "email": "ada@example.com"
}
```

### Login

Request:

```json
{
  "email": "ada@example.com",
  "password": "password123"
}
```

Response:

```json
{
  "id": 1,
  "name": "Ada Lovelace",
  "email": "ada@example.com",
  "token": "jwt-token",
  "tokenType": "Bearer"
}
```

### Update Credentials

Request:

```json
{
  "name": "Ada Lovelace",
  "email": "ada.lovelace@example.com",
  "currentPassword": "password123",
  "newPassword": "new-password123"
}
```

Response:

```json
{
  "id": 1,
  "name": "Ada Lovelace",
  "email": "ada.lovelace@example.com",
  "token": "jwt-token",
  "tokenType": "Bearer"
}
```

### Create Contact

Request:

```json
{
  "name": "Grace Hopper",
  "organization": "US Navy",
  "jobTitle": "Computer Scientist",
  "birthday": "1906-12-09",
  "gender": "Female",
  "sexuality": "Prefer not to say",
  "relationship": "Professional mentor",
  "phoneNumbers": [
    {
      "label": "work",
      "number": "+1-555-0100"
    }
  ],
  "emailAddresses": [
    {
      "label": "primary",
      "email": "grace.hopper@example.com"
    }
  ],
  "address": {
    "street": "1 Navy Way",
    "city": "Arlington",
    "state": "VA",
    "postalCode": "22201",
    "country": "USA"
  },
  "notes": "COBOL pioneer and compiler leader.",
  "linkedin": "https://www.linkedin.com/in/grace-hopper",
  "telegram": "@gracehopper"
}
```

Response:

```json
{
  "id": 10,
  "name": "Grace Hopper",
  "organization": "US Navy",
  "jobTitle": "Computer Scientist",
  "birthday": "1906-12-09",
  "gender": "Female",
  "sexuality": "Prefer not to say",
  "relationship": "Professional mentor",
  "phoneNumbers": [
    {
      "label": "work",
      "number": "+1-555-0100"
    }
  ],
  "emailAddresses": [
    {
      "label": "primary",
      "email": "grace.hopper@example.com"
    }
  ],
  "address": {
    "street": "1 Navy Way",
    "city": "Arlington",
    "state": "VA",
    "postalCode": "22201",
    "country": "USA"
  },
  "notes": "COBOL pioneer and compiler leader.",
  "linkedin": "https://www.linkedin.com/in/grace-hopper",
  "telegram": "@gracehopper",
  "createdAt": "2026-05-21T12:00:00",
  "updatedAt": "2026-05-21T12:00:00"
}
```

### List Contacts

Response:

```json
[
  {
    "id": 10,
    "name": "Grace Hopper",
    "organization": "US Navy",
    "jobTitle": "Computer Scientist",
    "birthday": "1906-12-09",
    "gender": "Female",
    "sexuality": "Prefer not to say",
    "relationship": "Professional mentor",
    "phoneNumbers": [
      {
        "label": "work",
        "number": "+1-555-0100"
      }
    ],
    "emailAddresses": [
      {
        "label": "primary",
        "email": "grace.hopper@example.com"
      }
    ],
    "address": {
      "street": "1 Navy Way",
      "city": "Arlington",
      "state": "VA",
      "postalCode": "22201",
      "country": "USA"
    },
    "notes": "COBOL pioneer and compiler leader.",
    "linkedin": "https://www.linkedin.com/in/grace-hopper",
    "telegram": "@gracehopper",
    "createdAt": "2026-05-21T12:00:00",
    "updatedAt": "2026-05-21T12:00:00"
  }
]
```

### Create Academic Formation

Request:

```json
{
  "institution": "Massachusetts Institute of Technology",
  "degree": "BSc",
  "fieldOfStudy": "Computer Science",
  "startDate": "2010-02-01",
  "endDate": "2014-12-15",
  "description": "Undergraduate studies."
}
```

Response:

```json
{
  "id": 30,
  "contactId": 10,
  "institution": "Massachusetts Institute of Technology",
  "degree": "BSc",
  "fieldOfStudy": "Computer Science",
  "startDate": "2010-02-01",
  "endDate": "2014-12-15",
  "description": "Undergraduate studies.",
  "createdAt": "2026-05-21T12:00:00",
  "updatedAt": "2026-05-21T12:00:00"
}
```

### List Academic Formations

Response:

```json
[
  {
    "id": 30,
    "contactId": 10,
    "institution": "Massachusetts Institute of Technology",
    "degree": "BSc",
    "fieldOfStudy": "Computer Science",
    "startDate": "2010-02-01",
    "endDate": "2014-12-15",
    "description": "Undergraduate studies.",
    "createdAt": "2026-05-21T12:00:00",
    "updatedAt": "2026-05-21T12:00:00"
  }
]
```

### Create Occupation

Request:

```json
{
  "title": "Computer Scientist",
  "organization": "US Navy",
  "area": "Computing",
  "startDate": "1944-01-01",
  "endDate": null,
  "currentRole": true,
  "description": "Compiler and programming language work."
}
```

Response:

```json
{
  "id": 32,
  "contactId": 10,
  "title": "Computer Scientist",
  "organization": "US Navy",
  "area": "Computing",
  "startDate": "1944-01-01",
  "endDate": null,
  "currentRole": true,
  "description": "Compiler and programming language work.",
  "createdAt": "2026-05-21T12:00:00",
  "updatedAt": "2026-05-21T12:00:00"
}
```

### List Occupations

Response:

```json
[
  {
    "id": 32,
    "contactId": 10,
    "title": "Computer Scientist",
    "organization": "US Navy",
    "area": "Computing",
    "startDate": "1944-01-01",
    "endDate": null,
    "currentRole": true,
    "description": "Compiler and programming language work.",
    "createdAt": "2026-05-21T12:00:00",
    "updatedAt": "2026-05-21T12:00:00"
  }
]
```

### Create Important Date

Request:

```json
{
  "title": "Birthday dinner",
  "date": "2026-06-15",
  "type": "BIRTHDAY",
  "description": "Dinner reservation."
}
```

Response:

```json
{
  "id": 35,
  "contactId": 10,
  "title": "Birthday dinner",
  "date": "2026-06-15",
  "type": "BIRTHDAY",
  "description": "Dinner reservation.",
  "createdAt": "2026-05-21T12:00:00",
  "updatedAt": "2026-05-21T12:00:00"
}
```

### List Important Dates

Response:

```json
[
  {
    "id": 35,
    "contactId": 10,
    "title": "Birthday dinner",
    "date": "2026-06-15",
    "type": "BIRTHDAY",
    "description": "Dinner reservation.",
    "createdAt": "2026-05-21T12:00:00",
    "updatedAt": "2026-05-21T12:00:00"
  }
]
```

### Create Appointment

Request:

```json
{
  "title": "Coffee chat",
  "startsAt": "2030-02-10T09:30:00",
  "endsAt": "2030-02-10T10:30:00",
  "location": "Downtown Cafe",
  "description": "Monthly relationship check-in.",
  "contactId": 10
}
```

Response:

```json
{
  "id": 50,
  "contactId": 10,
  "title": "Coffee chat",
  "startsAt": "2030-02-10T09:30:00",
  "endsAt": "2030-02-10T10:30:00",
  "location": "Downtown Cafe",
  "description": "Monthly relationship check-in.",
  "createdAt": "2026-05-21T12:00:00",
  "updatedAt": "2026-05-21T12:00:00"
}
```

### List Upcoming Appointments

Response:

```json
[
  {
    "id": 50,
    "contactId": 10,
    "title": "Coffee chat",
    "startsAt": "2030-02-10T09:30:00",
    "endsAt": "2030-02-10T10:30:00",
    "location": "Downtown Cafe",
    "description": "Monthly relationship check-in.",
    "createdAt": "2026-05-21T12:00:00",
    "updatedAt": "2026-05-21T12:00:00"
  }
]
```

### List Special Dates

Request:

```text
GET /special-dates?year=2030
```

Response:

```json
[
  {
    "code": "NEW_YEAR",
    "title": "New Year's Day",
    "date": "2030-01-01",
    "category": "HOLIDAY"
  },
  {
    "code": "MOTHERS_DAY",
    "title": "Mother's Day",
    "date": "2030-05-12",
    "category": "RELATIONSHIP"
  }
]
```

### Add Contact Special Date

Request:

```json
{
  "code": "MOTHERS_DAY"
}
```

Response:

```json
{
  "id": 55,
  "contactId": 10,
  "code": "MOTHERS_DAY",
  "title": "Mother's Day",
  "date": "2030-05-12",
  "category": "RELATIONSHIP",
  "createdAt": "2026-05-21T12:00:00"
}
```

### List Contact Special Dates

Response:

```json
[
  {
    "id": 55,
    "contactId": 10,
    "code": "MOTHERS_DAY",
    "title": "Mother's Day",
    "date": "2030-05-12",
    "category": "RELATIONSHIP",
    "createdAt": "2026-05-21T12:00:00"
  }
]
```

### Dashboard Summary

Request:

```text
GET /dashboard/summary?limit=3
```

Response:

```json
{
  "totals": {
    "contacts": 12,
    "groups": 4,
    "appointments": 8,
    "importantDates": 6,
    "specialDateAssociations": 5
  },
  "upcomingEvents": [
    {
      "type": "SPECIAL_DATE",
      "sourceId": 55,
      "title": "Christmas",
      "eventDate": "2026-12-25",
      "contactId": 10,
      "contactName": "Grace Hopper"
    },
    {
      "type": "APPOINTMENT",
      "sourceId": 50,
      "title": "Coffee chat",
      "eventDate": "2030-02-10",
      "eventDateTime": "2030-02-10T09:30:00",
      "contactId": 10,
      "contactName": "Grace Hopper"
    }
  ]
}
```

### Create Group

Request:

```json
{
  "name": "Mentors",
  "description": "People who help with career decisions.",
  "colorHex": "#0EA5E9"
}
```

Response:

```json
{
  "id": 40,
  "name": "Mentors",
  "description": "People who help with career decisions.",
  "colorHex": "#0EA5E9",
  "createdAt": "2026-05-21T12:00:00",
  "updatedAt": "2026-05-21T12:00:00"
}
```

### List Groups

Response:

```json
[
  {
    "id": 40,
    "name": "Mentors",
    "description": "People who help with career decisions.",
    "colorHex": "#0EA5E9",
    "createdAt": "2026-05-21T12:00:00",
    "updatedAt": "2026-05-21T12:00:00"
  }
]
```

### Add Contact To Group

Request:

```text
POST /groups/40/contacts/10
```

Response:

```json
{
  "id": 10,
  "name": "Grace Hopper",
  "organization": "US Navy",
  "jobTitle": "Computer Scientist",
  "birthday": "1906-12-09",
  "phoneNumbers": [
    {
      "label": "work",
      "number": "+1-555-0100"
    }
  ],
  "emailAddresses": [
    {
      "label": "primary",
      "email": "grace.hopper@example.com"
    }
  ],
  "address": {
    "street": "1 Navy Way",
    "city": "Arlington",
    "state": "VA",
    "postalCode": "22201",
    "country": "USA"
  },
  "notes": "COBOL pioneer and compiler leader.",
  "createdAt": "2026-05-21T12:00:00",
  "updatedAt": "2026-05-21T12:00:00"
}
```

### List Group Contacts

Response:

```json
[
  {
    "id": 10,
    "name": "Grace Hopper",
    "organization": "US Navy",
    "jobTitle": "Computer Scientist",
    "birthday": "1906-12-09",
    "phoneNumbers": [
      {
        "label": "work",
        "number": "+1-555-0100"
      }
    ],
    "emailAddresses": [
      {
        "label": "primary",
        "email": "grace.hopper@example.com"
      }
    ],
    "address": {
      "street": "1 Navy Way",
      "city": "Arlington",
      "state": "VA",
      "postalCode": "22201",
      "country": "USA"
    },
    "notes": "COBOL pioneer and compiler leader.",
    "createdAt": "2026-05-21T12:00:00",
    "updatedAt": "2026-05-21T12:00:00"
  }
]
```

### Error Response

Validation, duplicate email, invalid login, invalid current password, missing contact, missing academic formation, missing occupation, missing important date, missing appointment, missing special date association, unsupported special date year, and missing group errors are returned in a consistent JSON format.

```json
{
  "message": "Validation failed",
  "errors": {
    "email": "must be a well-formed email address"
  }
}
```

Invalid login credentials return a generic authentication error without exposing whether the email exists.

## Local Setup

Requirements:

- Java 21
- Maven
- Node.js 20.19 or newer
- npm
- MySQL 8

### Database Setup

Create the local database user before starting the backend:

```sql
CREATE DATABASE IF NOT EXISTS personal_crm;
CREATE USER IF NOT EXISTS 'personal_crm'@'localhost' IDENTIFIED BY 'personal_crm';
GRANT ALL PRIVILEGES ON personal_crm.* TO 'personal_crm'@'localhost';
FLUSH PRIVILEGES;
```

### Backend Environment

The backend reads database and JWT settings from environment variables. Set them in the same terminal session used to start Spring Boot.

PowerShell:

```powershell
$env:DB_URL="jdbc:mysql://localhost:3306/personal_crm?createDatabaseIfNotExist=true&useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC"
$env:DB_USERNAME="personal_crm"
$env:DB_PASSWORD="personal_crm"
$env:JWT_SECRET="replace-with-a-long-random-secret"
$env:JWT_ISSUER="personal-crm"
$env:JWT_EXPIRATION_SECONDS="3600"
```

Bash:

```bash
export DB_URL="jdbc:mysql://localhost:3306/personal_crm?createDatabaseIfNotExist=true&useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC"
export DB_USERNAME="personal_crm"
export DB_PASSWORD="personal_crm"
export JWT_SECRET="replace-with-a-long-random-secret"
export JWT_ISSUER="personal-crm"
export JWT_EXPIRATION_SECONDS="3600"
```

Use a private, high-entropy value for `JWT_SECRET` outside local development.

Run the backend tests:

```bash
cd backend
mvn test
```

Start the backend API:

```bash
cd backend
mvn spring-boot:run
```

Default API URL:

```text
http://localhost:8080/api
```

### Frontend Workspace

The frontend workspace is implemented with React, TypeScript, Vite, and Tailwind CSS. No frontend runtime is required to run the backend API.

Create the frontend environment file, install dependencies, and start the client from that workspace.

PowerShell:

```powershell
cd frontend
Copy-Item .env.example .env
npm install
npm run dev
```

Bash:

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Frontend environment files should stay out of Git. The committed `.env.example` uses the Vite proxy so browser requests stay on the frontend origin during local development:

```env
VITE_API_BASE_URL=/api
```

Run frontend checks:

```bash
cd frontend
npm test
npm run build
```

## Configuration

Backend environment variables:

| Variable | Default |
| --- | --- |
| `DB_URL` | `jdbc:mysql://localhost:3306/personal_crm?createDatabaseIfNotExist=true&useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC` |
| `DB_USERNAME` | `personal_crm` |
| `DB_PASSWORD` | `personal_crm` |
| `JWT_SECRET` | `personal-crm-local-jwt-secret-key-change-me` |
| `JWT_ISSUER` | `personal-crm` |
| `JWT_EXPIRATION_SECONDS` | `3600` |

Frontend environment variables:

| Variable | Default |
| --- | --- |
| `VITE_API_BASE_URL` | `/api` |

## Testing

The backend test suite covers authentication, credential updates, JWT token handling, protected route authorization, contact persistence, contact API behavior, birthday synchronization, academic formation behavior, occupation behavior, important date behavior, appointment behavior, special date behavior, dashboard summaries, group behavior, group membership behavior, ownership isolation, request validation, repository persistence, password hashing, duplicate email protection, and Flyway migration startup with H2.

The frontend test suite covers API adapter mapping, special date calculations, group payload normalization, appointment payload normalization, and contact import parsing for supported export formats.

```bash
cd backend
mvn test
```

```bash
cd frontend
npm test
```

## License

This project is proprietary software. The source code, documentation, database
schema, user interface, and related assets are protected by the Proprietary SaaS
License in the `LICENSE` file.

The project may not be copied, modified, distributed, sublicensed, sold, or used
commercially without prior written permission from the copyright holder.
