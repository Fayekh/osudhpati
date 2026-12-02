# Osudhpati (ওষুধপাতি)

Round 1 static frontend prototype for **Osudhpati** — a calm, bilingual (`EN` / `বাংলা`) pharmacy counter and patient medicine-lookup web application built for Bangladesh.

## Prototype Scope (Round 1)

- **Static frontend only:** All medicine batches, supplier return claims, pharmacy branches (Rajshahi & Dhaka), and patient hold tickets live locally in typed TypeScript files under `src/data/` and React client state (`src/context/StoreContext.tsx`).
- **No backend or external services:** There are zero `app/api/` routes, zero database clients, and zero external service calls.
- **Full Bilingual Support:** Switch between English (`EN`) and Bangla (`বাংলা`) from the top header with full Bengali digit (`০–৯`) and Taka (`৳`) formatting.

## Included Views

### Pharmacy Counter (`ফার্মেসি`)
1. **Overview:** Monthly expiry savings summary, return claims progress bar, expiry windows (`<30d`, `30–60d`, `60–90d`), Today's Actions (shelf pulls, low-stock reorders, and 30-minute patient holds), plus a floating `+` sheet for simulated supplier challan scanning and Bangla voice stock-out.
2. **Expiry Schedule:** Horizontal date strip with active day highlight and expandable batch cards with 1-tap `Make Return Sheet`.
3. **Suppliers & Restock:** Numbered sections for Return List (`Flagged — Sent ··· Picked Up`), Low-Stock Orders, and a Monthly Loss Check SVG comparison chart.
4. **Medicine Register:** Searchable DGDA log for scanned invoices, batch numbers, expiry dates, and antibiotic entries with print preview and CSV download.

### Patient Mode (`রোগী`)
1. **Search-First Home:** 180ms debounced search across brand names, generic names, and Bangla spellings with quick recent searches.
2. **Medicine Details & Price:** Unit and full-strip prices (`৳`), common use, basic precautions, and storage notes.
3. **Same-Generic Alternatives:** Matching brands sorted from lowest to highest strip price with per-strip savings highlighted.
4. **Nearby Available Stock:** Filter open Rajshahi & Dhaka pharmacies by city and radius (`1 km`, `3 km`, `5 km`), open directions, and place a 30-minute counter hold with a live pickup code and countdown timer synced to Pharmacy Overview.

## Running Locally

Requirements: Node.js 20+ and npm.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Verification Scripts

```bash
npx tsc --noEmit
npm run lint
npm run build
```

## AI Tools Disclosure (Section 7.2)

This Round 1 prototype was built with assistance from the following AI tools:
- **Antigravity IDE** (agentic coding workspace, planning, file edits, and build/lint verification)
- **Gemini** (architecture planning, TypeScript/React/Tailwind UI implementation, and bilingual EN/BN copy authoring)

## License

Licensed under the [MIT License](./LICENSE).
