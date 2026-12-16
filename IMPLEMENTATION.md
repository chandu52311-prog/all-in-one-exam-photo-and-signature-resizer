# ExamResizer local implementation report

14 December 2026 · Pending owner review. No push, deployment, live database migration, storage change or ad account change.

## 16 December 2026 · current register

See [TASKS.md](TASKS.md) and [ASSESSMENTS.md](ASSESSMENTS.md) for the reconciled inventory, current test coverage and remaining release work. The figures below describe earlier batches.

## Historical checkpoint · 14 December 2026

This update supersedes the earlier counts below. No release or production writes.

| Inventory | Previous local | Current local |
|---|---:|---:|
| Lessons | 500 | 500 |
| Full examination papers | 12 | 12 |
| Short topic exercises | 29 | 29 |
| Subject assessments | 0 | 5 |
| Questions | 1113 | 1363 |
| Official PDF links + directories | 114 + 4 | 114 + 4 |
| Preset profiles | 10 | 10 |

[Category inventory](ASSESSMENTS.md) compares all 40 rollback files (86,400 occurrences in 800 sets). Ten exam papers and five subject sets count toward that target. The additional UPSC and Kerala papers and 29 short exercises are separate. Remaining work includes 785 sets and independent subject review. The five new 50-item papers each use 10 standard, 25 hard and 15 advanced editorial labels. Difficulty is uncalibrated. Three overlapping items were replaced in RRB and Kerala papers with their preceding versions saved privately. No GATE items changed.

screen_candidates.py screened all 5,926 pending candidates. Template overlap affected 5,249 and short explanations affected 1,368, with possible overlap. Of 2,148 supported calculations, 2,072 matched within 0.005 and 76 need rounding or key review. The remaining 3,778 need other methods. No automatic approvals. Preserve the temporary private candidate-screen.json and rollback backups outside the public site. See [archive evidence](PYQ_RECOVERY.md) for the separate 407 records.

Local result history retains up to 30 submissions with a clear option. PYQ search includes year filtering. Previously visited practice datasets can reload offline. Local PGlite tests cover migration, role restrictions and staging of 2,027 drafts (500 lessons, 1,363 questions, 46 assessments and 118 links). Hosted Supabase and real account integration remain untested.

### Local checks

25 Python tests and 33 Node tests passed. Chromium covered all 500 lesson routes, 29 exercises, six drills and 51 paper/viewport combinations including five new subject papers. Recalculation checks cover 341 selected mock calculations and 25 lesson results. Browser submission with stored keys checks scoring and cannot establish academic correctness. The 1,235,688-byte PDF fixture yielded 92,328 bytes at 100 KB and 129,706 bytes at both 200 and 300 KB with dimensions and selectable text preserved. This sample cannot guarantee limits for every input.

### Before release

