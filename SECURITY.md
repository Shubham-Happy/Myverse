# Security Implementation for DocsVerse

## Overview
This document outlines the security measures implemented in the DocsVerse application to protect user data and ensure safe operation.

## Implemented Measures

### 1. HTTP Security Headers (Helmet)
We use `helmet` to set secure HTTP headers, including:
- **Content-Security-Policy (CSP)**: Restricts sources for scripts, styles, and other resources to prevent XSS.
- **X-Frame-Options**: Prevents clickjacking.
- **Strict-Transport-Security**: Enforces HTTPS (in production).
- **X-Content-Type-Options**: Prevents MIME type sniffing.

### 2. Cross-Origin Resource Sharing (CORS)
Strict CORS policy is enforced:
- Only allow requests from trusted domains (configured via `ALLOWED_ORIGINS` env var).
- Defaults to `http://localhost:3000` in development.
- Blocks unauthorized cross-origin requests.

### 3. Rate Limiting
To prevent abuse and DDoS attacks:
- **General Limit**: 100 requests per 15 minutes per IP.
- **Generation Limit**: Strict limit of 5 document generations per minute per IP.
- Custom error messages and logging for rate limit violations.

### 4. Input Sanitization & Validation
- **Validation**: All API inputs are validated using `Zod` schemas against strict types defined in `src/validators`.
- **Sanitization**: `xss-clean` middleware sanitizes `req.body`, `req.query`, and `req.params` to prevent XSS attacks.
- **Path Traversal Protection**: Download tokens are validated regex (`/^[a-zA-Z0-9-_]+$/`) to prevent directory traversal attacks.

### 5. Secure File Handling
- Generated PDFs are stored with randomized filenames using UUIDs/ShareTokens.
- Files are served via specific endpoints with validation, not directly from static folders where possible (or restricted).
- Filenames used in `res.download` are sanitized.

### 6. Data Privacy
- No sensitive user PII is logged.
- generated documents can be set to expire (configured in DB schema).

## Future Improvements
- Implement CSRF protection for forms.
- Add virus scanning for uploaded assets (if uploads are enabled).
- Implement comprehensive audit logging.
