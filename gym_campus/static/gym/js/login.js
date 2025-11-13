// Function to show message
function showMessage(message, isError = false) {
    const msgBox = document.getElementById('message-box');
    msgBox.textContent = message;
    msgBox.className = 'fixed bottom-4 right-4 px-4 py-3 rounded-lg shadow-xl transition-all duration-300 transform';
    msgBox.classList.add(isError ? 'bg-red-600' : 'bg-green-600', 'translate-y-0', 'block');

    setTimeout(() => {
        msgBox.classList.add('translate-y-full');
        msgBox.classList.remove('translate-y-0');
    }, 3000);
    setTimeout(() => {
        msgBox.classList.add('hidden');
    }, 3500);
}

// Attach submit handler
document.getElementById('login-form').addEventListener('submit', function(event) {
    // Prevent default form submission
    event.preventDefault();

    const form = event.target;
    const email = form.username.value.trim();
    const password = form.password.value.trim();

    if (email.length < 5 || password.length < 4) {
        showMessage("Please enter a valid email and password.", true);
        return;
    }

    // Submit form via fetch (AJAX) to Django login URL
    fetch(form.action, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
            'X-CSRFToken': document.querySelector('[name=csrfmiddlewaretoken]').value
        },
        body: new URLSearchParams({
            username: email,
            password: password,
        })
    })
    .then(response => {
        if (response.redirected) {
            showMessage("Login successful! Redirecting...");
            setTimeout(() => {
                window.location.href = response.url;
            }, 1000);
        } else {
            return response.text();
        }
    })
    .then(data => {
        // If login fails, Django will render the page with errors
        if (data) {
            showMessage("Invalid credentials. Try again.", true);
        }
    })
    .catch(error => {
        console.error(error);
        showMessage("Something went wrong. Try again.", true);
    });
});
