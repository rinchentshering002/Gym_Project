// ================================
// DOMContentLoaded: run after page loads
// ================================
document.addEventListener("DOMContentLoaded", () => {

    // ================================
    // Fade-in elements on scroll
    // ================================
    const faders = document.querySelectorAll('.feature-card');
    const appearOptions = {
        threshold: 0.2,
        rootMargin: "0px 0px -50px 0px"
    };

    const appearOnScroll = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('fade-in'); // Add fade-in class
            observer.unobserve(entry.target); // Stop observing after fade-in
        });
    }, appearOptions);

    faders.forEach(fader => appearOnScroll.observe(fader));

    // ================================
    // Highlight active nav link
    // ================================
    const navLinks = document.querySelectorAll('.nav-links a');
    navLinks.forEach(link => {
        if(link.pathname === window.location.pathname){
            link.classList.add('active');
        }
    });

    // ================================
    // Smooth scroll for internal anchor links
    // ================================
    const smoothLinks = document.querySelectorAll('a[href^="#"]');
    smoothLinks.forEach(link => {
        link.addEventListener("click", e => {
            e.preventDefault();
            const target = document.querySelector(link.getAttribute("href"));
            if (target) {
                target.scrollIntoView({ behavior: "smooth" });
            }
        });
    });

    // ================================
    // CTA button redirect (Django-ready)
    // ================================
    const ctaBtns = document.querySelectorAll('.cta-button');
    ctaBtns.forEach(ctaBtn => {
        ctaBtn.addEventListener('click', e => {
            e.preventDefault();
            // Use data-url for Django template, fallback to /plan/
            const url = ctaBtn.dataset.url || "/plan/";
            window.location.href = url;
        });
    });
});
