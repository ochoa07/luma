# Luma

Luma is my final project for CSE 340. It is a place to find comfort, remember small moments of gratitude, and share words that might help someone else.

The idea came from a classmate who shared a scripture that had helped his mom through a difficult time. That small act of kindness inspired me to create a space where people can share resources that helped them.

[Visit Luma](https://luma-n86h.onrender.com/)

## Features

### Accounts and navigation

- Create an account, sign in, and sign out. The home page welcomes signed-in users by first name.
- See navigation options for your role. Protected pages check permissions on the server.
- Read Luma’s story and use the shared navigation and footer.
- See custom error and page-not-found pages.

### Comfort check-in and resource library

- Choose how you feel and write an optional reflection.
- Choose a topic such as peace, hope, strength, feeling loved, direction, or something encouraging.
- Explore reflections inspired by scriptures, quotes, and conference talks. The resource type identifies the kind of original source.
- Get a randomly selected published resource that matches your choices. **Find another** skips the current resource when another match exists and explains when there is only one.
- Search resource titles and messages, filter by topic and type, and open original source links when available.
- Save and remove resources in a personal collection. Search or filter saved resources separately.

### Private gratitude journal

- Create, edit, and delete your own gratitude entries.
- Get a writing prompt without replacing your draft.
- See your two most recent entries on the writing page.
- Open your full journal to search by text or filter by an inclusive date range.
- See entry dates displayed in Mountain Time.

### Suggestions and notifications

- Submit a resource suggestion. Luma checks for matching titles in the public library and your own suggestions and lets you review possible duplicates before continuing.
- See the current status and open **View history** for feedback and status changes.
- Edit and resubmit a suggestion when a reviewer requests changes, or delete your own suggestion.
- See submissions in **Active suggestions** while they are in progress. Published and rejected suggestions move to **Past suggestions**.
- See how many suggestions have unread updates through the header bell.
- Use **Mark all updates as read** to clear the notification badge. **Past suggestions** opens automatically when it contains an unread update.

### Contributor review and admin tools

- Filter the review queue by status, topic, and resource type.
- Start a review, correct wording, approve, request changes, or reject a suggestion.
- Keep reviewer edits, feedback, and decisions in the suggestion history.
- Publish approved suggestions to the resource library.
- Create, edit, publish, and delete resources, including attribution, sources, and links.
- View user, resource, and pending suggestion totals on the admin dashboard.
- Manage account roles, with protection against removing the last admin.

## How a suggestion becomes a resource

1. A **member** submits a suggestion and sees it marked **Submitted**.
2. A **contributor** starts the review, moving it to **Under review**.
3. The contributor can approve it, reject it, or request changes with feedback.
4. If changes are requested, the member can edit and resubmit the suggestion.
5. An **admin** publishes an approved suggestion. It appears in the resource library, and the original suggestion keeps its history under **Past suggestions**.

## Account roles

- **Member:** Uses comfort resources, saves messages, manages personal gratitude entries, submits suggestions, and views suggestion status and feedback.
- **Contributor:** Has member features and can review suggestions, correct wording, and record decisions with feedback.
- **Admin:** Has contributor features and can manage resources, publish approved suggestions, view operational totals, and manage user roles.

Permissions are checked on the server. Members can access only their own private journal entries and saved collections.

## Test accounts

These demo accounts are available on the live Render application:

- **Member:** `member@luma.example`
- **Contributor:** `contributor@luma.example`
- **Admin:** `admin@luma.example`

Passwords are omitted from this README as required by the assignment.

## Technology

- Node.js and Express
- JavaScript ES modules
- EJS templates
- PostgreSQL and parameterized SQL queries
- bcrypt password hashing
- express-session and connect-pg-simple
- HTML, CSS, and browser JavaScript
- Render deployment

## Project structure

- `src/routes/` defines URLs and applies route protection.
- `src/controllers/` handles requests, validates input, and chooses responses.
- `src/models/` reads and updates database records.
- `src/views/` contains EJS pages and shared partials.
- `src/middleware/` handles authentication, authorization, current user information, and errors.
- `src/public/` contains styles and browser JavaScript.
- Root SQL files define the database schema and later changes.

## Run locally

1. Install Node.js and PostgreSQL.
2. Clone the repository and install dependencies:

   ```bash
   git clone https://github.com/ochoa07/luma.git
   cd luma
   npm install
   ```

3. Create a PostgreSQL database for Luma.
4. Run the numbered SQL files in ascending order for a new database. For an existing database, apply only changes that have not already been applied.
5. Create a `.env` file in the project root:

   ```env
   DB_URL=postgresql://USERNAME:PASSWORD@localhost:5432/luma
   SESSION_SECRET=replace-with-a-long-random-secret
   PORT=3000
   ```

6. Replace the example values with your local database connection and a long, random session secret.
7. Start the development server:

   ```bash
   npm run dev
   ```

8. Open `http://localhost:3000`.

Use `npm start` to run without development file watching.

Do not commit `.env` or real credentials.

## Database schema

![Luma PostgreSQL entity relationship diagram](./luma-erd.png)

The diagram shows Luma’s six application tables and its PostgreSQL session table:

- `users` stores account information, password hashes, and roles.
- `resources` stores comfort messages, publication status, and source information.
- `gratitude_entries` connects private journal entries to their owners.
- `saved_resources` connects users and resources in a many-to-many relationship.
- `resource_suggestions` connects submissions to their members and tracks their current status.
- `suggestion_status_history` records status changes and feedback, including the user who made the change.
- `session` stores application sessions separately.

Foreign keys maintain these relationships. Dependent records use `ON DELETE CASCADE` where appropriate. History records use `ON DELETE SET NULL` for the user who made a change so the history can remain when that account is removed.

Apply database changes to both local and deployed databases. Pushing code does not automatically run the SQL files.

## Security and validation

- Passwords are hashed with bcrypt.
- Authentication uses server-side sessions stored in PostgreSQL.
- Sessions are regenerated after successful sign-in.
- Production session cookies use `httpOnly`, `sameSite=lax`, and `secure` settings.
- Protected routes check authentication and role permissions.
- Queries use parameters for user-provided values.
- Forms validate required fields, lengths, allowed choices, and relevant formats on the server.
- EJS escapes user-provided text when displaying it.
- Journal updates and deletions check ownership.
- A global error handler displays general messages without exposing internal error details.

## Deployment

Luma is deployed on Render with a connected PostgreSQL database.

The web service uses:

- **Start command:** `npm start`
- **`NODE_ENV`:** `production`
- **`DB_URL`:** The production PostgreSQL connection string
- **`SESSION_SECRET`:** A long, random session secret

Environment values are configured in Render and are not stored in the repository.

[Live application](https://luma-n86h.onrender.com/)

## Manual verification

1. Register, sign in, and sign out.
2. Try opening admin and review pages as a member to check role restrictions.
3. Complete a comfort check-in and request another matching resource.
4. Search and filter the resource library.
5. Save a resource, refresh the page, and remove it from the saved collection.
6. Create, search, edit, and delete journal entries. Try filtering by date.
7. Sign in as another member and confirm that private entries remain separate.
8. Submit a suggestion as a member.
9. Request changes as a contributor, then edit and resubmit as the member.
10. Approve the suggestion as a contributor and publish it as an admin.
11. Return to the member account and check the status, feedback, history, and notification badge.
12. Create, edit, publish, and delete a test resource as an admin.
13. Try empty required fields, an invalid signup email, and an incorrect sign-in password.

## Known limitations

- Admins add source links after publishing a suggestion. The member suggestion form has no source URL field.
- The Manage resources and Manage users pages load their full lists without pagination.
- Verification is manual; there is no automated test suite.
- The README diagram is a screenshot of the pgAdmin ERD because the image export omitted relationship lines.

## Author

Created by Chelsea Ochoa Mata for CSE 340.

[GitHub repository](https://github.com/ochoa07/luma)