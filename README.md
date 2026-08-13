# LeadGenai

A lead capture and email tracking system built with Node.js.

## Overview

LeadGenai exposes a public lead form that captures inquiries, classifies each lead by category and priority, sends an automated confirmation email through Ethereal (test SMTP), and tracks email opens and link clicks. Leads and events are persisted as JSON files, and a dashboard reports delivery and engagement statistics. No database or paid email service is required to run it.

## Features

- Lead capture form with client-side validation
- Keyword-based lead classification (category and priority)
- Automated confirmation emails via Ethereal test SMTP
- Email open tracking (tracking pixel) and click tracking
- Dashboard with totals, open rate, and click rate
- JSON-file persistence
- In-progress Streamlit implementation with storage, tracking, and email modules (`streamlit_app/`)

## Tech Stack

- Node.js with Express
- Nodemailer (Ethereal test SMTP)
- Vanilla HTML/CSS/JS frontend
- Streamlit, pandas, plotly (experimental variant)

## Quick Start

```bash
npm install
npm start
```

- Lead form: http://localhost:3000
- Dashboard: http://localhost:3000/dashboard
- Ethereal email preview URLs are printed to the terminal

## API

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/leads` | POST | Submit a lead (name, email, requirement) |
| `/api/leads` | GET | List all leads |
| `/api/stats` | GET | Summary stats with open/click rates |
| `/api/track/open?lead_id=` | GET | Open-tracking pixel |
| `/api/track/click?lead_id=&url=` | GET | Click-tracking redirect |
| `/api/ethereal` | GET | Ethereal inbox URL |

## License

MIT — see [LICENSE](LICENSE).
