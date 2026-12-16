# ExamResizer

Static student tools. Serve from the site root over HTTPS or localhost. No framework build is needed to run the checked-in pages.

## Local checks

Use Node 24 and Python 3.10+ with requests and Playwright Chromium installed. Run from the repository root.

```sh
python -B validate_mocks.py
python -B -m unittest discover -s tests
node --test tests/*.test.js
python -B tests/browser.py
python -B tests/catalog_browser.py
python -B tests/brand_browser.py
python -B tests/paper_browser.py
python -B tests/practice_browser.py
```

The isolated SQL test uses @electric-sql/pglite 0.3.14 from the temporary er-build directory or Node resolution. Only if missing, install with `npm install --prefix "$env:TEMP/er-build" @electric-sql/pglite@0.3.14` in PowerShell. It requires no Supabase credentials.

The browser test serves the workspace on a temporary loopback port and uses local test assets. The PDF fixture combines a heading with a textured version of the site's social graphic. PDF creation metadata and browser encoders can change the exact output size.

The local Tailwind utility bundle was generated with Tailwind CSS 3.4.17. Rebuild when adding classes.

```sh
npx tailwindcss@3.4.17 --content "./*.html,./js/*.js" -o utilities.css --minify
```

Browser dependencies are Lucide 0.460.0, PDF.js 3.11.174, PDF-lib 1.17.1 and the existing compression worker dependencies. Licence files accompany the vendor assets.

## Library publication

500 lessons live directly in library.html. Optional Supabase content is imported into the marked block above them. The import is an editorial build step. It never runs from a visitor's browser.

1. Review study-library.sql and apply it once in the intended Supabase project when authorised. It adds a separate table with row-level security. Existing records and job tables are untouched.
2. In the Supabase dashboard add material with the complete topic hierarchy and a unique stable slug. Leave published_at null while drafting. Check calculations, attribution and redistribution rights. Record an actual review and publication timestamp. Use only public HTTPS links without temporary or private access tokens. Keep internal permission documents out of public fields.
3. Supply the project's SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY through the local build environment. Run `python -B publish_library.py`. It reads published rows with the public role. Review the HTML diff, including any removals, and run the checks above.
4. Use admin.html to inspect the snapshot and historical feed diagnostics. To withdraw a lesson, unpublish the row, rebuild and replace the static snapshot. Previously cached copies may persist.

## Content safeguards

The local branch `rollback/pre-upgrade-20261213` holds the pre-upgrade tree and all 40 original mock files. Use `git diff rollback/pre-upgrade-20261213 --stat` to compare tracked changes. Preserve the branch until a separate backup is available. Avoid restoring unpublished files into the public tree.

Run `python -B recover_bank.py` to rebuild the local review index from the rollback branch and reconcile selected IDs with the current sets. The temporary directory `ExamResizer-review-20261213` holds the originals and review-v2.sqlite. Keep these files outside the site. Temporary storage can expire.

The validator compares case-folded whitespace-normalised prompts after removing bracketed set labels, unordered options and canonical XML diagrams. It counts repeated ordered tests independently. It cannot adjudicate paraphrases, syllabus coverage or rights. Review each answer and explanation before adding a set. Update the subject configuration, link, scoring and tests together. The published tests are independent practice exercises.

The 407 legacy paper records are identified by original title and line in the rollback version of js/pyq-hub.js. Authority reflects the original catalogue grouping. Unknown source and permission fields remain null. No paper is approved for redistribution. Do not substitute a generic archive URL for evidence about a specific document.

## Before release

Confirm that no deployment hook runs the historical job crawler unexpectedly. Only its periodic schedule was removed. Manual dispatch and the existing path-specific push trigger remain. Check hosting rules for operational data and old public storage objects separately. The account verification meta tag and ads.txt are retained. The pages do not request ads. Review account-side consent, placement exclusions and privacy notices before enabling ad serving. No database migration, push or deployment is part of the local tests.

## Content checkpoint

See [curriculum](CURRICULUM.md) and [pattern registry](data/exam-patterns.json). After reconciling origins with recover_bank.py, run `python -B review_queue.py` to refresh the private template groups. Keep the queue and raw archive outside the web root. Retain the rollback branch since temporary storage can expire.

`catalog_snapshot.py` serialises the local lessons and assessment questions to stdout. The Node database test passes that JSON to stage_catalog in disposable PostgreSQL. The staging function accepts owner input only and clears the review and release timestamps on changed records. Missing rows are not deleted. Withdraw superseded rows explicitly. The editorial snapshot and study_materials are separate. The latter is the reviewed text importer source. Never inject raw source_html from a database into the site. No production migration or synchronisation has run.

Lesson batches live in batches/. Use python -B batch_lessons.py followed by a batch stem to validate and append a new set. Re-running an identical batch leaves existing lessons untouched. Always inspect worked solutions, compare the register and run the release tests. Update the expected snapshot counts only after checking the inventory. Full practice papers live in data/gate-xx-01.json and data/practice-*.json, separate from the historical mini-test bank. The registry lists active papers. Keep the published structure tests and the independent numerical key calculations in sync.
