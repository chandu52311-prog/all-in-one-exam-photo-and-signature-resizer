# Private archive inspection summary, 14 December 2026

The 407 catalogue records are preserved. The rollback source is js/pyq-hub.js on rollback/pre-upgrade-20261213. The groups below are catalogue labels and do not establish authorship.

| Group | Records | PDFs opened |
|---|---:|---:|
| Graduate Aptitude Test in Engineering (GATE) | 65 | 65 |
| Staff Selection Commission (SSC) | 92 | 92 |
| Railway Recruitment Boards (RRB) | 106 | 106 |
| Andhra Pradesh (APPSC) & Telangana (TSPSC / TGPSC) | 75 | 74 |
| Union Public Service Commission (UPSC) | 11 | 11 |
| Banking & Financial Recruitments (IBPS / SBI) | 36 | 36 |
| Public Sector Undertakings & Power (PGCIL / DRDO / PSUs) | 21 | 21 |
| Unidentified | 1 | 1 |

archive_check.py inspected the existing public objects without changing storage. After retries 406 opened, covering 13,047 pages. The remaining request (rollback line 362, APPSC Civil or Mechanical Common Paper II) returned HTTP 400. Check its original object mapping with the owner before any proposed repair.

No parser repair or thumbnail blank-page flag occurred among readable files. Extracted text mentioned the catalogue year in 368 cases. Review the other 38 visually, especially scanned papers. A year match cannot confirm identity or completeness.

No byte hashes matched. Seven pairs shared extracted text hashes by rollback line number. Inspect diagrams and pagination before drawing conclusions.

- SSC CHSL 126/134, 127/128 and 129/130
- SSC JE 183/185
- RRB JE 291/296
- APPSC 375/376 and 385/386

Private per-object evidence is in inspection.json in the local temporary review folder. Preserve it in owner-controlled private storage before temporary files expire. Keep raw URLs and object paths out of the release. Obtain the issuing source, verify each paper and record permission or a licence before hosting. All 407 redistribution decisions remain unresolved. Zero archive files were republished. The public catalogue independently links 114 official papers and four directories.

## 16 December 2026 · evidence reconciliation

Run `python -B archive_check.py --check-cached` for a read-only rollback comparison without downloads. All 407 original exam, stream, year, shift, filename, source line and storage URL mappings agreed with the private inspection register and 407 object metadata entries. Those entries are inspection evidence, not local PDF copies. The one unresolved public object at rollback line 362 returned HTTP 400 again. The 406 previous successful parses were reused, without a new live availability claim. Zero identical file hashes. Seven text-hash pairs remain under visual review. All redistribution decisions remain open.
