# Datawiz - AI-Powered Dashboard Generator

<div align="center">
  <h3>Transform your data into interactive dashboards with AI</h3>
  <p>Upload datasets, describe your visualization needs, and let AI create beautiful, interactive dashboards instantly.</p>
</div>

---

## ✨ Features

- 🤖 **AI-Driven Dashboard Generation** - Describe your visualization needs in natural language and let AI generate interactive dashboards
- 📊 **Interactive Charts** - Bar, Line, Pie, Area, and Combo charts with drill-down capabilities
- 📁 **File Upload Support** - Upload CSV or Excel files for automatic analysis and visualization
- 🔐 **Role-Based Access Control** - Admin, Manager, and Viewer roles with different permission levels
- 🎯 **Cross-Filtering** - Click on chart elements to filter data across all visualizations
- 📑 **Export Options** - Export dashboards as PDF reports or JSON configurations
- 🎨 **Customizable Themes** - Choose from multiple color themes (Indigo, Rose, Emerald, Amber, etc.)
- 💬 **AI Chat Interface** - Refine your dashboards through natural conversation
- 🖼️ **Canvas Editor** - Create custom dashboard layouts with drag-and-drop
- 📱 **Responsive Design** - Works seamlessly on desktop and mobile devices

---

## 🚀 Quick Start

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- Google Gemini API Key (or Mistral AI API Key)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/rithvick18/datawiz.git
   cd datawiz
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   
   Copy `.env.example` to `.env.local` in the root directory and replace the placeholders for your provider.
   ```env
   GEMINI_API_KEY=your_gemini_api_key_here
   MISTRAL_API_KEY=your_mistral_api_key_here
   ```
   
   To get your API keys:
   - [Google Gemini API Key](https://makersuite.google.com/app/apikey)
   - [Mistral AI API Key](https://console.mistral.ai/)

4. **Run the development server**
   ```bash
   npm run dev
   ```

5. **Open your browser**
   
   Navigate to `http://localhost:5173`

---

## 📖 Usage

### Creating a Dashboard

1. **Login with your preferred role** (Admin, Manager, or Viewer)
2. **Enter a natural language prompt** describing the dashboard you want
   - Example: "Retail Sales Performance 2024 by Region"
   - Example: "SaaS Monthly Recurring Revenue & Churn Analysis"
3. **Or upload a dataset** (CSV/Excel) and let AI analyze it automatically
4. **Interact with your dashboard**:
   - Click on chart elements to drill down into data
   - Use cross-filtering to focus on specific categories
   - Chat with AI to refine your visualizations
5. **Export your dashboard** as PDF or JSON

### Role-Based Permissions

- **Admin**: Full access to all features, data export, and configuration
- **Manager**: Can view and interact with dashboards, limited export options
- **Viewer**: Read-only access to dashboards, no export capabilities

### Canvas Editor

Switch to Canvas mode to create custom dashboard layouts:
- Drag and drop charts and KPIs
- Arrange components in custom layouts
- Save and share your custom designs

---

## 🛠️ Tech Stack

### Frontend Framework
- **React 19.2.3** - UI library
- **TypeScript 5.8.2** - Type safety
- **Vite 6.2.0** - Build tool and dev server

### Styling
- **TailwindCSS 4.1.18** - Utility-first CSS framework
- **PostCSS & Autoprefixer** - CSS processing

### Data Visualization
- **Recharts 3.6.0** - Charting library (Bar, Line, Pie, Area, Combo charts)

### AI Integration
- **@google/genai 1.34.0** - Google Gemini AI SDK
- **@mistralai/mistralai 1.11.0** - Mistral AI SDK (alternative)

### Data Processing
- **PapaParse 5.4.1** - CSV parsing
- **XLSX 0.18.5** - Excel file parsing

### Export & Utilities
- **jsPDF 2.5.1** - PDF generation
- **html2canvas 1.4.1** - HTML to canvas capture
- **Lucide React 0.561.0** - Icon library

---

## 📂 Project Structure

```
datawiz/
├── components/              # React UI components
│   ├── CanvasPage.tsx      # Custom layout canvas editor
│   ├── ChartWidget.tsx     # Recharts wrapper component
│   ├── ChatPanel.tsx        # AI chat interface
│   ├── DrillDownModal.tsx   # Data drill-down modal
│   ├── KPICard.tsx          # KPI display cards
│   ├── LoginScreen.tsx      # Authentication UI
│   ├── Sidebar.tsx          # Navigation sidebar
│   └── ...
├── services/                # API services
│   └── geminiService.ts     # AI service integration
├── utils/                   # Utility functions
│   └── analytics.ts         # Data processing utilities
├── App.tsx                  # Main application component
├── types.ts                 # TypeScript type definitions
├── index.html               # HTML template
├── vite.config.ts           # Vite configuration
├── tailwind.config.js       # TailwindCSS configuration
└── package.json             # Project dependencies
```

---

## 🔧 Available Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start development server with hot reload |
| `npm run build` | Build for production |
| `npm run preview` | Preview production build locally |

---

## 🌐 Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Import project in [Vercel](https://vercel.com)
3. Add environment variables in Vercel dashboard
4. Deploy

### Other Platforms

This project can be deployed to any platform that supports static sites:
- Netlify
- GitHub Pages
- AWS S3 + CloudFront
- Cloudflare Pages

---

## 📝 Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `GEMINI_API_KEY` | Google Gemini API key for AI features | Yes |
| `MISTRAL_API_KEY` | Mistral AI API key (alternative) | No |

---

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

---

## 📄 License

This project is private and proprietary.

---

## 📧 Contact

- **Author**: Rithvick
- **GitHub**: [@rithvick18](https://github.com/rithvick18)
- **Repository**: [datawiz](https://github.com/rithvick18/datawiz)

---

<div align="center">
  <p>Built with ❤️ using React, TypeScript, and AI</p>
</div>
