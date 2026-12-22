# Group Report (23 December)

Executive summary for group leadership: product version scope, launch cadence, and cross-team coordination. Feature scope and schedule align with the business draft; this document improves structure and wording only.

---

## 1. Product versions: scope and schedule

### V2.0 — Core trading platform (launch-ready; market-maker integration still in progress)

**Overall:** Core capabilities meet launch criteria. **Market-maker strategy integration and system adaptation** remain the main open work.

| Area | Scope |
| ---- | ----- |
| **User center** | Address and email login/sign-up; VIP tiers; Web nav; App profile |
| **Assets** | Multi-chain deposit, withdrawal, and transfer; positions and fund history; Web portfolio |
| **Perpetual trading** | Web trading UI; positions and orders; trading vs. funding account flows; Trial margin 1.0; App trading (trade, markets, symbol detail, indicators, trade history) |
| **Market-maker services** | API docs and API management; system changes per MM requirements |
| **Admin & permissions** | Role-based access and unified approval workflows |

### V2.1 — Growth and operations (target: validation and fixes complete by **25 Dec**, launch-ready)

| Area | Scope |
| ---- | ----- |
| **Points** | Points management |
| **Referral rebates** | Retail users tier up/down by invite contribution and earn rebates |
| **Partner program** | Multi-level partner rebates (BD can assign partners; tiered rebates and team management) |
| **Campaigns** | Campaign lifecycle in admin (tasks / trading competitions); campaign hub and detail pages |
| **Messaging** | Notification system and message center |
| **Announcements** | Announcement management |
| **Leaderboards** | Web leaderboard; virtual leaderboard accounts in admin |
| **Analytics** | Google Analytics for Firebase |
| **Reconciliation** | Finance anomaly detection on reconciliation platform |
| **Market segments** | Multi-market partitions and asset configuration |
| **App distribution** | Download landing page and admin for download services |

### V2.2 — Later roadmap (schedule TBD after product review)

| Area | Scope |
| ---- | ----- |
| **Risk** | Risk vendor selection and integration |
| **Treasury ops** | Cobo manual top-up admin (multi-chain rebalance alerts for finance) |
| **Trading** | One-way positions; Trial margin 2.0 (priority deduction and thresholds); TWAP orders; self order markers on the book |
| **Payments & API** | U-card payment API; API IP allowlist |

---

## 2. Launch and release timeline

### Three environments (plain language for investors)

| Environment | In one sentence | Who uses it and why |
| ----------- | --------------- | ------------------- |
| **Test** | Internal “practice gym” | Engineering and QA deploy often, fix bugs, and sign off features **without** public users or live funds. Like a showroom while the building is still under construction. |
| **Pre-release (Testnet)** | “Dress rehearsal” close to production | On a **stable, production-like** stack, **market makers** validate strategies and APIs; **business and ops** rehearse production configuration (campaigns, announcements, etc.). Still for validation—not full public launch. |
| **Production** | The live “flagship store” | After real wallets (e.g. Cobo MPC, Privy) and CDN/security vendors are ready, the system opens to **end users**. Changes are controlled; tied directly to funds and compliance. |

### Key milestones (chronological)

| When | Environment / topic | What happens |
| ---- | ------------------- | ------------ |
| **From 1 Nov** | Test | Test environment deployed; ongoing QA and engineering fixes. |
| **From 4 Dec** | Production readiness (wallets & infra) | After Cobo payment, **MPC wallet** production setup begins; **Privy** production wallets in parallel; **CDN / security vendors** paid and configured before go-live. |
| **12 Dec** | Pre-release (Testnet) | Validated build from test deployed to **Testnet**; **market makers** validate strategies; **business** simulates and configures production content. |
| **~25 Dec (planned)** | Production deployment start | Production deploy and **regression**; **go-live** once third parties (wallets, CDN, etc.) are ready. |
| **25 Dec (target)** | V2.1 quality gate | Finish validation and fixes; V2.1 meets **launch-ready** bar (aligned with production deployment). |

> **Note:** V2.0 is largely launch-ready; market-maker adaptation is still in flight. V2.1 targets **25 Dec** for sign-off, aligned with starting production deployment so the group can read the path as: joint validation → production verification → public launch.

### Group coordination and launch flow (diagrams)

How **engineering, market makers, business, wallets, and CDN/security** work together across the three environments.

```mermaid
flowchart TB
  subgraph Eng_QA
    DEV[Engineering / QA]
    TEST[(Test env<br/>from 1 Nov)]
    DEV --> TEST
    TEST -->|Fixes and sign-off| DEV
  end

  subgraph Pre_release
    PRE[(Testnet pre-release<br/>12 Dec)]
    MM[Market makers<br/>strategy and API]
    OPS[Business / Ops<br/>production-like config]
    TEST -->|Stable build| PRE
    PRE --> MM
    PRE --> OPS
  end

  subgraph Production
    COBO[Cobo MPC wallet<br/>config from 4 Dec]
    PRIVY[Privy production wallets]
    CDN[CDN / security vendors<br/>payment and setup]
    PROD[(Production<br/>deploy from ~25 Dec)]
    LIVE[Public launch]
    COBO --> PROD
    PRIVY --> PROD
    CDN --> PROD
    PRE -->|Release candidate| PROD
    PROD -->|Vendors ready + regression pass| LIVE
  end

  subgraph Versions
    V20[V2.0 core<br/>launch-ready<br/>MM adaptation ongoing]
    V21[V2.1 growth/ops<br/>target 25 Dec]
    V20 -.-> V21
  end
```

```mermaid
timeline
  title Launch timeline (group view)
  section November
    Test deploy and iteration : Engineering QA and fixes
  section Early December
    Production wallet and infra : Cobo Privy CDN vendors
  section Mid December
    Testnet pre-release : MM strategy validation business pre-config
  section Late December
    Production and go-live : Deploy and regression from 25 Dec vendors then launch
```

---

## 3. Demo link

- **Pre-release (Testnet):** https://testnet.forx-test.finance/

---

## Appendix: three talking points

1. **V2.0** is the trading and asset foundation—near launch; the main gap is **market-maker strategy and system adaptation**.  
2. **V2.1** adds points, rebates, campaigns, messaging, and related ops—target **25 Dec** for validation and launch readiness.  
3. **Three environments** are sequential: internal test → Testnet with MMs and business → production after wallets and CDN are ready; production deployment starts **~25 Dec**.