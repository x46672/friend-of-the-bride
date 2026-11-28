# Friend of the Bride

**Life is better invited.**

A responsive marketplace prototype for discovering weddings, requesting invitations, publishing wedding listings, and reviewing guest requests. Designed with a clean Airbnb-inspired marketplace structure and a distinctive **Something Blue, Something Bold** identity.

## Run locally

Open `index.html` in a modern browser. No build step or API keys are required.

For a local web server, run `python3 -m http.server 8000` in the repository directory and visit `http://localhost:8000`.

## Prototype features

- Browse sample wedding listings.
- Filter by destination, month, guest quantity, and wedding style.
- Open wedding detail pages with a gallery, example itinerary, and dynamic seat subtotals.
- Send invitation requests with an introduction to the couple.
- Create additional wedding listings using the host form.
- Review, approve, or decline guest requests in the host dashboard.
- Persist listings and requests in the **same browser** through `localStorage`.

## Visual system

- Wedding blue: `#547CA8`
- Powder blue: `#DCE9F5`
- Hot pink: `#E60070`
- Midnight blue: `#243344`
- White: `#FFFFFF`

## Important limitations

**This is not yet a real booking service.** All initial listings, prices, and itineraries are fictional demonstration content. New listings and requests are stored only in the browser where they were entered. There are no user accounts, shared database, email notifications, identity checks, payments, refunds, or actual invitation issuance. The host dashboard is accessible to anyone with the demo. Do not enter real personal or payment information.

Photographs are externally hosted illustrative imagery. Replace them with licensed or host-authorized photos before launch.

## Proposed production roadmap

1. Authentication and bride/guest roles.
2. PostgreSQL database and server-side listing/request APIs.
3. Host ownership, permissions, invitation approvals and email notifications.
4. Seat inventory holds, race-condition-safe booking flow and cancellations.
5. Stripe Connect payments following host acceptance, including disclosures, refunds, and payout rules.
6. Moderation, privacy policy, trust and safety, legal review, and hosting.

## Files

- `index.html`: Page markup and views.
- `styles.css`: Brand styling and responsive layout.
- `app.js`: Browser-only application state and interactions.

This codebase is a foundation for design iteration. It is not a production commerce application.
