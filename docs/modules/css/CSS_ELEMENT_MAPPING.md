# CSS Element Mapping: 00425 vs 00435 Contracts Pages

## Overview
This document maps the CSS elements between the 00425 (pre-award) and 00435 (post-award) contracts pages to ensure consistent styling and layout.

## Background Container Elements

### Common Base Styling
Both pages use the same base background container styling from `00200-all-base.css`:

```css
.bg-container {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  z-index: -1;
  background-color: transparent;
  pointer-events: none;
  overflow: hidden;
}

.bg-container img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center bottom;
  position: absolute;
  bottom: 0;
  left: 0;
  z-index: -1;
}
```

### Page-Specific Background Styling

#### 00425 Page Class
```css
.contracts-pre-award-page {
  width: 100vw;
  height: 100vh;
  position: relative;
  display: flex;
  flex-direction: column;
}
```

#### 00435 Page Class
```css
.contracts-post-award-page {
  width: 100vw;
  height: 100vh;
  position: relative;
  display: flex;
  flex-direction: column;
}
```

#### Common Background Properties (Both Pages)
```css
.page-background {
  background-size: cover;
  background-position: center bottom;
  background-repeat: no-repeat;
  background-attachment: fixed;
  z-index: -1;
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
}
```

## Navigation Container Elements

### 00425 Navigation Structure
```css
.A-0425-navigation-container {
  position: fixed;
  left: 50%;
  bottom: 10px;
  transform: translateX(-50%);
  text-align: center;
  z-index: 200;
}

.A-0425-nav-row {
  position: fixed;
  left: 50%;
  bottom: calc(10px + 1.5em + 10px);
  transform: translateX(-50%);
  display: flex;
  gap: 10px;
  z-index: 200;
}
```

### 00435 Navigation Structure
```css
.navigation-container {
  position: fixed;
  left: 50%;
  bottom: 10px;
  transform: translateX(-50%);
  text-align: center;
  z-index: 200;
}

.nav-row {
  position: fixed;
  left: 50%;
  bottom: calc(10px + 1.5em + 10px);
  transform: translateX(-50%);
  display: flex;
  gap: 10px;
  z-index: 200;
}
```

### Common Navigation Button Styling
```css
.state-button {
  background: white;
  border: 1px solid #ffa500;
  border-radius: 20px;
  color: black;
  padding: 8px 16px;
  cursor: pointer;
  font-size: 0.9rem;
  transition: all 0.2s;
}

.state-button.active {
  background: #ffa500;
  color: white;
}

.nav-button.primary {
  color: #ffa500;
  background: none;
  border: none;
  padding: 10px 20px;
  cursor: pointer;
  font-weight: bold;
  font-size: 1.2em;
}
```

## Modal Button Container Elements

### 00425 Modal Button Container
```css
.A-0425-button-container {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  display: flex;
  flex-direction: column;
  gap: 15px;
  padding: 20px;
  z-index: 200;
}
```

### 00435 Modal Button Container (Advanced Grid Layout)
```css
.modal-button-container {
  position: fixed;
  inset: 0;
  display: grid;
  place-items: center;
  grid-template-columns: repeat(2, minmax(200px, 1fr)) !important;
  grid-template-rows: repeat(2, minmax(60px, auto)) !important;
  gap: var(--space-4, 15px);
  padding: var(--space-5, 20px);
  max-width: 600px !important;
  max-height: 400px;
  margin: auto;
  z-index: 1000 !important;
  opacity: 0;
  transition: opacity 0.5s ease-in-out;
  pointer-events: none;
  justify-content: center;
  align-content: center;
  grid-auto-flow: row;
  grid-auto-rows: min-content;
}

.modal-button-container.visible {
  opacity: 1 !important;
  pointer-events: auto !important;
  visibility: visible !important;
  display: grid !important;
}
```

### Common Modal Button Styling
```css
.modal-trigger-button {
  background: white;
  border: 1px solid #ffa500;
  border-radius: 20px;
  padding: 12px 24px;
  cursor: pointer;
  font-size: 0.9rem;
  transition: all 0.2s;
  min-width: 200px;
  text-align: center;
}

.modal-trigger-button:hover {
  background: #ffa500;
  color: white;
  transform: translateY(-2px);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}
```

