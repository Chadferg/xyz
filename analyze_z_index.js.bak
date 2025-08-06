// Z-Index Analysis Script
// This script analyzes all elements on the page and their z-index values

function analyzeZIndex() {
    console.log("=== Z-INDEX ANALYSIS START ===");
    
    // Get all elements on the page
    const allElements = document.querySelectorAll('*');
    const elementsWithZIndex = [];
    
    allElements.forEach((element, index) => {
        const computedStyle = window.getComputedStyle(element);
        const zIndex = computedStyle.zIndex;
        const position = computedStyle.position;
        
        // Only include elements with explicit z-index or positioned elements
        if (zIndex !== 'auto' || position !== 'static') {
            const elementInfo = {
                index: index,
                tagName: element.tagName,
                id: element.id || 'no-id',
                className: element.className || 'no-class',
                zIndex: zIndex,
                position: position,
                display: computedStyle.display,
                visibility: computedStyle.visibility,
                opacity: computedStyle.opacity,
                pointerEvents: computedStyle.pointerEvents,
                element: element
            };
            
            elementsWithZIndex.push(elementInfo);
        }
    });
    
    // Sort by z-index (handle 'auto' values)
    elementsWithZIndex.sort((a, b) => {
        const aZ = a.zIndex === 'auto' ? 0 : parseInt(a.zIndex);
        const bZ = b.zIndex === 'auto' ? 0 : parseInt(b.zIndex);
        return bZ - aZ; // Descending order (highest z-index first)
    });
    
    console.log(`Found ${elementsWithZIndex.length} elements with z-index or positioning:`);
    console.log("");
    
    // Create a formatted table
    console.table(elementsWithZIndex.map(el => ({
        'Tag': el.tagName,
        'ID': el.id,
        'Class': el.className.length > 50 ? el.className.substring(0, 50) + '...' : el.className,
        'Z-Index': el.zIndex,
        'Position': el.position,
        'Display': el.display,
        'Visibility': el.visibility,
        'Opacity': el.opacity,
        'Pointer Events': el.pointerEvents
    })));
    
    console.log("");
    console.log("=== DETAILED ANALYSIS ===");
    
    elementsWithZIndex.forEach((el, index) => {
        console.log(`${index + 1}. ${el.tagName}${el.id ? '#' + el.id : ''}${el.className ? '.' + el.className.split(' ')[0] : ''}`);
        console.log(`   Z-Index: ${el.zIndex}`);
        console.log(`   Position: ${el.position}`);
        console.log(`   Display: ${el.display}`);
        console.log(`   Visibility: ${el.visibility}`);
        console.log(`   Opacity: ${el.opacity}`);
        console.log(`   Pointer Events: ${el.pointerEvents}`);
        
        // Check if element is at a specific coordinate (toggle button area)
        const rect = el.element.getBoundingClientRect();
        if (rect.right > 850 && rect.right < 870 && rect.top < 50) {
            console.log(`   *** POTENTIAL OVERLAY FOR TOGGLE BUTTON ***`);
            console.log(`   Bounds: top=${rect.top}, right=${rect.right}, bottom=${rect.bottom}, left=${rect.left}`);
        }
        
        console.log("");
    });
    
    // Special check for toggle button
    const toggleButton = document.getElementById('toggle-accordion');
    if (toggleButton) {
        console.log("=== TOGGLE BUTTON ANALYSIS ===");
        const toggleStyle = window.getComputedStyle(toggleButton);
        const toggleRect = toggleButton.getBoundingClientRect();
        
        console.log("Toggle Button Properties:");
        console.log(`  Z-Index: ${toggleStyle.zIndex}`);
        console.log(`  Position: ${toggleStyle.position}`);
        console.log(`  Display: ${toggleStyle.display}`);
        console.log(`  Visibility: ${toggleStyle.visibility}`);
        console.log(`  Opacity: ${toggleStyle.opacity}`);
        console.log(`  Pointer Events: ${toggleStyle.pointerEvents}`);
        console.log(`  Bounds: top=${toggleRect.top}, right=${toggleRect.right}, bottom=${toggleRect.bottom}, left=${toggleRect.left}`);
        
        // Test what element is at the toggle button's center
        const centerX = toggleRect.left + toggleRect.width / 2;
        const centerY = toggleRect.top + toggleRect.height / 2;
        const elementAtCenter = document.elementFromPoint(centerX, centerY);
        
        console.log(`  Element at center (${centerX}, ${centerY}):`, elementAtCenter);
        console.log(`  Is toggle button the top element? ${elementAtCenter === toggleButton}`);
        
        if (elementAtCenter !== toggleButton) {
            console.log("  *** OVERLAY DETECTED ***");
            const overlayStyle = window.getComputedStyle(elementAtCenter);
            console.log(`  Overlaying element: ${elementAtCenter.tagName}${elementAtCenter.id ? '#' + elementAtCenter.id : ''}${elementAtCenter.className ? '.' + elementAtCenter.className.split(' ')[0] : ''}`);
            console.log(`  Overlay Z-Index: ${overlayStyle.zIndex}`);
            console.log(`  Overlay Position: ${overlayStyle.position}`);
            console.log(`  Overlay Pointer Events: ${overlayStyle.pointerEvents}`);
        }
    }
    
    console.log("=== Z-INDEX ANALYSIS END ===");
    
    return elementsWithZIndex;
}

// Run the analysis
window.analyzeZIndex = analyzeZIndex;
console.log("Z-Index analysis function loaded. Run analyzeZIndex() to execute.");
