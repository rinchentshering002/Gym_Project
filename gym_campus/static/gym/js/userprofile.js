// ===============================
// utils.js - Profile & Password
// ===============================

// -------------------- Message Box --------------------
function showMessage(message, isError = false) {
    let msgBox = document.getElementById('messageBox');
    if (!msgBox) {
        msgBox = document.createElement('div');
        msgBox.id = 'messageBox';
        msgBox.style.position = 'fixed';
        msgBox.style.top = '20px';
        msgBox.style.right = '20px';
        msgBox.style.padding = '10px 20px';
        msgBox.style.borderRadius = '8px';
        msgBox.style.zIndex = '1000';
        msgBox.style.transition = 'opacity 0.5s, transform 0.5s';
        msgBox.style.fontWeight = '500';
        document.body.appendChild(msgBox);
    }

    msgBox.textContent = message;
    msgBox.style.backgroundColor = isError ? '#f44336' : '#22c55e';
    msgBox.style.color = '#fff';
    msgBox.style.opacity = '1';
    msgBox.style.transform = 'translateY(0)';
    msgBox.style.display = 'block';

    setTimeout(() => {
        msgBox.style.opacity = '0';
        msgBox.style.transform = 'translateY(-20px)';
        setTimeout(() => (msgBox.style.display = 'none'), 500);
    }, 3000);
}

// -------------------- Helper: CSRF Token --------------------
function getCSRFToken() {
    const cookie = document.cookie.split(';').find(c => c.trim().startsWith('csrftoken='));
    return cookie ? cookie.split('=')[1] : '';
}

// -------------------- Generic POST JSON --------------------
async function postJSON(url, data) {
    const response = await fetch(url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'X-CSRFToken': getCSRFToken()
        },
        body: JSON.stringify(data)
    });
    return await response.json();
}

// -------------------- Profile Update --------------------
function initProfileUpdate() {
    const form = document.getElementById('updateProfileForm');
    if (!form) return;

    form.addEventListener('submit', async e => {
        e.preventDefault();
        const name = document.getElementById('full_name')?.value.trim();
        const email = document.getElementById('email')?.value.trim();

        if (!name || !email) {
            showMessage('Please fill in all fields.', true);
            return;
        }

        try {
            const submitBtn = form.querySelector('button[type="submit"]');
            submitBtn.disabled = true;

            const data = await postJSON(form.action, { full_name: name, email });
            if (data.success) {
                document.getElementById('userName').textContent = name;
                document.getElementById('userEmail').textContent = email;
                showMessage('Profile updated successfully!');
            } else {
                showMessage(data.message || 'Update failed.', true);
            }

            submitBtn.disabled = false;
        } catch (err) {
            showMessage('Server error. Try again later.', true);
            form.querySelector('button[type="submit"]').disabled = false;
        }
    });

    const cancelBtn = form.querySelector('.btn-cancel');
    cancelBtn?.addEventListener('click', () => form.reset());
}

// -------------------- Password Change --------------------
function initPasswordChange() {
    const form = document.getElementById('changePasswordForm');
    if (!form) return;

    form.addEventListener('submit', async e => {
        e.preventDefault();

        const currentPass = document.getElementById('current_password')?.value.trim();
        const newPass = document.getElementById('new_password')?.value.trim();
        const confirmPass = document.getElementById('confirm_password')?.value.trim();

        if (!currentPass || !newPass || !confirmPass) {
            showMessage('Please fill in all password fields.', true);
            return;
        }
        if (newPass !== confirmPass) {
            showMessage('New passwords do not match.', true);
            return;
        }
        if (newPass.length < 6) {
            showMessage('Password must be at least 6 characters.', true);
            return;
        }

        try {
            const submitBtn = form.querySelector('button[type="submit"]');
            submitBtn.disabled = true;

            const data = await postJSON(form.action, { current_password: currentPass, new_password: newPass });
            if (data.success) {
                showMessage('Password changed successfully!');
                form.reset();
            } else {
                showMessage(data.message || 'Password change failed.', true);
            }

            submitBtn.disabled = false;
        } catch (err) {
            showMessage('Server error. Try again later.', true);
            form.querySelector('button[type="submit"]').disabled = false;
        }
    });

    const clearBtn = form.querySelector('.btn-clear');
    clearBtn?.addEventListener('click', () => form.reset());
}

// -------------------- Profile Picture Upload --------------------
function initProfilePictureUpload() {
    const changeBtn = document.getElementById('changePicBtn');
    const fileInput = document.getElementById('profilePicInput');
    const preview = document.getElementById('profilePicPreview');
    const uploadMsg = document.getElementById('uploadMessage');

    if (!changeBtn || !fileInput || !preview) return;

    changeBtn.addEventListener('click', () => fileInput.click());

    fileInput.addEventListener('change', async () => {
        const file = fileInput.files[0];
        if (!file) return;

        const formData = new FormData();
        formData.append('profile_picture', file);

        try {
            const response = await fetch('/update_profile_picture/', { // Make sure URL matches your Django path
                method: 'POST',
                headers: { 'X-CSRFToken': getCSRFToken() },
                body: formData
            });
            const data = await response.json();
            if (data.success) {
                preview.src = URL.createObjectURL(file);
                showMessage('Profile picture updated!');
                if (uploadMsg) uploadMsg.textContent = '';
            } else {
                showMessage(data.message || 'Failed to update picture.', true);
            }
        } catch (err) {
            showMessage('Server error. Try again later.', true);
        }
    });
}

// -------------------- Initialize on DOM --------------------
document.addEventListener('DOMContentLoaded', () => {
    initProfileUpdate();
    initPasswordChange();
    initProfilePictureUpload();
});
