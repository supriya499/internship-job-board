# Internship Job Board

A simple internship job board built as an insiderOne work sample. The job listings and company names are fictional.

## 1. What I Built

I extended the starter job board by implementing a complete saved-jobs feature.

Users can:
- View available internship opportunities.
- Search jobs by title, company, or location.
- Save interesting internship opportunities.
- View their saved jobs.
- Remove saved jobs.
- Refresh the page without losing saved jobs.

The application prevents duplicate saved jobs and returns clear errors for unknown job IDs.

## 2. Technologies Used

- HTML
- CSS
- JavaScript
- Node.js (version 20 or newer)
- JSON file storage
- Node.js built-in test runner

No external packages or database are required.

## 3. Project Structure

```text
job-board-starter/
├── data/
│   └── saved.json
├── lib/
│   └── jobs.js
├── public/
│   ├── index.html
│   └── app.js
├── test/
│   └── jobs.test.js
├── jobs.json
├── package.json
├── README.md
└── server.js
```

## 4. How to Run

Requirements: Node.js 20 or newer.

Start the application:

```bash
npm start
```

Open the browser:

```text
http://localhost:3000
```

Run automated tests:

```bash
npm test
```

## 5. API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/jobs` | Get all jobs |
| GET | `/api/jobs?q=developer` | Search jobs |
| POST | `/api/saved` | Save a job |
| GET | `/api/saved` | Get saved jobs |
| DELETE | `/api/saved/:jobId` | Remove a saved job |

Example POST request:

```json
{
  "jobId": "j1"
}
```

## 6. Data Storage

Saved job IDs are stored in `data/saved.json`.

JSON file storage was chosen because the application is small and does not require a database. It also allows saved jobs to persist after refreshing or restarting the application.

## 7. Testing

The project uses Node.js's built-in test runner.

Run:

```bash
npm test
```

Verified test results:
- 4 tests passed.
- 0 tests failed.

Tests cover job loading, searching, finding jobs, saving jobs, duplicate prevention, unknown job handling, and removal.

## 8. Future Improvements

- Add job category filters.
- Add application links.
- Add user authentication.
- Add pagination.
- Improve job recommendations.

## 9. AI Assistance Disclosure

ChatGPT was used to assist with drafting and explaining backend API logic, frontend functionality, automated tests, and documentation. I integrated the code, ran the application, tested the features, and verified the automated test results. I reviewed the implementation and can explain how its main features work.