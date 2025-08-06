# CSS Architecture

## Overview

The CSS architecture is now fully based on a webpack system with CSS Modules, supporting the Single-Page Application (SPA) architecture.

## Directory Structure

```
client/src/
├── components/              # React components
│   ├── Button/
│   │   ├── index.tsx
│   │   └── Button.module.css
│   └── Modal/
│       ├── index.tsx
│       └── Modal.module.css
├── common/
│   ├── css/               # Shared CSS styles
│   │   ├── base/          # Base styles
│   │   │   ├── 0200-all-base.css
│   │   │   └── variables.css
│   │   ├── components/    # Component styles
│   │   │   ├── 0200-all-accordion.css
│   │   │   ├── 0200-all-button-styles.css
│   │   │   └── 0200-all-modal-styles.css
│   │   └── pages/         # Page-specific styles
│   │       ├── 01100-ethics/
│   │       │   └── 01100-pages-style.css
│   │       ├── 01200-finance/
│   │       │   └── 01200-pages-style.css
│   │       └── [other-pages]/
│   ├── js/                # Common JavaScript
│   │   ├── ui/            # UI utilities
│   │   └── utils/         # General utilities
│   └── assets/            # Static assets
│       └── images/
├── modules/               # Feature modules
│   └── accordion/         # Accordion module
│       ├── 00200-accordion-component.js
│       ├── 00200-accordion-manager.js
│       ├── context/
│       │   └── 00200-accordion-context.js
│       └── hooks/
│           ├── 00200-accordion-state.js
│           └── 00200-accordion-cache.js
└── pages/                 # Page components
    ├── 01100-ethics/
    │   └── components/
    │       └── 01100-ethics-page.js
    ├── 01200-finance/
    │   └── components/
    │       └── 01200-finance-page.js
    └── [other-pages]/
```

## CSS Modules

### Component Styles

```css
/* Button.module.css */
.button {
  padding: 8px 16px;
  border-radius: 4px;
  border: none;
}

.primary {
  composes: button;
  background: var(--color-primary);
  color: white;
}

.secondary {
  composes: button;
  background: var(--color-secondary);
  color: var(--color-text);
}
```

Usage in React:

```typescript
import styles from './Button.module.css';

export const Button = ({ variant = 'primary' }) => (
  <button className={styles[variant]}>
    Click me
  </button>
);
```

### CSS Module Features

1. **Local Scoping**

```css
/* Styles are automatically scoped to component */
.container {
  display: flex;
}

.title {
  font-size: 1.5rem;
}
```

2. **Composition**

```css
.base {
  padding: 1rem;
}

.special {
  composes: base;
  background: var(--color-highlight);
}
```

3. **Global Styles**

```css
:global(.utility-class) {
  /* Available globally */
}
```

## Shared Styles

### CSS Variables

```css
/* variables.css */
:root {
  /* Colors */
  --color-primary: #007bff;
  --color-secondary: #6c757d;
  --color-success: #28a745;
  
  /* Typography */
  --font-family-base: system-ui, sans-serif;
  --font-size-base: 16px;
  
  /* Spacing */
  --spacing-unit: 8px;
  --spacing-large: calc(var(--spacing-unit) * 2);
}
```

### Utility Classes

```css
/* utilities.css */
.d-flex { display: flex; }
.d-grid { display: grid; }
.text-center { text-align: center; }
```

## Webpack Configuration

```javascript
// webpack.config.js
module: {
  rules: [
    {
      test: /\.module\.css$/,
      use: [
        'style-loader',
        {
          loader: 'css-loader',
          options: {
            modules: {
              localIdentName: '[name]__[local]__[hash:base64:5]'
            }
          }
        }
      ]
    },
    {
      test: /\.css$/,
      exclude: /\.module\.css$/,
      use: ['style-loader', 'css-loader']
    }
  ]
}
```

## Best Practices

### CSS Modules

- Use composition over inheritance
- Keep styles close to components
- Use meaningful class names
- Implement proper TypeScript types

### Performance

- Use CSS variables for dynamic values
- Implement code splitting
- Optimize critical CSS
- Minimize bundle size

### Accessibility

- Maintain color contrast
- Support reduced motion
- Implement focus styles
- Use relative units

## Style Categories

### Component Styles

```css
/* Button.module.css */
.button {
  /* Base styles */
}

.primary {
  /* Primary variant */
}

.secondary {
  /* Secondary variant */
}
```

### Layout Styles

```css
/* Layout.module.css */
.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: var(--spacing-unit);
}

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: var(--spacing-unit);
}
```

### Form Styles

```css
/* Form.module.css */
.input {
  border: 1px solid var(--color-border);
  padding: var(--spacing-unit);
  border-radius: 4px;
}

.label {
  display: block;
  margin-bottom: var(--spacing-unit);
}
```

## Component State Management and CSS

### Navigation State Reset (December 2025)

When implementing page navigation with React Router, proper component lifecycle management is crucial for CSS state consistency. A critical issue was resolved where accordion navigation between pages was not properly resetting component state, affecting CSS class applications and visual state.

**Issue**: React Router was reusing component instances, preventing `useEffect` hooks from running and CSS classes from being properly reset.

**Solution**: Force component remounting using `key` props:

```jsx
// App.js - Dynamic component loading
return (
  <Suspense fallback={<div>Loading page...</div>}>
    <LazyComponent 
      key={pageName} // Force component remounting when pageName changes
      activeOrganizationId={activeOrganizationId} 
    />
  </Suspense>
);
```

**Component State Reset Pattern**:

```jsx
// Page component pattern
useEffect(() => {
  console.log("[PageComponent] Component mounting - setting title and resetting state");
  document.title = "Page Title";
  
  // Reset state when component mounts (ensures clean CSS state)
  setCurrentState(null);
  setIsButtonContainerVisible(false);
  
  // Cleanup function
  return () => {
    console.log("[PageComponent] Component unmounting");
  };
}, []); // Empty dependency array ensures this runs only on mount/unmount
```

### CSS State Management Best Practices

1. **Component Lifecycle Awareness**
   - Reset CSS-dependent state in component mount effects
   - Use cleanup functions to prevent state leakage
   - Ensure predictable initial CSS class applications

2. **Dynamic CSS Classes**
   ```jsx
   // Conditional CSS classes based on state
   <div className={`button-container ${isVisible ? 'visible' : ''}`}>
     {/* Content */}
   </div>
   ```

3. **State-Driven Styling**
   ```css
   .button-container {
     opacity: 0;
     transition: opacity 0.3s ease;
   }
   
   .button-container.visible {
     opacity: 1;
   }
   ```

4. **Component Remounting Considerations**
   - Use `key` props to force remounting when route parameters change
   - Ensure CSS animations restart properly on component remount
   - Reset CSS-dependent state explicitly in mount effects

### Background Image State Management

For pages with dynamic background images, ensure proper state reset:

```jsx
// Background component with state-aware styling
const BackgroundComponent = ({ pageId }) => {
  return (
    <div 
      className="bg-container"
      style={{
        backgroundImage: `url("/assets/default/${pageId}.png")`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        backgroundAttachment: 'fixed'
      }}
    />
  );
};
```

## Related Documentation

- [Core Components](1000_CORE_COMPONENTS.md)
- [Page Implementations](1300_0000_PAGE_IMPLEMENTATIONS.md)
- [System Architecture](0200_SYSTEM_ARCHITECTURE.md)
- [Accordion Management](0950_ACCORDION_MANAGEMENT.md)
