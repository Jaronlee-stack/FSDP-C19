# External venues: registration and payment (design, not built yet)

Status: agreed design, to be built on its own branch. Nothing in this document is in the code yet.

## Decisions
- **`join.html` stays HQ only.** Its applications go straight to the HQ admin (registration checklist, desk activation).
- **External venues register through a Google Form** run for the venue, not through the main system.
- **Payment data never enters the main system.** No screenshots, bank records, amounts or account numbers are stored in the ASK database.
  The main system only learns that a registrant is **verified as paid**, plus their member details.
- **Payment is by PayNow QR.** Each registrant gets a **unique reference** (for example `V-<venue>-<form row id>`) and the exact amount.
- **Verification matches that reference against the bank statement CSV**, inside the venue's Google Sheet. A payment screenshot is not proof
  (it can be edited or reused); if the form asks for one, it is only a hint for a person to look at.

## Flow
1. The applicant fills in the venue's Google Form: name, date of birth, contact, home venue, the weekly class they want, guardian details for children.
2. The form confirmation (or a short Apps Script email) shows the PayNow QR, the amount and the unique reference to type in the payment remarks.
3. The applicant pays by PayNow with that reference. (Optional: upload a screenshot on the form.)
4. The venue's treasurer downloads the bank statement as CSV and pastes or imports it into the response Sheet. An Apps Script matches each
   bank line to a form row by **reference and amount** and sets `paid = yes`. Bank lines and form rows that do not match are listed for a person to check.
5. Only **verified** rows go to the main system, carrying **member fields and `verified: true` only** (no amount, reference or bank data).
   Two options to choose between when this is built:
   - **a. Push:** an Apps Script calls a signed endpoint (shared secret, HMAC over the body, timestamp to stop replays) that creates or updates
     an External student: `student_profile.source = 'External'`, home dojo = the venue, a new member number.
   - **b. CSV:** an admin downloads the verified rows as CSV and uploads them with the same preview-then-confirm pattern as the venue roster CSV
     (`venue-roster-import.md`).
6. The new member signs in and joins their weekly class on the Book page, or the venue's admin adds them (Venues page or roster CSV).

## Why this split
- The venue's money stays with the venue's bank and Sheet; the ASK system, which is shared by every venue, holds no payment evidence.
- Matching on a unique reference and the exact amount against the bank's own export is automatic and cannot be faked with an edited picture.
- The main system stays the one place with every student's details, so rosters, QR check-in and grading work the same at every venue.

## Open questions
- Who owns each venue's Google Form and Sheet: HQ or the venue?
- Does a verified registration create a portal account at once, or a member record that HQ activates?
- Renewals and term fees: the same form each term, or a separate renewal form?
- PDPA: how long the Sheet keeps the payment evidence, and who can open it.
- Which bank export format(s) the venues get, so the Apps Script can read them.
