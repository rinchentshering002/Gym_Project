// --- viewmembers.js for Django ---
// UI Elements
const membersTableBody = document.getElementById('members-table-body');
const searchInput = document.getElementById('search-input');
const messageBox = document.getElementById('messageBox');

// State
let currentMembers = [];

// --- Utility Functions ---
function showMessage(message, isError = false) {
    messageBox.textContent = message;
    messageBox.className = isError ? 'error show' : 'show';
    setTimeout(() => messageBox.classList.remove('show'), 3000);
}

const formatDate = dateString => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return isNaN(date.getTime()) ? dateString : date.toLocaleDateString('en-US', { month:'short', day:'numeric', year:'numeric' });
};

const calculateExpiration = (joinDate, plan) => {
    if (!joinDate) return 'N/A';
    const date = new Date(joinDate);
    switch ((plan||'monthly').toLowerCase()) {
        case 'weekly': date.setDate(date.getDate()+7); break;
        case 'monthly': date.setMonth(date.getMonth()+1); break;
        case 'biannually': date.setMonth(date.getMonth()+6); break;
        case 'yearly': date.setFullYear(date.getFullYear()+1); break;
        default: return 'N/A';
    }
    return formatDate(date);
};

// --- Render Members ---
function renderMembers(members, searchTerm = '') {
    membersTableBody.innerHTML = '';
    const filtered = members.filter(m =>
        m.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (m.member_id||'').toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (!filtered.length) {
        membersTableBody.innerHTML = `<tr><td colspan="5" style="text-align:center; color:#888;">No members found.</td></tr>`;
        return;
    }

    filtered.forEach((member, index) => {
        const row = document.createElement('tr');

        let actionButtons = '';
        if (isAdmin) {
            actionButtons = `
                <a href="/members/edit/${member.id}/" class="btn-edit"><i class="fas fa-edit"></i></a>
                <a href="/members/delete/${member.id}/" class="btn-delete"><i class="fas fa-trash-alt"></i></a>
            `;
        } else {
            actionButtons = `<span class="text-muted">View Only</span>`;
        }

        row.innerHTML = `
            <td>${member.name}</td>
            <td>${member.member_id || `SFM${index+100}`}</td>
            <td>${formatDate(member.date_enrolled)}</td>
            <td>${calculateExpiration(member.date_enrolled, member.plan)}</td>
            <td class="action-buttons">${actionButtons}</td>
        `;

        membersTableBody.appendChild(row);
    });
}

// --- Edit Member (Optional placeholder) ---
window.handleEditMember = (id, name) => {
    showMessage(`Editing ${name} profile (simulated)`); // Replace with actual modal if needed
};

// --- Search ---
searchInput.addEventListener('input', () => renderMembers(currentMembers, searchInput.value));

// --- Fetch Members from Django ---
function fetchMembers() {
    fetch('/members/data/')
        .then(res => res.json())
        .then(data => {
            currentMembers = data.members;
            renderMembers(currentMembers, searchInput.value);
        })
        .catch(err => showMessage('Failed to load members', true));
}

// --- On load ---
window.onload = fetchMembers;
