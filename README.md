# Project Antigravity Dashboard

A modern, clean SaaS-style dashboard built with React and Tailwind CSS to visualize sales data.

## 🚀 Features

- **KPI Cards**: Real-time performance metrics for:
  - Total Revenue
  - Total Orders
  - Total Profit (calculated as Revenue - Cost)
  - Average Order Value (AOV)
- **Trend Indicators**: Visual indicators showing performance trends with up/down arrows.
- **Data Table**: A comprehensive, sortable-ready table showing detailed transaction data including dates, products, channels, and customer metrics.
- **Modern UI**: A premium SaaS aesthetic featuring:
  - Responsive layout
  - Smooth Framer Motion animations
  - Lucide icons for high-quality visuals
  - Glassmorphism-inspired hover effects

## 🛠️ Tech Stack

- **Frontend**: React 19
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **Animations**: Framer Motion
- **Icons**: Lucide React
- **Data Parsing**: PapaParse (CSV)

## 📁 Project Structure

```text
├── public/                 # Static assets
│   └── data/               # Dashboard data source
│       └── sales_data.csv  # Core metrics CSV
├── src/                    # Source code
│   ├── App.jsx             # Main dashboard logic & components
│   ├── index.css           # Global styles and Tailwind directives
│   └── main.jsx            # React entry point
├── package.json            # Dependencies and scripts
├── tailwind.config.js      # Tailwind configuration
└── vite.config.js          # Vite configuration
```

## ⚙️ Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (latest LTS recommended)
- [npm](https://www.npmjs.com/) (installed with Node.js)

### Installation

1.  Clone the repository or navigate to the project directory.
2.  Install the dependencies:
    ```bash
    npm install
    ```

### Running Locally

To start the development server:
```bash
npm run dev
```
Once started, open your browser to `http://localhost:5173`.

### Connecting Supabase (Real Database)

This dashboard is pre-configured to read from a local CSV by default, but is fully ready to connect to Supabase whenever you're ready.

**Step 1. Create a Supabase Project:**
- Go to [Supabase](https://supabase.com/).
- Create a new project.

**Step 2. Set up the Database Table:**
In the Supabase SQL Editor, create the `sales_data` table by running this SQL snippet:

```sql
CREATE TABLE sales_data (
  id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
  date date NOT NULL,
  product text NOT NULL,
  channel text NOT NULL,
  orders integer DEFAULT 0,
  revenue numeric DEFAULT 0,
  cost numeric DEFAULT 0,
  visitors integer DEFAULT 0,
  customers integer DEFAULT 0
);
```

**Step 3. Import your Data:**
- Go to the **Table Editor** in Supabase and select the `sales_data` table.
- Click **Insert > Import Data from CSV** and upload your local `sales_data.csv`.

**Step 4. Connect the App:**
- Go to **Project Settings > API** to get your URL and Anon Key.
- In your local `.env` file, add your credentials and set the `VITE_DATA_SOURCE`:

```env
VITE_DATA_SOURCE=supabase
VITE_SUPABASE_URL=your_project_url
VITE_SUPABASE_ANON_KEY=your_anon_key
VITE_GEMINI_API_KEY=your_gemini_key
```

**Step 5. Refresh:**
- Restart your development server (`npm run dev`).
- The dashboard will now serve data directly from Supabase!

### Building for Production

To create a production build in the `dist/` directory:
```bash
npm run build
```

## 📊 Data Source

The dashboard populates its data from `public/data/sales_data.csv`. To update the dashboard metrics, simply replace or edit this CSV file. The application will automatically recalculate all KPIs and update the table upon the next load.

---
*Built with ❤️ by Project Antigravity*
