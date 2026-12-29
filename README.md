# AgentShield

**Let AI act. Keep control.**

A glassmorphism frontend concept for an AI-agent governance and security layer.

## Run locally
Open `index.html` in a browser, or run a local server:

```powershell
py -m http.server 8000
```

Then visit http://localhost:8000.

## Publish with GitHub Pages
1. Open this repository's **Settings**.
2. Select **Pages** in the left sidebar.
3. Under **Build and deployment**, choose **Deploy from a branch**.
4. Select branch **main** and folder **/(root)**, then save.
5. Wait for the Pages deployment to complete.

## Important prototype disclosure
The interactive policy simulator is frontend-only. It does not connect to a backend policy enforcement point, external APIs, an approval service, a secrets broker, a persistent audit ledger, or Azure Confidential Computing. The TEE and remote-attestation design shown on the site is a proposed architecture, not an implemented security guarantee.

## Files
- `index.html` — page structure and content
- `style.css` — responsive glassmorphism design
- `script.js` — local policy simulation
