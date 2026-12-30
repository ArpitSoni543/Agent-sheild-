# AgentShield — Light Glass Edition

A responsive, mobile-first website presenting AgentShield, a proposed runtime security and governance layer for autonomous AI agents.

## Pages
- `index.html` — landing page and product overview.
- `platform.html` — reference architecture, proposed TEE attestation flow, security boundaries and interactive policy simulator.
- `security.html` — threat model, control matrix and implementation status.
- `business.html` — market gap, USP, customer segments, pricing hypotheses, illustrative MVP costs and roadmap.
- `performance.html` — performance playbook inspired by the supplied video: lazy loading, CDN delivery, minification, caching, EXPLAIN ANALYZE and evidence-based indexing.
- `style.css` — responsive light glassmorphism design system and accessible mobile navigation.
- `script.js` — local policy simulation and mobile navigation behaviour.

## Run locally
Open `index.html`, or run `py -m http.server 8000` and visit http://localhost:8000.

## Prototype disclosure
The policy simulator is frontend-only and does not call APIs or execute real actions. The production gateway, TEE protection, remote attestation and key release are proposed architecture, not implemented controls. Pricing and cost figures are planning hypotheses, not validated vendor quotes. This website is not a production security product.

## GitHub Pages
The repository includes a GitHub Actions workflow at `.github/workflows/deploy-pages.yml`. Configure GitHub Pages to use GitHub Actions in Settings → Pages. Expected URL: https://arpitsoni543.github.io/Agent-sheild-/ .


## Performance notes
The performance page is guidance, not a claim of deployed CDN, database, or backend optimization. The current site is static; database query analysis and indexing apply to a future backend.
