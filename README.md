# AgentShield — Light Glass Edition

**Repository:** https://github.com/ArpitSoni543/Agent-sheild-

A responsive, light-theme glassmorphism website presenting AgentShield, a proposed runtime security and governance layer for autonomous AI agents.

## Pages
- `index.html` — product landing page, capabilities and control-path overview.
- `platform.html` — technical architecture, proposed TEE attestation flow, security boundaries and the interactive policy simulator (second page).
- `business.html` — market gap, USP, proposed pricing hypotheses, customer segments, illustrative costs and roadmap.
- `style.css` — responsive light glass visual system.
- `script.js` — local sample-policy simulation.

## Run locally
Open `index.html` or run `py -m http.server 8000`, then visit http://localhost:8000.

## Prototype disclosure
The simulator is frontend-only: it does not call an API or execute real actions. TEE protection, remote attestation and key release are proposed architecture, not implemented controls. Pricing and cost figures are planning hypotheses, not validated quotes. Do not treat this website as a production security product.

## GitHub Pages
In Settings → Pages, choose Deploy from a branch, select `main` and `/(root)`. After the Pages build completes, the site should be available at `https://arpitsoni543.github.io/Agent-sheild-/`.
