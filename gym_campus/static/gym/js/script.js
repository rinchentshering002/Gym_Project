// Smooth scroll or CTA button action
const joinBtn = document.querySelector('.cta-button');
if (joinBtn) {
    joinBtn.addEventListener('click', (e) => {
        e.preventDefault();
        // redirect to signup page using Django URL
        window.location.href = "/signup/"; // URL path defined in urls.py
    });
}

// Highlight active nav link
const navLinks = document.querySelectorAll('.nav-links a');
navLinks.forEach(link => {
    if (link.pathname === window.location.pathname) {
        link.classList.add('active');
    }
});
