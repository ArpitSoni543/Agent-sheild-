# AgentShield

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
