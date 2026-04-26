# DataWiz - Technology Stack & Library Documentation

> **Last Updated:** December 31, 2024  
> **Version:** 0.0.0  
> **Application Name:** DataWiz - AI-Powered Dashboard Generator

---

## 📋 Table of Contents

1. [Project Overview](#project-overview)
2. [Core Technologies](#core-technologies)
3. [Dependencies](#dependencies)
4. [Dev Dependencies](#dev-dependencies)
5. [Project Structure](#project-structure)
6. [Scripts](#scripts)

---

## 🎯 Project Overview

**DataWiz** is an AI-powered data visualization and dashboard generation platform. It allows users to upload datasets (CSV/Excel), describe their visualization needs in natural language, and automatically generates interactive dashboards with charts, KPIs, and analytics using AI (Google Gemini/Mistral AI).

### Key Features
- 🤖 AI-driven dashboard generation from natural language prompts
- 📊 Interactive chart widgets with drill-down capabilities
- 📁 CSV & Excel file upload and parsing
- 🔐 Role-based access control (Admin, Manager, Viewer)
- 📑 PDF & JSON export functionality
- 🎨 Customizable themes
- 💬 AI chat interface for refining dashboards
- 🖼️ Canvas page for custom layouts

---

## 🔧 Core Technologies

| Technology | Version | Purpose |
|------------|---------|---------|
| **React** | 19.2.3 | Frontend UI library |
| **TypeScript** | ~5.8.2 | Static type checking |
| **Vite** | ^6.2.0 | Build tool & dev server |
| **TailwindCSS** | ^4.1.18 | Utility-first CSS framework |

---

## 📦 Dependencies

### AI & API Services

#### `@google/genai` - ^1.34.0
**Google Generative AI SDK**

The official Google Generative AI client library for JavaScript/TypeScript. This library provides access to Google's Gemini family of AI models.

**Purpose in DataWiz:**
- Powers the AI-driven dashboard generation
- Analyzes uploaded datasets and generates chart configurations
- Provides natural language understanding for user prompts
- Generates intelligent responses in the chat interface

**Key Usage:**
- Used in `services/geminiService.ts` to call the Gemini API
- Generates `DashboardData` configurations including KPIs, charts, and descriptions

---

#### `@mistralai/mistralai` - ^1.11.0
**Mistral AI SDK**

The official Mistral AI client library. Mistral AI provides powerful open-weight language models.

**Purpose in DataWiz:**
- Alternative AI provider for dashboard generation
- Can be used when Gemini API is unavailable
- Provides similar natural language processing capabilities

---

### Styling & CSS

#### `tailwindcss` - ^4.1.18
**Utility-First CSS Framework**

TailwindCSS is a highly customizable, low-level CSS framework that provides utility classes for rapid UI development.

**Purpose in DataWiz:**
- Primary styling solution for the entire application
- Provides responsive design utilities
- Enables dark theme implementation
- Creates consistent UI components with minimal custom CSS

**Configuration Files:**
- `tailwind.config.js` - Tailwind configuration
- `postcss.config.cjs` - PostCSS integration

---

#### `@tailwindcss/postcss` - ^4.1.18
**TailwindCSS PostCSS Plugin**

The official PostCSS plugin for TailwindCSS v4.

**Purpose in DataWiz:**
- Integrates TailwindCSS with the PostCSS build pipeline
- Processes Tailwind directives and utility classes
- Enables just-in-time (JIT) compilation of CSS

---

#### `autoprefixer` - ^10.4.23
**CSS Vendor Prefix Automation**

Autoprefixer is a PostCSS plugin that parses CSS and adds vendor prefixes automatically.

**Purpose in DataWiz:**
- Ensures cross-browser CSS compatibility
- Automatically adds `-webkit-`, `-moz-`, `-ms-` prefixes
- Reduces manual CSS maintenance

---

#### `postcss` - ^8.4.47
**CSS Transformation Tool**

PostCSS is a tool for transforming CSS with JavaScript plugins.

**Purpose in DataWiz:**
- Powers the CSS build pipeline
- Integrates TailwindCSS and Autoprefixer
- Enables modern CSS transformations

---

### Data Visualization

#### `recharts` - ^3.6.0
**React Charting Library**

Recharts is a composable charting library built with React components. It's built on top of D3.js and provides declarative chart components.

**Purpose in DataWiz:**
- Renders all chart types in the dashboard:
  - 📊 Bar Charts
  - 📈 Line Charts
  - 🥧 Pie Charts
  - 📉 Area Charts
  - 📊 Combo Charts (Bar + Line)
- Provides interactive chart features (tooltips, legends, click events)
- Enables drill-down and cross-filtering functionality

**Key Components Used:**
- `BarChart`, `Bar`
- `LineChart`, `Line`
- `PieChart`, `Pie`, `Cell`
- `AreaChart`, `Area`
- `XAxis`, `YAxis`, `Tooltip`, `Legend`
- `ResponsiveContainer`

---

### UI Components & Icons

#### `lucide-react` - ^0.561.0
**Icon Library**

Lucide is a beautifully crafted open-source icon library. `lucide-react` provides React components for each icon.

**Purpose in DataWiz:**
- Provides all UI icons throughout the application
- Consistent icon styling and sizing
- Tree-shakable for optimal bundle size

**Icons Used:**
- `LayoutDashboard` - Dashboard icon
- `Sparkles` - AI/Magic icon
- `Loader2` - Loading spinner
- `UploadCloud` - File upload
- `FileJson`, `FileText`, `FileSpreadsheet` - Export icons
- `Filter` - Cross-filter indicator
- `Users`, `Shield`, `ShieldAlert`, `ShieldCheck` - Role icons
- `Menu`, `LogOut`, `History`, `LayoutGrid` - Navigation icons
- `X`, `RefreshCcw`, `Share2` - Action icons

---

### Data Parsing & File Handling

#### `papaparse` - 5.4.1
**CSV Parser**

Papa Parse is the fastest in-browser CSV parser for JavaScript. It handles large files efficiently with streaming support.

**Purpose in DataWiz:**
- Parses uploaded CSV files
- Converts CSV data to JavaScript objects
- Handles headers and data type detection automatically

**Key Features Used:**
- `header: true` - First row as headers
- `dynamicTyping: true` - Auto-detect number/boolean types
- `skipEmptyLines: true` - Clean data handling

---

#### `xlsx` - 0.18.5
**Excel File Parser (SheetJS)**

SheetJS is a comprehensive spreadsheet parser and writer. It supports both `.xlsx` and `.xls` formats.

**Purpose in DataWiz:**
- Parses uploaded Excel files (.xlsx, .xls)
- Converts spreadsheet data to JSON format
- Supports multiple sheet workbooks

**Key Functions Used:**
- `XLSX.read()` - Read binary Excel data
- `XLSX.utils.sheet_to_json()` - Convert sheet to JSON array

---

### Export & Document Generation

#### `jspdf` - ^2.5.1
**PDF Generation Library**

jsPDF is a client-side JavaScript PDF generation library. It creates PDF documents directly in the browser.

**Purpose in DataWiz:**
- Generates PDF reports from dashboards
- Creates downloadable PDF exports
- Landscape A4 format output

**Key Features Used:**
- Landscape orientation for dashboard layout
- Image embedding (from canvas capture)
- Custom page sizing

---

#### `html2canvas` - ^1.4.1
**HTML to Canvas Screenshot**

html2canvas allows you to take "screenshots" of web pages or parts of it directly in the browser.

**Purpose in DataWiz:**
- Captures the dashboard DOM as an image
- Creates visual representations for PDF export
- Maintains styling and chart rendering

**Key Options Used:**
- `scale: 2` - High resolution capture
- `backgroundColor: '#0f172a'` - Dark theme background
- `useCORS: true` - Cross-origin image support

---

## 🛠️ Dev Dependencies

#### `vite` - ^6.2.0
**Next-Generation Build Tool**

Vite is a modern frontend build tool that provides fast development server and optimized production builds.

**Purpose in DataWiz:**
- Development server with hot module replacement (HMR)
- Fast cold start and instant updates
- Optimized production bundling
- Native ES modules support

**Configuration:** `vite.config.ts`

---

#### `@vitejs/plugin-react` - ^5.0.0
**Vite React Plugin**

Official Vite plugin for React applications.

**Purpose in DataWiz:**
- Enables React Fast Refresh for development
- Transforms JSX/TSX files
- Provides React-specific optimizations

---

#### `typescript` - ~5.8.2
**TypeScript Compiler**

TypeScript is a typed superset of JavaScript that compiles to plain JavaScript.

**Purpose in DataWiz:**
- Static type checking across the codebase
- Enhanced IDE support and autocompletion
- Catches errors at compile time
- Type definitions for all components and services

**Configuration:** `tsconfig.json`

---

#### `@types/node` - ^22.14.0
**Node.js Type Definitions**

TypeScript type definitions for Node.js runtime.

**Purpose in DataWiz:**
- Provides types for Node.js APIs
- Enables TypeScript support for build tooling
- Required for `vite.config.ts` type checking

---

## 📂 Project Structure

```
datawiz/
├── 📁 components/           # React UI components
│   ├── CanvasBuilderItem.tsx
│   ├── CanvasChartItem.tsx
│   ├── CanvasPage.tsx       # Custom layout canvas
│   ├── ChartWidget.tsx      # Recharts wrapper component
│   ├── ChatPanel.tsx        # AI chat interface
│   ├── DrillDownModal.tsx   # Data drill-down modal
│   ├── FeedbackWidget.tsx   # User feedback component
│   ├── IntroPage.tsx        # Landing/intro page
│   ├── KPICard.tsx          # KPI display cards
│   ├── LoginScreen.tsx      # Authentication UI
│   └── Sidebar.tsx          # Navigation sidebar
│
├── 📁 services/             # API services
│   └── geminiService.ts     # AI service integration
│
├── 📁 utils/                # Utility functions
│   └── analytics.ts         # Data processing utilities
│
├── 📁 src/                  # Additional source files
│
├── 📁 public/               # Static assets
│
├── App.tsx                  # Main application component
├── index.tsx                # Application entry point
├── types.ts                 # TypeScript type definitions
├── index.html               # HTML template
├── vite.config.ts           # Vite configuration
├── tailwind.config.js       # TailwindCSS configuration
├── postcss.config.cjs       # PostCSS configuration
├── tsconfig.json            # TypeScript configuration
├── package.json             # Project dependencies
└── .env.local               # Environment variables (API keys)
```

---

## 📜 Scripts

| Script | Command | Description |
|--------|---------|-------------|
| **dev** | `npm run dev` | Starts Vite development server with HMR |
| **build** | `npm run build` | Creates optimized production build |
| **preview** | `npm run preview` | Previews the production build locally |

---

## 🔑 Environment Variables

Create a `.env.local` file with the following:

```env
GEMINI_API_KEY=your_gemini_api_key_here
MISTRAL_API_KEY=your_mistral_api_key_here
```

---

## 📊 Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                      User Interface                         │
│  ┌─────────┐ ┌──────────┐ ┌───────────┐ ┌───────────────┐  │
│  │IntroPage│ │LoginPage │ │ Dashboard │ │  CanvasPage   │  │
│  └─────────┘ └──────────┘ └───────────┘ └───────────────┘  │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                    Application Layer                        │
│  ┌─────────────────────────────────────────────────────┐   │
│  │                    App.tsx                           │   │
│  │  • State Management (useState, useEffect)            │   │
│  │  • File Upload Handling (PapaParse, XLSX)           │   │
│  │  • Export (jsPDF, html2canvas)                      │   │
│  │  • Role-Based Security                              │   │
│  └─────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                     Service Layer                           │
│  ┌─────────────────────────────────────────────────────┐   │
│  │               geminiService.ts                       │   │
│  │  • AI Integration (Gemini/Mistral)                  │   │
│  │  • Dashboard Config Generation                      │   │
│  │  • Natural Language Processing                      │   │
│  └─────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                    Visualization                            │
│  ┌─────────────────────────────────────────────────────┐   │
│  │                  Recharts                            │   │
│  │  • Bar, Line, Pie, Area, Combo Charts               │   │
│  │  • Interactive Tooltips & Legends                   │   │
│  │  • Cross-filtering & Drill-down                     │   │
│  └─────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

---

## 🚀 Getting Started

1. **Install Dependencies:**
   ```bash
   npm install
   ```

2. **Configure Environment:**
   ```bash
   # Create .env.local and add your API key
   GEMINI_API_KEY=your_api_key_here
   ```

3. **Run Development Server:**
   ```bash
   npm run dev
   ```

4. **Build for Production:**
   ```bash
   npm run build
   ```

---

## 📄 License

This project is private and proprietary.

---

*Generated by DataWiz Documentation System*
