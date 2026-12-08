# Luma

Luma is my final project for CSE 340. It is a place to find comfort, remember small moments of gratitude, and share words that might help someone else.

The idea came from a classmate who shared a scripture that had helped his mom through a difficult time. That small act of kindness inspired me to create a space where people can share resources that helped them.

[Visit Luma](https://luma-n86h.onrender.com/)

## Features

### Comfort and resources

- Check in by choosing feelings and writing an optional reflection.
- Choose what you need, such as peace, hope, or strength.
- Receive a published scripture, quote, or conference talk.
- Request another matching resource without immediately repeating the current message when another match exists.
- Browse published resources and search titles and messages.
- Filter resources by topic and type.
- Save resources and search or filter your saved collection.
- View authors, sources, and original links when provided.

### Gratitude journal

- Create, edit, and delete private gratitude entries.
- Get writing prompts without replacing your own words.
- Read past entries on a separate journal page.
- View automatically recorded dates and times in Mountain Time.
- Search entries and filter by an inclusive date range.

### Community suggestions

- Suggest a resource for review.
- Receive warnings about matching titles in published resources or your own suggestions.
- Review possible duplicates and submit anyway when appropriate.
- Track suggestion status and review history.
- Update suggestions when changes are requested.
- Delete your own suggestions.
- See an unread updates badge and mark updates as read.

### Review and administration

- Contributors can start reviews, approve, request changes, or reject suggestions.
- Reviewers can correct wording while a suggestion is under review.
- Reviewer corrections are recorded in the suggestion history.
- Review queues can be filtered by status, topic, and resource type.
- Admins can publish approved suggestions.
- Admins can create, edit, publish, and delete resources.
- Admins can manage account roles and view dashboard counts.

### Shared pages

- Public Our Story page explaining why Luma was created.
- Shared navigation, footer, and active page indicators.
- Custom error and page-not-found pages.

## Account roles

- **Member:** uses comfort resources, saved messages, the gratitude journal, and resource suggestions.
- **Contributor:** has member features and can review suggestions.
- **Admin:** has contributor features and can manage resources, publish approved suggestions, and manage user roles.

## Technology

- Node.js and Express
- JavaScript ES modules
- EJS templates
- PostgreSQL and parameterized SQL queries
- bcrypt password hashing
- express-session and connect-pg-simple
- HTML, CSS, and browser JavaScript
- Render deployment

Resources are currently added manually or through community suggestions. Luma does not currently use an external content API.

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

## Database notes

The main tables store users, resources, saved resources, gratitude entries, resource suggestions, and suggestion status history.

Journal entries and saved resources are associated with their owner. Suggestions also keep a history of review decisions and corrections.

Apply database changes to both local and deployed databases. Pushing code does not automatically run the SQL files.

## Verification

Manual checks cover:

- Registration, sign-in, and sign-out.
- Role restrictions and ownership of private records.
- Resource search, filters, saving, and removal.
- Comfort matching and requesting another resource.
- Journal creation, editing, deletion, prompts, search, and dates.
- Duplicate suggestion warnings.
- Suggestion review, corrections, resubmission, and publishing.
- Unread update badges and marking updates as read.
- Empty states and invalid form submissions.

The project does not currently have an automated test suite. A final deployment and requirements review is still planned.

## Author

Created by Chelsea Ochoa Mata for CSE 340.

[GitHub repository](https://github.com/ochoa07/luma)