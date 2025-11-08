// js/loader.js
// Fades out the page loader once the site is ready.
(function() {
    'use strict';
    
    const loader = document.querySelector('.page-loader');
    
    if (!loader) return;
    
    function fadeOutLoader() {
        loader.classList.add('fade-out');
        // Remove from DOM after transition
        setTimeout(() => {
            loader.remove();
        }, 600); // Matches --transition-base
    }

    // Hide loader when page is fully loaded
    window.addEventListener('load', () => {
        // Use a small delay to ensure all content renders
        setTimeout(fadeOutLoader, 300);
    });
    
    // Fallback: Hide loader after max time
    setTimeout(() => {
        // Check if it hasn't already been faded out
        if (loader && !loader.classList.contains('fade-out')) {
            fadeOutLoader();
        }
    }, 3000);
    
})();