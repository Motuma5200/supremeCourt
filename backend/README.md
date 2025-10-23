Setup and usage

Place the `backend` directory contents into your XAMPP htdocs/courtLibrary folder (or adjust paths in the PHP files).

Files created:
- db.php: simple mysqli helper. Update DB credentials at top.
- bookStore.php: endpoint to accept book uploads and optional thumbnail. Stores files under `public/assets/books/` and `public/assets/thumbnail/` relative to project root.

Database:
Create a `books` table as described in `db.php` comment block before using `bookStore.php`.

Security:
- This example does not sanitize inputs beyond simple filename cleaning and basic mime checks. Add authentication, CSRF protections, and stricter validation for production.

CORS:
If you run the frontend under a different origin, ensure the PHP responses include appropriate CORS headers.
