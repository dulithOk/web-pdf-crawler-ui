# CrawlFlow — Multi-Source Web & PDF Crawler UI

A production-grade enterprise SaaS demo UI built with Next.js 14, Tailwind CSS, and Sonner.

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Styling**: Tailwind CSS
- **Notifications**: Sonner (toast)
- **Icons**: Lucide React
- **Font**: DM Sans + DM Mono (Google Fonts)

## Features

### Authentication
- Professional enterprise login page
- Form validation with error messages
- Demo credentials hint (admin@crawlflow.io / demo1234)
- Loading states and Sonner toast on success/failure

### Dashboard
- Sidebar navigation with system health widget
- Overview stats cards
- Recent jobs activity feed
- Quick actions panel
- Performance metrics

### Crawler Feature
- **4 crawl modes**: Single URL, Multiple URLs, Full Domain, PDF Upload
- Domain scanning simulation with live URL discovery feed
- Real-time animated progress bars per job
- Status badges: Pending → Crawling → Completed / Failed
- Expandable job cards with metadata
- PDF drag-and-drop upload with processing simulation
- Toast notifications on completion

### Crawled Data View
- Sortable, filterable, searchable table
- Type and status filters
- Row selection with bulk export
- Pagination
- Copy URL / View actions

### Settings
- Profile management
- API key management
- Crawler configuration
- Notification preferences with toggles
- Security settings

## Setup

```bash
# Install dependencies
npm install

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Demo Login

```
Email: admin@crawlflow.io
Password: demo1234
```

## Project Structure

```
app/
  login/           # Authentication page
  dashboard/
    page.tsx       # Overview / Home
    layout.tsx     # Sidebar + topbar layout
    crawler/       # Crawler feature
    data/          # Crawled data table
    settings/      # Configuration
```
