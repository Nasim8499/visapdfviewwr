# Roadmap

## In progress
- [ ] Admin/user roles (visahobe@gmail.com = admin on signup) — migration done, UI wiring pending
- [ ] Admin PDF upload in country sheet (country-docs bucket + country_documents table)
- [ ] Admin-only AI PDF generator in chat (generateVisaPdfContent + jspdf render + upload)
- [ ] Cases pages: admin full access, user view-only
- [ ] Chat doc suggestions: include ALL PDFs — Turkey's 5 forms, all country forms, and admin-uploaded country_documents (dynamic in system prompt)
- [ ] Chat assistant answers questions about the app itself (features, how to use) — extend system prompt

## Verify
- [ ] Build OK + Playwright test: role badge, admin upload, chat suggestions with Turkey forms
