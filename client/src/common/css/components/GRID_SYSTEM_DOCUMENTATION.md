# Grid System Implementation Documentation

## Overview

This document explains the implementation of the dynamic grid system for modal buttons used in the 00435 Contracts Post-Award page and other similar pages in the application.

## Implementation Details

### CSS Grid System

The grid system is implemented using CSS Grid layout with the following key features:

1. **Dynamic Columns**: Uses `repeat(auto-fit, minmax(200px, 1fr))` to create responsive columns that adjust based on available space
2. **Flexible Rows**: Uses `grid-auto-rows: minmax(60px, auto)` to ensure consistent row heights while allowing content to expand
3. **Centered Layout**: Uses `place-items: center` to center content both horizontally and vertically
4. **Responsive Design**: Media queries ensure consistent behavior across different screen sizes

### Key CSS Classes

#### `.modal-button-container`
This is the main container class that implements the grid system:

```css
.modal-button-container {
  position: fixed;
  inset: 0; /* Full viewport positioning */
  display: grid;
  place-items: center;
  /* Dynamic grid that adjusts based on content */
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); /* Responsive columns */
  grid-auto-rows: minmax(60px, auto); /* Auto rows with minimum height */
  gap: var(--space-4, 15px); /* Consistent spacing */
  padding: var(--space-5, 20px); /* Padding around grid */
  max-width: 800px; /* Maximum width */
  margin: auto; /* Center in viewport */
  z-index: 1000 !important; /* Above most content */
  opacity: 0; /* Start hidden for transition */
  transition: opacity 0.5s ease-in-out; /* Fade-in transition */
  pointer-events: none; /* Prevent interaction when hidden */
  /* Ensure consistent behavior across environments */
  justify-content: center;
  align-content: center;
  /* Dynamic grid behavior */
  grid-auto-flow: row dense;
}
```

#### `.modal-trigger-button`
This class styles individual buttons within the grid:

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
  width: 100%; /* Full width in grid */
  margin: 0; /* No margin in grid */
}
```

### Responsive Behavior

The grid system includes media queries for different screen sizes:

```css
/* Large screens */
@media (min-width: 769px) {
  .modal-button-container {
    grid-template-columns: repeat(2, minmax(200px, 1fr)) !important;
    grid-template-rows: repeat(2, minmax(60px, auto)) !important;
    max-width: 600px !important;
  }
}

/* Medium screens */
@media (max-width: 768px) {
  .modal-button-container {
    grid-template-columns: repeat(2, minmax(180px, 1fr)) !important;
    grid-template-rows: repeat(2, minmax(60px, auto)) !important;
    max-width: 500px !important;
    gap: var(--space-3, 12px);
  }
}

/* Small screens */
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

## Usage in React Components

### 00435 Contracts Post-Award Page

The grid system is implemented in the `ContractsPostAwardPage` component:

```jsx
// Container with grid system
<div className={`modal-button-container ${isButtonContainerVisible ? "visible" : ""}`}>

// Individual buttons using common class
<button
  type="button"
  className="modal-trigger-button"
  onClick={() => handleOpenModal('ModalId', { 
    modalTitle: "Modal Title",
    triggerPage: "0435-contracts-post-award"
  })}
>
  Button Text
</button>
```

## Key Features

1. **Dynamic Layout**: Automatically adjusts the number of columns based on available space
2. **Centered Content**: Buttons are centered both horizontally and vertically
3. **Consistent Styling**: Uses common CSS classes for consistent appearance
4. **Responsive Design**: Adapts to different screen sizes
5. **Smooth Transitions**: Includes fade-in animations for better UX
6. **Accessibility**: Proper pointer events handling for interactive elements

## Testing

A test file `client/public/test-grid-system.html` is available to verify the grid system behavior with dynamic button addition/removal.

## Maintenance

To maintain the grid system:

1. Ensure all modal trigger buttons use the `modal-trigger-button` class
2. Use the `modal-button-container` class for the container
3. Add the `visible` class when the container should be displayed
4. Update the common components CSS file (`00200-all-components.css`) for global changes
5. Test across different screen sizes to ensure responsive behavior