## Content Wrapper Elements

### Common Content Wrapper
```css
.content-wrapper {
  position: relative;
  z-index: 200;
  flex: 1;
  display: flex;
  flex-direction: column;
}

.main-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: 20px;
}
```

## Chatbot Container Elements

### 00425 Chatbot
Simple implementation using base ChatbotBase component.

### 00435 Chatbot (Enhanced)
```css
.chatbot-container-wrapper {
  position: fixed;
  bottom: 10px;
  right: 20px;
  z-index: 6000;
  pointer-events: none;
  visibility: visible;
  opacity: 1;
  display: block;
}
```

## Logout Button Elements

### Common Logout Button
```css
.logout-button {
  position: fixed;
  left: 20px;
  bottom: 10px;
  z-index: 3000;
  background: #ffa500;
  border: none;
  border-radius: 50%;
  width: 44px;
  height: 44px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: transform 0.2s ease, box-shadow 0.2s ease, background-color 0.2s ease;
  box-shadow: 0 8px 24px rgba(255, 165, 0, 0.35);
}

.logout-button:hover {
  background: #ff8c00;
  transform: scale(1.06);
  box-shadow: 0 10px 28px rgba(255, 140, 0, 0.45);
}

.logout-button .logout-icon {
  width: 22px;
  height: 22px;
  stroke: #ffffff;
  transition: stroke 0.2s;
}
```

## Responsive Design Considerations

### 00435 Grid Layout Media Queries
```css
@media (min-width: 769px) {
  .modal-button-container {
    grid-template-columns: repeat(2, minmax(200px, 1fr)) !important;
    grid-template-rows: repeat(2, minmax(60px, auto)) !important;
    max-width: 600px !important;
  }
}

@media (max-width: 768px) {
  .modal-button-container {
    grid-template-columns: repeat(2, minmax(180px, 1fr)) !important;
    grid-template-rows: repeat(2, minmax(60px, auto)) !important;
    max-width: 500px !important;
    gap: var(--space-3, 12px);
  }
}

@media (max-width: 480px) {
  .modal-button-container {
    grid-template-columns: repeat(2, minmax(140px, 1fr)) !important;
    grid-template-rows: repeat(2, minmax(50px, auto)) !important;
    max-width: 360px !important;
    padding: var(--space-3, 10px);
    gap: var(--space-2, 8px);
  }
}
```

## Z-Index Layering

### Common Z-Index Values
```css
/* Navigation elements */
.navigation-container, .nav-row, .state-button, .nav-button.primary { z-index: 200; }

/* Modal containers */
.modal-button-container { z-index: 1000; }

/* Chatbot */
.chatbot-container-wrapper { z-index: 6000; }

/* Logout button */
.logout-button { z-index: 3000; }

/* Background */
.page-background { z-index: -1; }

/* Accordion */
.menu-container { z-index: 2100; }
#toggle-accordion { z-index: 2101; }
```

## Key Differences Summary

### 1. Class Name Prefixing
- **00425**: Uses `A-0425-` prefix for unique identification
- **00435**: Uses generic class names without prefixes

### 2. Button Layout
- **00425**: Simple column layout with flexbox
- **00435**: Advanced 2x2 grid layout with responsive design

### 3. Chatbot Implementation
- **00425**: Basic chatbot positioning
- **00435**: Enhanced positioning with specific styling

### 4. Modal System
- **00425**: Placeholder modal handling
- **00435**: Advanced modal system with specific triggers

## Recommendations for Consistency

### 1. Standardize Class Names
Consider using consistent naming conventions across both pages while maintaining unique identifiers where needed.

### 2. Unify Button Layouts
Implement the advanced grid layout from 00435 on 00425 once it's proven stable.

### 3. Align Chatbot Features
Enhance 00425 chatbot with 00435 positioning and styling features.

### 4. Synchronize Modal Systems
Create a unified modal system that both pages can use while maintaining their specific functionality.
