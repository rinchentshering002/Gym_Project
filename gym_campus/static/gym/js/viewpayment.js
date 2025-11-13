// --- viewpayment.js for Django ---

// --- UI Element References ---
const paymentTableBody = document.getElementById('payment-table-body');
const searchInput = document.getElementById('search-input');

// --- Local cache ---
let currentPayments = [];

// --- Utility Function for Feedback ---
function showMessage(message, isError = false) {
    const messageBox = document.getElementById('messageBox');
    messageBox.textContent = message;
    messageBox.className = isError ? 'error' : '';
    messageBox.classList.add('show');
    setTimeout(() => { messageBox.classList.remove('show'); }, 3000);
}

// --- Data Rendering ---
function renderPayments(payments, searchTerm = '') {
    paymentTableBody.innerHTML = '';
    const term = searchTerm.toLowerCase().trim();

    const filtered = payments.filter(p => 
        p.name.toLowerCase().includes(term) ||
        p.member_id.toLowerCase().includes(term) ||
        p.plan.toLowerCase().includes(term)
    );

    if (filtered.length === 0) {
        paymentTableBody.innerHTML = `<tr><td colspan="5" style="text-align:center;color:#888;">No members found matching search criteria.</td></tr>`;
        return;
    }

    const planMap = { weekly: '1 week', monthly: '1 month', biannually: '6 months', yearly: '1 year' };

    filtered.forEach((member, idx) => {
        const planDisplay = planMap[member.plan] || member.plan;
        const isPaid = member.payment_status === 'Paid';
        const buttonClass = isPaid ? 'action-button' : 'action-button unpaid';
        const buttonText = isPaid ? 'Paid' : 'Unpaid';

        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${member.name}</td>
            <td>${member.member_id}</td>
            <td>${planDisplay}</td>
            <td>Nu. ${member.price.toFixed(2)}</td>
            <td>
                <button class="${buttonClass}" onclick="togglePaymentStatus(${member.id}, this)">
                    ${buttonText}
                </button>
            </td>
        `;
        paymentTableBody.appendChild(row);
    });
}

// --- Toggle Payment Status ---
window.togglePaymentStatus = function(memberId, btn) {
    const newStatus = btn.textContent === 'Paid' ? 'Pending' : 'Paid';
    if (!confirm(`Are you sure you want to set status to ${newStatus}?`)) return;

    fetch(`/payments/toggle/${memberId}/`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'X-CSRFToken': getCSRFToken()
        },
        body: JSON.stringify({ status: newStatus })
    })
    .then(res => res.json())
    .then(data => {
        if (data.success) {
            btn.textContent = data.status;
            if (data.status === 'Paid') btn.classList.remove('unpaid');
            else btn.classList.add('unpaid');
            showMessage(`Payment status updated to ${data.status}`);
        } else {
            showMessage('Failed to update payment status', true);
        }
    })
    .catch(err => showMessage('Error updating payment', true));
}

// --- Search handler ---
function handleSearch() { renderPayments(currentPayments, searchInput.value); }

// --- Fetch initial payments ---
function fetchPayments() {
    fetch('/payments/data/')
        .then(res => res.json())
        .then(data => {
            currentPayments = data.payments;
            renderPayments(currentPayments, searchInput.value);
        })
        .catch(err => showMessage('Failed to load payments', true));
}

// --- CSRF Token helper ---
function getCSRFToken() {
    return document.querySelector('[name=csrfmiddlewaretoken]').value;
}

// --- Event Listeners ---
searchInput.addEventListener('input', handleSearch);
window.onload = fetchPayments;
