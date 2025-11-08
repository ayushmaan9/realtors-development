// js/pages/fab.js
// Controls the new Floating Action Button
document.addEventListener('DOMContentLoaded', () => {

    const fabContainer = document.getElementById('fab-container');
    const fabMain = document.getElementById('fab-main');
    const fabFormButton = document.getElementById('fab-form');

    if (!fabMain || !fabContainer) {
        // console.log('FAB not found on this page.');
        return; // Exit if FAB doesn't exist
    }

    // Toggle FAB on main button click
    fabMain.addEventListener('click', () => {
        const isExpanded = fabContainer.classList.toggle('active');
        fabMain.setAttribute('aria-expanded', isExpanded);
    });

    // Close FAB if user clicks outside of it
    document.addEventListener('click', (e) => {
        // Close if the click is outside the container AND the container is active
        if (!fabContainer.contains(e.target) && fabContainer.classList.contains('active')) {
            fabContainer.classList.remove('active');
            fabMain.setAttribute('aria-expanded', 'false');
        }
    });

    // Handle form button click (to open modal)
    if (fabFormButton) {
        fabFormButton.addEventListener('click', () => {
            // The data-modal="quickQuoteModal" attribute will be handled by main.js
            // We just need to close the FAB menu
            fabContainer.classList.remove('active');
            fabMain.setAttribute('aria-expanded', 'false');
        });
    }
    
    console.log('✅ Floating Action Button (FAB) JS Loaded');
});