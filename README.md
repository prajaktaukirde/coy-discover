# Coy Discover

Standalone Part B assignment built with React, Express and SQLite. Home introduces the demo and links to Discover, which includes one-card browsing and a mutual matches view.

## Run locally

Requires Node.js 24 or newer.

    npm install
    npm run build
    npm start

Open http://localhost:3000. Use the Like and Pass buttons or drag the card horizontally on a touch screen. Some mock profiles already like the demo user. Like the first few profiles to see the match dialog.

Run the API integration test with `npm test`.

## API

| Method and path | Response |
| --- | --- |
| GET /feed | Public profile fields for profiles the demo user has never swiped on |
| POST /swipe | Accepts numeric `profileId` and `decision` of `like` or `pass`. Returns `createdMatch` and a `match` only once the interest is mutual. |
| GET /matches | Public profile fields for mutual matches |

SQLite stores each profile decision once. Same-decision retries preserve the original swipe and do not report a second match creation. Changing a recorded decision returns 409. Incoming likes are mock inputs held on the server. By default the database is created at `data/swipes.sqlite`. Set `COY_DB` to a different file for a fresh demo.

Profile photos use the 20 local images in `images/`. A few photos are reused across the 30 mock profiles. The card falls back to profile initials if an image cannot load.

## Hosted demo

Vercel routes the same endpoints to an Express function. The hosted demo uses per-browser HTTP-only cookies for mock swipe decisions, so the feed and mutual matches survive refreshes without a shared database. Clearing the site's cookies resets that browser's demo. Local runs use SQLite.
