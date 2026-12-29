# Round 2 handoff — TeamOmega

## What is implemented
- Paste-to-brief intake with synthetic examples, validation and no sign-in.
- Rule-based classification across nine field categories.
- Exact evidence highlighting using source offsets.
- Ambiguity guard: tentative, negative, ambiguous, invalid-calendar-date and conflicting budget/date phrases sent for review.
- Reviewer-edit workflow with an explicit confirmation checkbox, distinguishing manual input from original evidence.
- Confirmed-scope checklist, priority-ordered client questions, editable copyable downloadable plain-text brief.
- Responsive desktop/mobile layout and session clear.

## Change from Round 1
The essential architecture and single-request scope were retained. Optional visual changes: the interface adds a separate Reviewer Input state to preserve evidence provenance and exports text as well as copying. The classifier conservatively requires review of dates written in words; only valid ISO dates with deadline context are auto-confirmed. No database, LLM API or authentication was added. No user-research or impact statistic is asserted.

## Proposed Round 3 improvements
1. Versioned local drafts with a field-level change comparison and explicit opt-in saving.
2. Stronger extraction and validation: additional exact date formats, narrower phrase spans, and explicit handling for exclusions and contradictions, with held-out evaluation.
3. Client clarification loop: structured answer capture, readiness gate for unresolved blockers, and printable approved-scope export.
These are future proposals, not implemented features.

## Before submission
- Akash and Dilip independently run the project, review tests and code, contribute and record actual work. The assistant generated substantial implementation via ChatGPT during Round 2; disclose it.
- Create the repository and genuine commits, deploy the app or provide a reliable runnable artifact, and smoke test the judge-accessible link in a private browser.
- Update the PDF with verified screens, test results and genuine participant contributions. Do not state unverified metrics.
- Follow the latest organizer mail and official group for submission fields, timing and who files. The selection email gave a weekday/date conflict, so aim for the earlier interpretation (Dec 31, 10 AM IST) unless the organizer confirms the deadline.
