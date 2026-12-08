# PDF compression dependencies

## GemaPDF WASM 0.13.0

- Upstream: https://github.com/p4ranoic0/gemapdf
- Published browser build: `wasm-v0.13.0`
- Pinned source commit: `b72dddb89aaf04f56221034acaf3f933218484cf`
- License: MIT OR Apache-2.0; copies are in `vendor/gema-wasm/0.13.0/`.
- The vendored JavaScript, type declarations, and WASM match the upstream
  Git blob IDs `63a2b8f1de95985394641c4f81166c8985414f25`,
  `d61e43980db923736d3a2a8a4721f339d3dbebf5`, and
  `6f323baab7f2856ce7c4d5eec21d2b86fa17e41d`.
- The worker uses the engine locally. It recompresses supported image XObjects,
  preserves page text and vector content, and reports unsupported image
  encodings instead of silently claiming they were optimized.

## pdf-lib 1.17.1

- Upstream: https://github.com/Hopding/pdf-lib
- Browser build: https://unpkg.com/pdf-lib@1.17.1/dist/pdf-lib.min.js
- License: MIT; copy is in `vendor/pdf-lib/1.17.1/LICENSE.md`.
- The UMD file is used by the compression worker for the lossless first pass.
