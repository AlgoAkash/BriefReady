# BriefReady
**TeamOmega | CodeOfDuty  Round 2 | December 2026**

An evidence-first review workspace for freelancers, small agencies, and students. Turn an unstructured request into a draft brief, distinguish what is confirmed from what still needs clarification, show exact original text, and export a checklist and questions.

## Current implemented workflow

1. Paste one text request (up to 12,000 UTF-16 characters), or choose a synthetic example.
2. Review nine requirement categories: product scope, deliverables, functionality, device support, delivery date, budget, content/assets, visual direction, and acceptance criteria.
3. Inspect Confirmed, Unclear, and Missing cards. Click a source link to highlight the exact original phrase.
4. Review ambiguous, conditional, negative or contradictory statements. The engine does not invent a date from ASAP and treats multiple different budget/date values as unresolved.
5. Add reviewer decisions separately. A manual decision is marked reviewed only when the user checks that it has been verified with the client; it is never original source evidence.
6. Check off confirmed work, copy prioritized client questions and open the editable brief. Copy or download a text draft.
7. Clear the session to remove the current input and output.

No account/login, paid AI, external AI calls or database. The server processes inputs in memory. Do not paste confidential client material into a publicly hosted instance. The application creates no telemetry by design; hosting infrastructure may have its own logging.

## Stack and architecture 

React 19, Vite 6, Tailwind CSS 4, Lucide icons. Java 21, Spring Boot 3.5.8, embedded Tomcat, Jakarta Validation. JUnit 5, Node test runner, optional Playwright browser smoke tests.

```
Paste + review (React)
       |
       v
POST /api/review (Spring Boot)
       |
       v
ReviewService: segment -> classify -> verify source -> rank questions
       |
       v
Typed JSON: original, requirements, evidence offsets, checklist, questions
       |
       v
React edits and editable text brief (no persistence)
```

The backend uses deterministic rules and plain text, not a generative model. Each evidence-bearing card has a quote, UTF-16 start and exclusive end offsets, a status, and a reason. Unknown fields have no quote/offset. The frontend highlights a span only when the exact substring matches. No fabricated evidence and no unverified claims of user research.

## Run from source

Prerequisites: Java **JDK 21**, Maven 3.9+, Node 22+ and npm. Open this directory in VS Code.

```bash
./build.sh
java -jar backend/target/briefready-0.1.0.jar
```

Open http://localhost:8080. The production frontend is included in the JAR. On Windows run the equivalent commands:

```powershell
npm --prefix frontend ci
npm --prefix frontend test
npm --prefix frontend run build
mvn -B -f backend/pom.xml clean verify
java -jar backend/target/briefready-0.1.0.jar
```

Individual dev servers:

```bash
mvn -f backend/pom.xml spring-boot:run
# in another terminal
npm --prefix frontend ci
npm --prefix frontend run dev
```

Vite proxies /api to localhost:8080. Open the Vite URL printed in the terminal.

## Deployment

The Dockerfile bundles both components, so only one service is required:

```bash
docker build -t briefready .
docker run --rm -p 8080:8080 briefready
```

Use a hosting provider that supports Java 21 or Docker, bind to its supplied PORT, and verify the public URL without authentication. Choose a free plan within its limits; do not enable paid resources without authorization. The separate runtime ZIP contains the compiled app and official Spring dependency JARs; run `java -jar briefready.jar` with Java 21. It is a portable judge demo, not a substitute for the source repository.

## API

- `GET /api/health` returns `{"status":"ok"}`.
- `POST /api/review`, Content-Type application/json, body `{"request":"Build a website. Budget ₹5000."}`. Returns original source, requirement cards, confirmed checklist, ranked questions and a draft.
- Blank, oversized or invalid JSON returns HTTP 400.

## Tests

```bash
mvn -f backend/pom.xml test
npm --prefix frontend test
```

In addition, optional browser workflow tests (with a running app, Python Playwright, Chromium):
```bash
BRIEFREADY_URL=http://localhost:8080 CHROMIUM_PATH=/path/to/chromium python tests/browser_smoke.py
```

See [test report](docs/TEST_REPORT.md) for actually observed results and limitations. The tests are synthetic, not a real user study. A rule-based system can miss domain-specific requirements; always review the output before quoting or building.

## Round 3 candidates (not implemented)

- **Versioned briefs and change comparison:** opt-in local history with validation; highlight changed requirements and unresolved decisions.
- **Stronger field and contradiction handling:** more date formats, precise phrase boundaries, explicit exclusions and additional held-out evaluation.
- **Structured client clarification loop:** capture individual answers with provenance, track unresolved blockers, generate a printable approved-scope draft with manually verified acceptance criteria.

## Contribution and AI disclosure

This MVP was generated with substantial assistance from ChatGPT during the Round 2 build window (Dec 29, 2026) under Akash's directions and the Round 1 proposal. The implementation is not evidence of individual participant work. The team must review, understand, test and contribute to the code, and accurately disclose ChatGPT assistance and each person's actual contributions in the official submission. No public deployment or contest entry has been submitted by this assistant. Preserve genuine commit history. Do not imply any participant implemented code that they did not produce.

Planned Round 1 roles: Akash — backend, extraction design, validation, integration; Dilip — frontend review experience, tests, accessibility, documentation. These are not claims about completed individual contributions. Refer to [official rules](https://wecodecoders.in/events/codeofduty) and organizer email for the latest submission instructions.
