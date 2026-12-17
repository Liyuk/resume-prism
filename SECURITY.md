# Security & Privacy Policy (`resume-prism`)

## Zero-Upload Privacy Architecture

`resume-prism` is engineered around a strict **zero-upload, zero-telemetry** boundary:

- **Browser Workbench (`docs/`):** All `.pdf`, `.md`, `.txt`, and `.json` (JSON Resume) files are parsed 100% locally in your browser using Web APIs and the self-hosted `pdfjs-dist` worker bundled under `docs/vendor/pdfjs/`. Resume text is never transmitted to any server, analytics endpoint, or external CDN.
- **Node CLI & Read-Only MCP (`bin/resume-prism.mjs`):** Runs completely offline on your local filesystem. The `mcp` server exposes strictly read-only diagnostic tools (`analyze_resume`, `generate_probes`, `compare_revisions`, `bridge_interview_compass`).
- **PII-Sanitized Exports:** The 1v1 mentor diagnostic packet (`buildSanitizedDiagnosticPacket`) strips candidate names, email addresses, phone numbers, URLs, and organization names before copying.

## Supported Versions

| Version | Supported |
| ------- | --------- |
| `1.2.x` | Yes       |
| `< 1.2` | Upgrade to `1.2.x` |

## Reporting a Vulnerability

If you discover a security or privacy issue — such as:

- Accidental outbound network requests or external CDN calls in `docs/`
- DOM XSS or unsafe HTML rendering when parsing untrusted `.pdf`, `.md`, or `.json` files
- Prototype pollution or unsafe parsing in CLI / MCP handlers
- A security issue in bundled `pdfjs-dist` usage

**Please do not open a public GitHub issue with exploit details or sensitive resume samples.**

Instead, report it privately via [GitHub Security Advisories](https://github.com/Liyuk/resume-prism/security/advisories/new). We will acknowledge receipt within 72 hours and coordinate a fix before public disclosure.
