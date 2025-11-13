document.addEventListener('DOMContentLoaded', () => {
    const cards = document.querySelectorAll('.plan-card');

    cards.forEach(card => {
        const desc = card.querySelector('.description-box');

        card.addEventListener('mouseenter', () => {
            if (desc) {
                desc.style.opacity = 1;
                desc.style.transform = 'translateY(0)';
            }
        });

        card.addEventListener('mouseleave', () => {
            if (desc) {
                desc.style.opacity = 0;
                desc.style.transform = 'translateY(10px)';
            }
        });
    });
});
