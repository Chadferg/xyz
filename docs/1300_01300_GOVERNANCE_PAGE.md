# Governance Page Documentation

## Overview

The Governance section has been restructured to better organize forms and related documents by discipline/department. Forms are now located in discipline-specific subdirectories rather than a central location.

## Form Locations

Forms are now organized by discipline with the following structure:

```
client/src/pages/01300-governance/forms/              # Main forms directory
├── 01300-accounting/                               # Accounting department forms
├── 01300-finance/                                  # Finance department forms  
├── 01300-legal/                                    # Legal department forms
├── 01300-hr/                                       # Human resources forms
├── 01300-compliance/                               # Compliance forms
└── 01300-policy/                                   # Policy-related forms
```

Each discipline has its own directory containing:
- Form templates (.docx, .pdf)
- Form definitions and schemas
- Related documentation and policies
- Department-specific workflow forms

## Form Management Integration

The Governance section now includes a comprehensive **Form Management Page** that provides advanced form management capabilities:

### Features Implemented

**🎮 Form Library Tab**
- Browse and manage all organizational forms with quick access dashboard
- Integrated form creation and editing capabilities

** Template Builder Tab**
- Design reusable form templates with drag-and-drop interface
- Department-specific workflow templates

**📊 Analytics Tab**
- Form performance tracking and metrics
- Submission rate monitoring and usage analytics

### File Structure
```
client/src/pages/01300-governance/
├── 01300-form-management-page.js           # Main form management page
├── components/
│   ── 01300-form-creation-page.js          # Core form creation component
├── css/
│   └── form-management-styles.css          # Form-specific styling
└── utils/
    └── form-validation.js                   # Form validation utilities
```

## Webpack Configuration

The Governance page is included in the main webpack configuration (`client/config/webpack.config.js`). The `HtmlWebpackPlugin` ensures the HTML file is generated in the `dist2` directory, and the `devServer.static` configuration is set up to serve these files directly.

```javascript
// client/config/webpack.config.js (Excerpt)
entry: {
  main: "./client/src/main.js", // Single entry point
  // ... other entries are now handled by the single main entry point
},
plugins: [
  // ... other plugins
  new HtmlWebpackPlugin({
    template: './client/public/pages/1300-governance/1300-governance.html', // Path to the HTML template
    filename: '1300-governance.html', // Output directly to dist2/1300-governance.html
    chunks: ['main'], // Link the 'main' bundle
  }),
  // ... HtmlWebpackPlugin for other pages
],
devServer: {
  // ... other devServer options
  historyApiFallback: false, // Disabled as pages are served directly
  static: [ // Configure static file serving with multiple directories
    {
      directory: path.resolve(__dirname, '../dist2'), // Serve files from dist2
      publicPath: '/', // Serve them under the root URL path
    },
    {
      directory: path.resolve(__dirname, '../dist2/assets'), // Serve assets from dist2/assets
      publicPath: '/assets', // Serve them under the /assets URL path
    },
  ],
  // ... proxy configuration
},
```

## Development

Run the development server using the standard command:

```bash
cd client
npm run dev
```

Access the page typically via `http://localhost:8093/pages/1300-governance/1300-governance.html`. (Note: Port might differ based on `webpack.config.js`)

## Future Improvements

1. Integrate specific governance-related modals (e.g., policy creation, compliance checks).
2. Add data fetching for governance documents/policies.
3. Implement state management for governance data if needed.
4. Refine UI/UX based on specific governance workflows.
5. Add relevant unit/integration tests.