Use the isolated 94-asset release_preview.py output for local inspection. Keep the repository root private. Verify the 12 sitemap routes, crawler access, cache transitions, canonical domain and Search Console on the actual host after authorization. The owner-supplied social image still mentions Job Alerts. Obtain updated artwork. Review [publisher content](https://support.google.com/publisherpolicies/answer/11112688?hl=en), [people-first guidance](https://developers.google.com/search/docs/fundamentals/creating-helpful-content), [ad placement](https://support.google.com/adsense/answer/1346295?hl=en) and [regional consent](https://support.google.com/adsense/answer/13554116?hl=en). Check account-level Auto Ads exclusions for exam and upload controls and consent configuration before requesting review. Approval remains Google's decision.

## Earlier checkpoint · 14 December 2026

This section supersedes the historical handoff below. Everything remains local. No deployment, production connection, reinstall or branding change.

| Measure | Last checkpoint | Now |
|---|---:|---:|
| Lessons | 49 | 500 |
| Full practice papers | 0 | 12 |
| Topic exercises | 29 | 29 |
| Local questions | 178 | 1113 |
| Selected archive candidates | 178 | 195 |
| Unselected archive candidates | 5943 | 5926 |
| Official paper PDFs linked | 92 | 114 |
| Cycle or registration profiles | 5 | 10 |
| Original preset families with at least one covered cycle | 2 | 5 |

### Library

The [curriculum register](CURRICULUM.md) contains 500 distinct titles and slugs. The 49 earlier lessons remain. The 18 batch files add 200 GATE, 100 NEET UG, 51 RRB NTPC, 50 SSC CGL, 25 UPSC and 25 JEE Main lessons. Each new entry includes a diagram or text flow, explanation, worked example, common error, exercise with solution, revision point and further reading. A second import found zero additions. These are local drafts pending editorial approval. The inventory target does not establish complete syllabus coverage.

The earlier 25-second timeout on lesson 159 (logdec, page 7) was not reproduced. The old catalogue also failed to reopen a closed lesson via a link to the same fragment. In js/study.js that click now triggers navigation directly. Rendering selects the destination page before changing visibility, reuses unchanged filters and avoids a second render on open. sw.js refreshes the offline cache. tests/catalog_browser.py exercises cold, filtered, repeated and offline entry and still checks the visible open disclosure and nested answer of every route. Failure diagnostics include visible IDs, browser errors, hash and controlling worker. The original timeout and assertions remain.

### Full papers

[Practice registry](data/exam-patterns.json) · One independent paper each for GATE CE, CH, CS, EC, EE, IN and ME. Each GATE simulation is 180 minutes with 65 questions worth 100 marks. GA 10 for 15, subject 55 for 85 including mathematics for 13. Single-choice errors cost one third of the question value. Multiple-select requires all correct choices. Numerical responses accept the displayed precision. No penalty for MSQ, NAT or blanks. The [IIT Madras pattern](https://gate2027.iitm.ac.in/question_paper_pattern) establishes the totals. The item mix, free section movement, autosave and practice navigation are local choices. [Official mock links](https://gate2027.iitm.ac.in/mock_test_links) describe possible interface differences. No claim of exam equivalence, independent faculty certification or predicted rank.

| Additional local simulation and official basis | Questions | Standard minutes | Marks | Wrong response |
|---|---:|---:|---:|---|
| [SSC CGL 2026 Tier I](https://ssc.gov.in/api/attachment/uploads/masterData/NoticeBoards/Notice_of_adv_cgl_2026.pdf#page=25) | 25 + 25 + 25 + 25 | 4 × 15 | 200 | −0.50 |
| [RRB NTPC Undergraduate CBT 1](https://www.rrbcdg.gov.in/uploads/2025/07-NTPCUG/072025NTPCUG-CEN.pdf#page=19) | 40 + 30 + 30 | 90 | 100 | −1/3 |
| [IBPS CSA XV prelims](https://www.ibps.in/wp-content/uploads/DetailedNotification_CRP_CSA_XV_Final_for_Website_12.9.2025.pdf#page=16) | 30 + 35 + 35 | 3 × 20 | 100 | −0.25 |
| [UPSC Civil Services prelims GS II, 2022 booklet](https://upsc.gov.in/uploads/2026/07/general-studies-paper-ii-7-1.pdf) | 80 | 120 | 200 | −2.5/3 |
| [Kerala PSC KSEB AE Electrical 225/2023](https://www.keralapsc.gov.in/sites/default/files/2023-11/225_2023_a.pdf) | 100 | 90 | 100 | [−1/3](https://www.keralapsc.gov.in/sites/default/files/inline-files/spl_omr_eng.pdf) |

The five additions are single-choice English practice for specific stages. Section order follows the listed sequence for SSC and IBPS. Their section clocks lock elapsed and upcoming sections, including after reload. RRB distribution is indicative. The CSAT simulation covers Paper II only. The raw results omit official normalisation, accommodations and rank prediction. Remaining registry entries stay inactive. The simulator serves keys to the browser and is suitable for self-study only.

The archive reconciliation selected 17 additional source IDs. Other new items are independently composed exercises. All 1113 stems pass normalised duplicate checks. The 5926 remaining items are grouped into 976 screening groups. A wording match alone is not a review decision. The private recovery index and raw copies remain outside the public root. No new mini tests.

[UPSC Civil Services Preliminary 2025](https://www.upsc.gov.in/active-examinations/civil-services-preliminary-examination-2025/) and corresponding examination pages supplied 20 more links. Both General Studies papers were checked for 2016 and 2018–2026 against the authority listings and PDF headers. The 2017 pair is absent from the verified batch. All 407 legacy records are retained. No content redistribution permissions were assumed.

Kerala PSC supplied [Civil 062/2023](https://keralapsc.gov.in/university-engineer-assistant-engineer-civil-universities-kerala-pwd-irrigation-etc) and [Electrical 225/2023](https://www.keralapsc.gov.in/index.php/assistant-engineer-electrical-kerala-state-electricity-board-ltd). The [SSC](https://ssc.gov.in/home/answer-key) and [RRB](https://www.rrbcdg.gov.in/2024-06-ntpcug.php) notice directories are listed separately from direct booklets. Response windows may close or require candidate access. Total destinations include 114 PDFs and four directories.

New JPEG sample measurements, in bytes, for photograph and signature respectively. [IBPS PO XVI](https://www.ibps.in/wp-content/uploads/Detailed-Notification_CRP-PO-XVI_Final_V1_30.06.2026.pdf#page=39) 34150 and 13340. [TNPSC](https://www.tnpsc.gov.in/static_pdf/document/Instructions-to-Applicants%20-%2018.06.2026.pdf#page=15) 39927 and 11532. [Kerala PSC OTR](https://www.keralapsc.gov.in/sites/default/files/inline-files/general%20condition.pdf#page=63) 25613 and 26432. [SBI Junior Associates 2025–26](https://sbi.co.in/documents/77530/52947104/JA%2B2025%2B-Detailed%2BAdvt.pdf/8f7ff18f-1972-21c8-9212-5a8cf85a7099?t=1754398573326#page=9) 34150 and 13340. [RRB NTPC Undergraduate 07/2025](https://www.rrbcdg.gov.in/uploads/2025/07-NTPCUG/072025NTPCUG-ApplicationFAQs.pdf#page=15) signature 47763. SBI is additional to the 23 historical families. SSC CGL signature conflict still unresolved after checking for clarification. Other groups remain custom only.

Tests include all 935 full-paper items in mobile submissions, two larger viewports with simulated expiration and a negative mark, 29 mini sets, every lesson route, 118 official destinations including directories, 15 preset outputs and the PDF suite. The snapshot test runs on local PGlite PostgreSQL. No hosted Supabase service was contacted.

### Evidence

22 Python tests and 28 Node tests passed. The local database test imports 500 lesson drafts and 1113 question drafts. The calculations in tests/test_calculations.py check 222 selected additional paper answers and 25 lesson results. GATE numerical fields have separate checks in tests/paper.test.js. These checks do not replace review of every premise, explanation or distractor by a subject specialist. No such independent review has been recorded.

| View | Desktop | Tablet | Mobile |
|---|---|---|---|
| Homepage | [1440](screenshots/desktop.png) | [820](screenshots/tablet.png) | [390](screenshots/mobile.png) |
| Damping lesson | [1440](screenshots/lesson-desktop.png) | [820](screenshots/lesson-tablet.png) | [390](screenshots/lesson-mobile.png) |
| SSC practice | [1440](screenshots/ssc-desktop.png) | [820](screenshots/ssc-tablet.png) | [390](screenshots/ssc-mobile.png) |

## Historical handoff before the 18 new batches

### Inventory

| Measure | Original tree | Local release candidate |
|---|---:|---:|
| Dedicated feature pages | 0 | 6 |
| Sitemap URLs | 6 | 12 |
| Library lessons | 0 | 49 |
| Assessments | 800 | 29 |
| Question occurrences | 86,400 | 178 |
| Duplicate occurrences by original audit | 53,285 | 0 |
| Repeated complete tests | 78 | 0 |
| Legacy paper records retained | 407 | 407 |
| Third-party copies offered | 407 | 0 |

The interim build had two exercises with ten questions and later reached 27 lessons. The recovery adds 168 questions and 22 lessons to those checkpoints. The original duplicate fraction was 53,285 / 86,400 (61.672454% rounded). The recovery pass uses a stricter comparison that removes set and question tags as well as normalising answer order and diagram markup. Its 6,121 distinct candidates are a separate measurement.

## Review decisions

- `recover_bank.py` indexes all 40 rollback files by original question ID, file and set. The private review-v2.sqlite contains 178 selected candidates and 5,943 pending. The source branch is `rollback/pre-upgrade-20261213`. See README for local recovery. Never deploy the review bank.
- `mocks/subjects` contains short subject practice with revised worked solutions and difficulty labels. Selection considered whether the problem has enough information, a defensible unique answer, a distinct method or application and a clear syllabus connection. For example, 21, 29, 35, 39 and 50 average 34.8, invalidating a key of 35. Equivalent options such as 1/9 and 3/27 also disqualify a single-choice item. Reordering options alone earns no extra item. Automated comparison cannot prove external originality or catch every paraphrase.
- `mock.html` and `js/mock-test.js` provide timed sets for engineering disciplines, engineering mathematics, aptitude, junior engineering, power, banking, railway, SSC and state service topics. These are independent exercises. Full exam simulation and complete syllabus coverage remain outside what this bank supports.
- `library.html` includes subject chapters, revision notes, formulas, examples and exercises. `publish_library.py` imports reviewed content into a separate static section. Readers need no database credentials.
- `data/pyq-review.json` preserves titles and legacy locations. Two records are memory-based and 405 have unresolved provenance. For 65 records there are official alternatives by year and subject. Session identity and permission to mirror remain unconfirmed. `pyq.html` and `js/pyq-hub.js` link to 92 official GATE PDFs and two UPSC directories. The SSC notice link is separate. No underlying storage objects were removed or relicensed.
- The [IIT archive](https://gate2026.iitg.ac.in/download.html) and [master papers](https://gate2026.iitg.ac.in/QPs-answer-keys.html) supplied the direct links. The original 63 and all 38 master papers for 2026 (nine overlapping) returned HTTP 200 and a PDF signature during inspection. The [UPSC policy](https://cms.upsc.gov.in/website-policies/) requires permission. Check rights document by document before hosting. Time-limited candidate access cannot establish redistribution rights.

## Design and discoverability

[Desktop 1440](screenshots/desktop.png) · [Tablet 820](screenshots/tablet.png) · [Mobile 390](screenshots/mobile.png)

The homepage retains the ER logo and navy and gold palette. Inline icons remove the homepage icon bundle request. Responsive navigation, keyboard access, reduced motion and local assets support small screens and offline use. The service worker cache version changed. Dedicated URLs, canonical links, sitemap and crawler directives expose the public sections while admin stays out of indexing. The historical job schedule is disabled. Manual and path-triggered runs remain possible.

Ad serving stays disabled. Verification metadata and ads.txt remain. Review [consent obligations](https://support.google.com/adsense/answer/13554116?hl=en), ad placement, hosting rules, stale storage access and live crawler responses before reapplying. Local tests cannot predict AdSense acceptance.

## Verification

Commands are in README. All checks below passed locally.

- Python 13/13 and Node 9/9. Coverage includes publication checks, calculated answers, PDF error and cancellation paths and catalogue filters. The mock validator found no repeated questions or whole sets.
- `tests/catalog_browser.py` exercised 49 lessons, 29 complete mini tests including all 178 answers and solutions, 94 official destinations in the interface and six drills. Matching the data to the interface is separate from independent subject review.
- `tests/browser.py` checked navigation at 1280, 768 and 375 pixels, scoring, image resizing, compression, image to PDF, merging, extraction, PDF to image, supporting pages and offline library access. Photo output measured 170,920 bytes at 350 × 450 and signature output 67,362 bytes at 480 × 150. The PDF fixture fell from 1,235,688 to 92,328 bytes (92.5% reduction), preserving selectable text and page geometry. Results depend on input.
- `tests/local-library.test.js` applied study-library.sql to disposable PGlite PostgreSQL, tested schema constraints, draft and future visibility, anonymous and authenticated write denial, and imported 102 visible records through a loopback adapter including pagination and escaping. A real Supabase Auth and PostgREST stack remains untested. No isolated hosted project was configured. No production connection was used.


## Earlier 49-lesson checkpoint · 14 December 2026

- [Curriculum checkpoint](CURRICULUM.md) lists each topic by exam and subject. Local lessons rose from 39 to 49, including ten original worked engineering notes mapped to the [2027 syllabi](https://gate2027.iitm.ac.in/exam_papers_and_syllabus). There are 451 further materials to reach 500. The previous 39 still need review against the new rubric. Independent sign-off remains outstanding. Library pages show 24 results at a time and preserve deep links. Personal progress remains browser-local.
- Ten archived transformer candidates were inspected. Six were edited and added to an applied set. Four overlapping variants were held. The private queue groups 5,943 pending candidates into 989 wording templates. Of these candidates, 1,729 share a template with a selected question. Similarity is a screening signal only.
- [Pattern register](data/exam-patterns.json) covers all 35 historical exam codes plus UPSC, NEET and JEE Main. Full-length count is zero for every entry. Only GATE 2027 CE, CH, CS, EC, EE, IN and ME have [pattern data](https://gate2027.iitm.ac.in/question_paper_pattern). The standard 180 minutes cover 65 questions and 100 marks. Aptitude accounts for 10 questions and 15 marks. Subject questions account for 55 and 85 marks including 13 mathematics marks. One- and two-mark MCQs lose one third of their value on errors. MSQ and NAT errors earn zero, with no partial MSQ marks. Paper navigation and a complete reviewed question inventory are outstanding. The pattern remains disabled.
- Practice uses +1 and −0.25 with raw score and a zero-floor display. The browser test checks response recovery upon restarting the same subject in the same tab, section selection, timeout and manual submission. The section review shows missed questions and elapsed time. Time away from the page counts toward the deadline.
- 63 direct official papers became 92. The two UPSC directories are counted separately. All 407 legacy records remain withheld from hosting.
- All five supplied PNGs were copied unchanged. The 192 px asset serves the header and PWA, the 64 px asset serves the footer and favicon, the 180 px icon serves Apple devices, and the 512 px icon serves the PWA. The 1200 × 630 social graphic still depicts Job Alerts, which is no longer offered. Request corrected artwork before public sharing. Cache version v6. The browser branding test checks header, footer, manifest icon sizes and horizontal overflow.
- The isolated SQL test stages 49 lessons and 178 questions, verifies anonymous and authenticated access restrictions and clears approval after content changes. No live credentials are needed.

### Resizer evidence

The original 23 preset groups were retained in the private review folder. One existing GATE profile was refreshed. Four railway cycles share a signature geometry. Six outputs were tested across five cycles. These are file checks only.

| Cycle and instructions | Tested JPEG |
|---|---|
| [GATE 2027](https://gate2027.iitm.ac.in/photograph_and_signature) | 350 × 450 photo, 170,920 bytes. 480 × 150 signature, 67,362 bytes |
| [RRB ALP 01/2026](https://www.rrbcdg.gov.in/uploads/2026/01-ALP/012026ALP-CEN.pdf#page=18) | 560 × 320 signature, 47,763 bytes |
| [RRB JE 05/2025](https://www.rrbcdg.gov.in/uploads/2025/05-JE/052025JE-ApplicationFAQs.pdf) | 560 × 320 signature, 47,763 bytes |
| [RRB NTPC Graduate 06/2025](https://www.rrbcdg.gov.in/uploads/2025/06-NTPCG/062025NTPCG-ApplicationFAQs.pdf) | 560 × 320 signature, 47,763 bytes |
| [RRB Level 1 09/2025](https://www.rrbcdg.gov.in/uploads/2025/09-LVL1/092025-CEN.pdf#page=32) | 560 × 320 signature, 47,763 bytes |

Railway applications require live photo capture. The [SSC CGL 2026 notice](https://ssc.gov.in/api/attachment/uploads/masterData/NoticeBoards/Notice_of_adv_cgl_2026.pdf) specifies approximately 6 × 2 cm in §9.6 and 4 × 2 cm elsewhere. Resolve the discrepancy before offering a preset. Other cycles remain custom only. File size, crop, background and signature legibility depend on the input. Resizing cannot certify portal acceptance.

## Earlier workspace inventory at 49 lessons


### Modified

- `.github/workflows/crawl.yml`
- `README.md`
- `about.html`
- `admin.html`
- `apple-touch-icon.png`
- `contact.html`
- `disclaimer.html`
- `favicon-192.png`
- `favicon.png`
- `index.html`
- `js/app.js`
- `js/iq-arena.js`
- `js/mock-test.js`
- `js/pdf-suite.js`
- `js/pyq-hub.js`
- `js/resizer.js`
- `manifest.json`
- `og-image.png`
- `privacy-policy.html`
- `robots.txt`
- `sitemap.xml`
- `sw.js`
- `terms-and-conditions.html`
- `tests/regression.test.js`

### Added

- `CURRICULUM.md`
- `IMPLEMENTATION.md`
- `brand.css`
- `catalog_snapshot.py`
- `data/exam-patterns.json`
- `data/pyq-review.json`
- `favicon-512.png`
- `iq.html`
- `js/study.js`
- `library.html`
- `mock.html`
- `mocks/subjects/SUBJECT_BANK.json`
- `mocks/subjects/SUBJECT_CHEM.json`
- `mocks/subjects/SUBJECT_CIVIL.json`
- `mocks/subjects/SUBJECT_CS.json`
- `mocks/subjects/SUBJECT_EC.json`
- `mocks/subjects/SUBJECT_EE.json`
- `mocks/subjects/SUBJECT_EMATH.json`
- `mocks/subjects/SUBJECT_GA.json`
- `mocks/subjects/SUBJECT_GEOGRAPHY.json`
- `mocks/subjects/SUBJECT_HISTORY.json`
- `mocks/subjects/SUBJECT_IN.json`
- `mocks/subjects/SUBJECT_LOGIC.json`
- `mocks/subjects/SUBJECT_ME.json`
- `mocks/subjects/SUBJECT_MIXED.json`
- `mocks/subjects/SUBJECT_POLITY.json`
- `mocks/subjects/SUBJECT_POWER.json`
- `mocks/subjects/SUBJECT_RAIL.json`
- `mocks/subjects/SUBJECT_RCE.json`
- `mocks/subjects/SUBJECT_REC.json`
- `mocks/subjects/SUBJECT_REE.json`
- `mocks/subjects/SUBJECT_RME.json`
- `mocks/subjects/SUBJECT_SCE.json`
- `mocks/subjects/SUBJECT_SCIENCE.json`
- `mocks/subjects/SUBJECT_SEE.json`
- `mocks/subjects/SUBJECT_SIGNALS.json`
- `mocks/subjects/SUBJECT_SME.json`
- `mocks/subjects/SUBJECT_SSC.json`
- `mocks/subjects/SUBJECT_TRAFO.json`
- `mocks/subjects/SUBJECT_WORDS.json`
- `pdf.html`
- `publish_library.py`
- `pyq.html`
- `recover_bank.py`
- `resizer.html`
- `review_queue.py`
- `screenshots/desktop.png`
- `screenshots/mobile.png`
- `screenshots/tablet.png`
- `site.css`
- `study-library.sql`
- `tests/brand_browser.py`
- `tests/browser.py`
- `tests/catalog_browser.py`
- `tests/local-library.test.js`
- `tests/test_catalog.py`
- `tests/test_publication.py`
- `utilities.css`
- `validate_mocks.py`
- `vendor/lucide-LICENSE`
- `vendor/lucide.min.js`
- `vendor/pdf.min.js`
- `vendor/pdf.worker.min.js`
- `vendor/pdfjs-LICENSE`
- `vendor/tailwind-LICENSE`

### Withdrawn and retained in rollback

- `mocks/exams/APPSC_GROUP_1.json`
- `mocks/exams/APPSC_GROUP_2.json`
- `mocks/exams/BANKING_IBPS_CLERK.json`
- `mocks/exams/BANKING_IBPS_PO.json`
- `mocks/exams/BANKING_IBPS_RRB_PO.json`
- `mocks/exams/BANKING_SBI_CLERK.json`
- `mocks/exams/BANKING_SBI_PO.json`
- `mocks/exams/GATE_CE.json`
- `mocks/exams/GATE_CH.json`
- `mocks/exams/GATE_CS.json`
- `mocks/exams/GATE_EC.json`
- `mocks/exams/GATE_EE.json`
- `mocks/exams/GATE_IN.json`
- `mocks/exams/GATE_ME.json`
- `mocks/exams/POWER_PSU_EE.json`
- `mocks/exams/RRB_ALP.json`
- `mocks/exams/RRB_GROUP_D.json`
- `mocks/exams/RRB_JE_CE.json`
- `mocks/exams/RRB_JE_EC.json`
- `mocks/exams/RRB_JE_EE.json`
- `mocks/exams/RRB_JE_ME.json`
- `mocks/exams/RRB_NTPC.json`
- `mocks/exams/RRB_RPF_CONSTABLE.json`
- `mocks/exams/RRB_RPF_SI.json`
- `mocks/exams/RRB_TECHNICIAN.json`
- `mocks/exams/SSC_CGL.json`
- `mocks/exams/SSC_CHSL.json`
- `mocks/exams/SSC_CPO.json`
- `mocks/exams/SSC_GD.json`
- `mocks/exams/SSC_JE_CE.json`
- `mocks/exams/SSC_JE_EC.json`
- `mocks/exams/SSC_JE_EE.json`
- `mocks/exams/SSC_JE_ME.json`
- `mocks/exams/SSC_MTS.json`
- `mocks/exams/TGPSC_GROUP_1.json`
- `mocks/subjects/SUBJECT_APTITUDE.json`
- `mocks/subjects/SUBJECT_ENGLISH.json`
- `mocks/subjects/SUBJECT_GK.json`
- `mocks/subjects/SUBJECT_MATHS.json`
- `mocks/subjects/SUBJECT_REASONING.json`
