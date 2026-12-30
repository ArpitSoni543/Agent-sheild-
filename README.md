# AgentShield 3.0

**Website:** https://arpitsoni543.github.io/Agent-sheild-/  
**Repository:** https://github.com/ArpitSoni543/Agent-sheild-

AgentShield is a proposed runtime security and governance layer for autonomous AI agents. It is designed to intercept sensitive tool/API calls, evaluate deterministic policies, route high-impact actions for human approval and record decisions.

## Website pages
- `index.html` — product landing page and overview.
- `platform.html` — reference architecture, TEE/attestation concept, security boundaries and interactive policy simulation.
- `business.html` — market gap, USP, proposed pricing, revenue streams, customer segments, costs and roadmap.
- `style.css` — responsive glassmorphism design.
- `script.js` — local policy simulator.

## Run locally
Open `index.html`, or run:
```powershell
py -m http.server 8000
```
Visit http://localhost:8000.

## Important prototype status
The policy simulator is frontend-only. It does not connect to a production policy enforcement point, approval service, secrets broker, persistent audit ledger or Azure Confidential Computing. The TEE and remote-attestation design is a proposed architecture, not an implemented security control. Do not treat this website as a production security product.

## Existing integrations
The repository's Supabase configuration and schema files are retained. Configure Supabase only with a publishable/anon key and enforce Row Level Security. Never put service-role or secret keys in frontend code or public GitHub repositories.

## GitHub Pages
This is a static website. In repository Settings → Pages, select deployment from the `main` branch and `/(root)`. Once GitHub Pages finishes deploying, the website is available at the URL above.
