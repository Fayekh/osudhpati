# Osudhpati (ওষুধপাতি)

Round 1 static frontend prototype for **Osudhpati** by Team **The Hustlers** — a calm, bilingual (`EN` / `বাংলা`) medicine-lookup, pharmacy counter, and supplier coordination web application built for Bangladesh.

## Prototype Scope (Round 1)

- **Static frontend only:** All medicine entries, batch inventory, MPO return claims, Dhaka pharmacy branches, and patient hold tickets live locally in typed TypeScript files under `src/data/` and React client state (`src/context/StoreContext.tsx`).
- **No backend or external services:** There are zero `app/api/` routes, zero database clients, and zero external service calls.
- **Full Bilingual Support:** Switch between English (`EN`) and Bangla (`বাংলা`) with Bengali digit (`০–৯`) and Taka (`৳`) formatting.

## Included Views

### Home & Patient Lookup
1. **Medicine Card Grid:** Instant debounced search (150ms) across 60+ Bangladeshi brand names, generics, and Bangla spellings with progressive lazy mounting.
2. **Medicine Details & Alternatives:** Unit and full-strip prices (`৳`), common use, precautions, storage guidance, and same-generic alternatives sorted by price.
3. **Look for It Nearby (Dhaka):** Radius filter (`0.5 km`, `1 km`, `2 km`), honest verification status (`Confirmed Xm ago` / `X মিনিট আগে নিশ্চিত`), and 30-minute counter holds with pickup codes synced to Pharmacy Overview.

### Pharmacy Counter (`ফার্মেসি`)
1. **Overview:** Monthly expiry savings summary, return claims progress, real Bangladeshi MPO expiry cutoffs (`90–120d` Return Window, `60–90d` Urgent Cutoff, `<60d` Clearance Risk with `Priority Sale`), Today's Actions, and Counter QR stand card (`Counter QR` — shop-locked walk-in QR loop).
2. **Expiry Schedule:** Date strip with returnable (`90–120d` / `60–90d`) `Make Return Sheet` actions and clearance-only (`<60d`) `Priority Sale` guidance.
3. **Suppliers & Restock:** Manufacturer-grouped **MPO Return Sheet** (`Export PDF / Share to MPO`) for direct rep handoff without requiring big pharma logins, low-stock orders, and monthly loss comparison chart.
4. **Medicine Register:** Searchable DGDA log for scanned challans, batch numbers, expiry dates, and antibiotics with print sheet and CSV export.

### Supplier Desk (`সাপ্লায়ার`)
- Toggle between **`Mid-Tier Distributor`** and **`Wholesale Hub`** across generic Dhaka service zones (`Zone A`, `Zone B`, `Zone C`) with 2×2 bento cards and detail modals for **Return Claims**, **Restock Orders**, **Area Shortages**, and **Today's Route**.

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
