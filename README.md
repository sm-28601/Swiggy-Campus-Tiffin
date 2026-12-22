# Swiggy Campus Tiffin (concept prototype)

Student entry for the Swiggy Food for Thought Challenge 2.0. Not an official Swiggy product. No real payments.

    npm install
    npm run images        # recommended once: saves the food photos locally so the demo works offline
    npm run dev           # http://localhost:5173
    npm test              # cut-off, khata, container and refund rules
    npm run build         # dist/ for Vercel or Netlify (rewrites included)
    npm run build:single  # dist-single/index.html, one file

Needs Node 20.19+ or 22.12+.

## Two-minute demo

1. **Get Started**, then **Verify and continue** (details are pre-filled).
2. Overview: **Skip Lunch**. The balance goes from ₹2,500 to ₹2,605.
3. Click the **clock** in the top bar and pick **12:15 PM**. Lunch locks, dinner stays open.
4. Order Tracking: **Advance Demo Status** until Collected. Meals go from 18 to 19.
5. Tiffin Return: **Scan QR code** for TIFFIN-BIT-001.
6. Sahayak: **I skipped dinner. Suggest something under ₹100.**
7. Profile menu, **Kitchen**: edit a dish, publish it, then switch back to **Student**.
8. Business Analytics. To start again: Settings, **Reset Demo Data**.

## Where things are

| File | What it holds |
|---|---|
| `src/state/reducer.js` | All business rules, as pure functions |
| `src/lib/time.js` | Cut-offs, delivery times, batch stages |
| `src/data/catalog.js` | Plans, kitchens, dishes, AI suggestions |
| `src/data/economics.js`, `src/data/pilot.js` | Pitch-deck economics; illustrative pilot figures |
| `src/lib/assistant.js` | Sahayak. Add a Gemini or Groq provider here, called through your own backend so the API key stays private |

## Rules the demo follows

- A meal is charged at the 8:00 AM drop. Skipping today's meal credits it back; skipping a future meal is never charged.
- The batch stage follows the demo clock, so moving the clock back rewinds the day.
- Sundays are off. A month is estimated as 26 serving days.
