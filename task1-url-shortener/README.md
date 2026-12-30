# 🔗 URL Shortener

Turns long URLs into short links that redirect to the original page.
Built for the CodeAlpha Backend Development Internship (Task 1).

![App screenshot](screenshot.png)

## Tech
- Node.js + Express
- MySQL
- HTML, CSS, JavaScript

## Setup

1. Clone and install
```bash
git clone https://github.com/eyosiyasdesta/codealpha_tasks.git
cd codealpha_tasks/task1-url-shortener
npm install
```

2. Create the database
```sql
CREATE DATABASE url_shortener;
USE url_shortener;
CREATE TABLE urls (
  id INT AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(10) NOT NULL UNIQUE,
  long_url TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

3. Create a `.env` file
```
DB_HOST=localhost
DB_PORT=3306
DB_USER=your_user
DB_PASSWORD=your_password
DB_NAME=url_shortener
PORT=3000
```

4. Run
```bash
node server.js
```
Open http://localhost:3000

## API

| Method | Route | Does | Responses |
|---|---|---|---|
| POST | `/shorten` | Body `{ "url": "https://..." }`, returns `{ "shortUrl": "..." }` | 201, 400, 500 |
| GET | `/:code` | Redirects to the long URL | 302, 404, 500 |
| GET | `/health` | Server check | 200 |
