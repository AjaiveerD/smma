# SMMA Cold Email Automation Platform

A comprehensive tool for Social Media Marketing Agencies to automate their cold outreach using AI-powered personalization and multi-step sequences.

## Features

- **Lead Sourcing:** Search for leads via Apollo.io integration (Title, Industry, Location).
- **AI Personalization:** Automatically generate unique opening lines for each lead using OpenAI.
- **Campaign Sequences:** Create multi-step email campaigns with automated follow-ups and custom delays.
- **Performance Tracking:** Monitor email opens and clicks via Resend webhooks.
- **Compliance:** Automated unsubscribe links included in every email.
- **Dashboard:** Unified view for managing leads, campaigns, and tracking results.

## Tech Stack

- **Framework:** Next.js 14 (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **Database:** SQLite with Prisma ORM
- **Email:** Resend
- **AI:** OpenAI GPT-4
- **Lead Data:** Apollo.io

## Getting Started

### 1. Prerequisites

- Node.js 18+ installed.
- VS Code (recommended) or any terminal.

### 2. Installation

Clone the repository and install dependencies:

```bash
npm install
```

### 3. Environment Setup

1. Copy the example environment file:
   ```bash
   cp .env.example .env
   ```
2. Open `.env` and fill in your API keys:
   - `JWT_SECRET`: A random string for session security.
   - `APOLLO_API_KEY`: From your Apollo.io settings.
   - `OPENAI_API_KEY`: From your OpenAI dashboard.
   - `RESEND_API_KEY`: From your Resend dashboard.
   - `FROM_EMAIL`: The verified email address or domain in your Resend account.

### 4. Database Initialization

Run the following command to set up your local SQLite database:

```bash
npx prisma db push
```

### 5. Running the Application

Start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Usage

1. **Login/Register:** The first time you visit, enter an email and password to create your account.
2. **Find Leads:** Go to the "Leads" tab, enter search criteria (e.g., "Founder" in "Marketing"), and import leads.
3. **Personalize:** Use the "Personalize" feature on the leads list to generate AI opening lines.
4. **Create Campaign:** Go to "Campaigns", create a new one, add your sequence steps (Subject/Body), and assign leads.
5. **Run Campaign:** Click "Run" to begin the automation.

---

*Note: Ensure your Resend account is out of "Sandbox" mode to send emails to external addresses, or add your test emails as verified recipients.*
