# OpsPilot Support

**Tagline:** *Support Smarter. Resolve Faster.*

Project 2 of the **OpsPilot Automations** ecosystem — a standalone, independently deployable Customer Support Automation SaaS platform built with Next.js App Router, React, TypeScript, Tailwind CSS, Lucide React, and Recharts.

## Features

- **Support Overview Dashboard**: Real-time KPIs and Recharts visualizations calculated dynamically from stored tickets.
- **Ticket Management**: Full CRUD, search, multi-filter, sorting, pagination, bulk status/assignment actions, CSV export, public replies vs. internal notes, follow-up tasks, and Demo CSAT ratings.
- **Shared Support Inbox**: Intercom-inspired 3-panel layout with folders, conversation list, reply composer, and customer/ticket sidebar.
- **Simulated AI Support Assistant**: Ticket classification (category, priority, sentiment, intent), KB-aware reply suggestions with tone controls (Professional, Friendly, Concise, Apologetic), and conversation summaries. Clearly labelled as Simulated AI when no external API key is connected.
- **Visual Automation Studio**: Interactive node-based workflow canvas with zoom controls, deterministic rule engine, Test/Run execution, and execution history logs.
- **Customer Directory**: Full customer profiles, ticket history, deduplication by normalized email, and CSV import/export.
- **SLA Management**: Priority-based first-response and resolution targets, business hours configuration, and live at-risk/breached tracking.
- **Knowledge Base**: Searchable articles with categories, publish/draft controls, and AI reply integration.
- **Team Management (RBAC)**: Role-based access controls (Owner, Admin, Supervisor, Support Agent, Read-only Analyst) with live role switching.
- **Reports & Analytics**: Date-range filters, 12+ support metrics, charts, and CSV report export.
- **Notification Center & Settings**: Event-driven in-app notifications, Light/Dark mode toggle, JSON backup/restore, and Reset Demo Data.
- **Demo Customer Portal**: Customer-facing ticket submission and reference-based status lookup.

## Local Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Deploy to Vercel

1. Push this folder to a new GitHub repository (e.g., `opspilot-support`).
2. Go to [vercel.com/new](https://vercel.com/new) and import the `opspilot-support` repository.
3. Keep the default **Next.js** framework preset and click **Deploy**.
4. Once deployed (e.g., `https://opspilot-support.vercel.app/`), connect the **Customer Support Automation** card on your OpsPilot Automations parent website to this URL.

## Real vs. Simulated Integrations

- **Real (Client-side / Local)**: Full CRUD persistence via `localStorage`, deterministic Automation Engine, SLA deadline calculations, CSV import/export, JSON backup/restore, RBAC UI enforcement.
- **Simulated (Demo Mode)**: AI Reply Suggestions & Classification, external email/chat/WhatsApp delivery, and customer-facing CSAT email surveys. Ready to connect to server-side API routes and PostgreSQL/Supabase in production.
