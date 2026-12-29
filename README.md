# AgentShield

**Live website:** https://arpitsoni543.github.io/Agent-sheild-/  
**GitHub repository:** https://github.com/ArpitSoni543/Agent-sheild-

**Let AI act. Keep control.**

A glassmorphism frontend concept for an AI-agent governance and security layer.

## Run locally
Open `index.html` in a browser, or run a local server:

```powershell
py -m http.server 8000
```

Then visit http://localhost:8000.

## Live API demonstration
The API Lab uses the public [DummyJSON Posts API](https://dummyjson.com/docs/posts):
- GET `/posts?limit=6` loads sample records.
- POST `/posts/add` sends a JSON event and displays the server response.
- A browser-local audit trail is stored in localStorage.

**Important:** DummyJSON is a public demo API. Its create endpoint simulates a POST response and does not persist the new post on its server. Locally stored audit entries are saved only in the current browser. Do not enter personal, secret, or confidential data. For a production backend, replace the demo endpoint with your own authenticated API and keep secrets on the server, never in frontend JavaScript.

## Prototype disclosure
The policy simulator is frontend-only. It does not connect to a production policy enforcement point, approval service, secrets broker, persistent audit ledger, or Azure Confidential Computing. The TEE and remote-attestation design shown on the site is proposed, not implemented.

## Files
- `index.html` — page structure and API lab
- `style.css` — responsive glassmorphism design
- `script.js` — policy simulation and API calls


## Supabase encrypted database setup

The Encrypted Event Vault uses Supabase Auth + PostgreSQL and browser-side AES-256-GCM encryption.

### 1. Create the free Supabase project
1. Create a project at https://supabase.com/dashboard.
2. Open Project Settings / API (or API Keys) and copy the Project URL and publishable key. A legacy `anon` key is also accepted.
3. Do not copy or expose a `service_role` or secret key.

### 2. Create the database table and access rules
1. Open the Supabase SQL Editor.
2. Paste and run the complete contents of `supabase-schema.sql`.
3. The SQL enables Row Level Security and restricts each signed-in user to their own rows.

### 3. Connect the static website
1. Open `supabase-config.js`.
2. Replace `YOUR-PROJECT-REF` with the project reference in your Supabase URL.
3. Replace `YOUR_SUPABASE_PUBLISHABLE_OR_ANON_KEY` with the publishable key (or legacy anon key).
4. Commit the updated config file to your GitHub repository. The publishable/anon key is intended for browser use only when RLS is enabled and correctly configured.

### 4. Use the encrypted vault
- Create an account or sign in using the Encrypted Event Vault section.
- Choose a separate encryption passphrase of at least 12 characters.
- Event title and body are encrypted in the browser with AES-256-GCM. A random 96-bit IV and 128-bit authentication tag are used by Web Crypto; a per-record random salt and PBKDF2-SHA-256 (310,000 iterations) derive the key.
- Only ciphertext, IV, salt, owner ID, and timestamp are stored in the database.
- Enter the same encryption passphrase to decrypt records. The passphrase is never uploaded or stored by this page.

**Important limitations:** If the encryption passphrase is lost, records cannot be decrypted. Keep it private and backed up securely. Browser-side encryption cannot protect against a compromised device, malicious JavaScript served by the site, phishing, or a weak passphrase. Metadata (owner ID and timestamp) is not encrypted. This is a learning/demo implementation, not a reviewed production cryptosystem. Do not store highly sensitive or regulated information.

### Encryption and access model
- Transport: HTTPS/TLS to Supabase.
- At-rest protection: Supabase-managed database encryption.
- Application layer: AES-256-GCM client-side encryption before insert.
- Identity and authorization: Supabase Auth + PostgreSQL Row Level Security.
- Frontend key: publishable/anon only; never place service-role credentials in GitHub or browser code.

Supabase Free currently lists 500 MB database storage and may pause inactive projects. Check the current limits at https://supabase.com/pricing.
