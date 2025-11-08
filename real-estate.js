// js/pages/real-estate.js
// Contains logic ONLY for the real-estate page.
document.addEventListener('DOMContentLoaded', () => {
    
    const filterWrapper = document.querySelector('.filter-wrapper');
    const galleryItems = document.querySelectorAll('.gallery-item');

    if (!filterWrapper || !galleryItems.length) {
        // console.log('Filter elements not found on this page.');
        return;
    }

    filterWrapper.addEventListener('click', (e) => {
        if (!e.target.matches('.filter-btn')) return;

        // Update active button
        filterWrapper.querySelector('.filter-btn.active').classList.remove('active');
        e.target.classList.add('active');

        const filter = e.target.dataset.filter;

        // Show/Hide items
        galleryItems.forEach(item => {
            if (filter === 'all' || item.dataset.category.includes(filter)) {
                item.style.display = 'block';
            } else {
                item.style.display = 'none';
            }
        });
    });

    console.log('✅ Real Estate Filter JS Loaded');
});