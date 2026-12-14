# Luma

Luma is my final project for CSE 340. It is a place to find comfort, remember small moments of gratitude, and share words that might help someone else.

The idea came from a classmate who shared a scripture that had helped his mom through a difficult time. That small act of kindness inspired me to create a space where people can share resources that helped them.

[Visit Luma](https://luma-n86h.onrender.com/)

## Features

### Accounts and navigation

- Create an account, sign in, and sign out. The home page welcomes signed-in users by first name.
- See navigation options for your role. Protected pages check permissions on the server.
- Read Luma’s story and use the shared navigation and footer. The app includes custom error and page-not-found pages.

### Comfort check-in and resource library

- Choose how you feel and write an optional reflection.
- Choose a topic such as peace, hope, strength, or direction, and pick a scripture, quote, conference talk, or any type.
- Get a randomly selected published resource that matches your choices. **Find another** skips the current resource when there is another match and explains when there is only one.
- Search resource titles and messages, filter by topic and type, and open original source links when available.
- Save and remove resources in a personal collection. Search or filter saved resources separately.

### Private gratitude journal

- Create, edit, and delete your own gratitude entries.
- Get a writing prompt without replacing your draft. See your two most recent entries on the writing page.
- Open your full journal to search by text or filter by an inclusive date range. Dates are displayed in Mountain Time.

### Suggestions and notifications

- Submit a resource suggestion. Luma checks for similar titles in the public library and your own suggestions and lets you review the possible duplicates before continuing.
- See the current status and open **View history** for feedback and status changes. Edit and resubmit when a reviewer requests changes, or delete your own suggestion.
- See submissions in **Active suggestions** while they are in progress. Published and rejected suggestions move to **Past suggestions**.
- The header bell shows how many of your suggestions have unread updates. Use **Mark all updates as read** to clear the badge. Past suggestions opens automatically when it contains an unread update.

### Contributor review and admin tools

- Filter the review queue by status, topic, and resource type.
- Start a review, correct wording, approve, request changes, or reject a suggestion. Reviewer edits and decisions are recorded in the history.
- Publish approved suggestions to the resource library. Create, edit, publish, and delete resources, and add attribution, sources, and links.
- View user, resource, and suggestion totals on the admin dashboard and manage account roles.

## How a suggestion becomes a resource

1. A **member** submits a suggestion and sees it marked **Submitted**.
2. A **contributor** starts the review and can leave feedback. If changes are requested, the member can edit and resubmit.
3. An **admin** publishes an approved suggestion. It appears in the library, and the original suggestion keeps its history under **Past suggestions**.

## Account roles

- **Member:** uses comfort resources, saved messages, the gratitude journal, and resource suggestions.
- **Contributor:** has member features and can review suggestions.
- **Admin:** has contributor features and can manage resources, publish approved suggestions, and manage user roles.

## Test accounts

These are the demo account emails available on the live Render application.

- Member: `member@luma.example`
- Contributor: `contributor@luma.example`
- Admin: `admin@luma.example`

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
2. Clone the repository:

   ```bash
   git clone https://github.com/ochoa07/luma.git
   cd luma
   npm install
   ```

3. Create a PostgreSQL database for Luma.
4. Run the numbered SQL files in order for a new database. For an existing database, apply only changes that have not already been applied.
5. Create a `.env` file in the project root:

   ```env
   DB_URL=postgresql://USERNAME:PASSWORD@localhost:5432/luma
   SESSION_SECRET=replace-with-a-long-random-secret
   PORT=3000
   ```

6. Start the development server:

   ```bash
   npm run dev
   ```

7. Open `http://localhost:3000`.

Use `npm start` to run without development file watching.

Do not commit `.env` or real credentials.

## Database schema

![Luma PostgreSQL entity relationship diagram](./luma-erd.png)

The diagram shows Luma’s six application tables and its PostgreSQL session table. Users own gratitude entries and resource suggestions. The saved resources table connects users and resources in a many-to-many relationship. Suggestion status history records each change and can reference the user who made it. Sessions are stored separately.

Apply database changes to both local and deployed databases. Pushing code does not automatically run the SQL files.

## Manual verification

1. Register, sign in, and sign out. Try opening an admin page as a member to check role restrictions.
2. Complete a comfort check-in. Search and filter the library, request another matching resource, and save and remove a resource.
3. Create, search, edit, and delete a journal entry. Try filtering by date.
4. Submit a suggestion as a member. Review it as a contributor, then publish it as an admin.
5. Return to the member account. Check the notification badge and history, then mark the updates as read.

## Known limitations

- Admins add source links after publishing a suggestion. The member suggestion form has no source URL field.
- The Manage resources and Manage users pages load their full lists.
- The project is tested manually.

## Author

Created by Chelsea Ochoa Mata for CSE 340.

[GitHub repository](https://github.com/ochoa07/luma)
