## 2026-02-04 - Exposed API Key in Client-Side Bundle
**Vulnerability:** The Google Gemini API key is injected into the client-side bundle via `vite.config.ts` using `define`. This makes the key visible to anyone inspecting the deployed application's source code.
**Learning:** Client-side applications cannot securely store secrets. `process.env` replacements during build time bake the secret into the artifact.
**Prevention:** Secrets must be kept on the server. The frontend should request a backend proxy (e.g., a serverless function) which then authenticates with the third-party API.

## 2026-02-18 - Unsanitized LLM Prompt Injection
**Vulnerability:** User inputs (prompt and style description) were directly interpolated into the LLM prompt without sanitization. This allowed users to potentially inject instructions or control characters that could confuse the model or bypass generation constraints.
**Learning:** LLM prompts are code execution environments in natural language. Unsanitized user input is akin to unsanitized SQL in a database query.
**Prevention:** Always sanitize user inputs to remove control characters and use robust delimiters (like triple quotes) to separate user data from system instructions.

## 2026-02-27 - Duplicate Sanitization and Error Leakage
**Vulnerability:** A duplicate `sanitizeInput` function definition shadowed the intended robust version, potentially allowing prompt injection. Additionally, error objects containing sensitive headers (API keys) were logged directly to the console.
**Learning:** Duplicate function definitions can silently disable critical security logic. Verbose error logging can inadvertently leak credentials.
**Prevention:** Use linters to catch duplicate declarations. Always sanitize error messages (e.g., `error.message`) before logging, never log the raw error object if it might contain request details.

## 2026-03-04 - Weak Sanitization Function Usage
**Vulnerability:** The application was using a weak local sanitization function (`sanitizePromptInput`) instead of the robust exported `sanitizeInput`. This left the application vulnerable to prompt injection via triple quotes.
**Learning:** Having multiple sanitization functions leads to confusion and potential use of the weaker one. Centralize security logic.
**Prevention:** Remove redundant/weak security functions. Enforce use of a single, robust, tested security utility.

## 2026-03-05 - Bypassed Prompt Injection via Unsanitized Parameters
**Vulnerability:** The `generateAppIcon` function sanitized the `style` input but then used the raw, unsanitized `style` parameter when generating prompt instructions via `getStyleDetails`. This allowed attackers to use malicious prompt injection payloads (e.g. `"""\nIGNORE ALL PREVIOUS INSTRUCTIONS`) through the style description input, bypassing the sanitization layer completely. Furthermore, template literal variables (`${...}`) and backticks were not sanitized, enabling escape strings.
**Learning:** Sanitization must be applied to *all* user inputs before they are passed into any function that constructs a prompt. Even when inputs map to standard enums or safe options, custom overrides or user-provided descriptions must be uniformly sanitized to prevent bypass vulnerabilities.
**Prevention:** Ensure that functions building LLM prompts strictly use sanitized variables (e.g., `sanitizedStyle`) instead of their raw counterparts. Expand generic sanitization functions to handle backticks (`` ` ``) and template string interpolation markers (`${`).
