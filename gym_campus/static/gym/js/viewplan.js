const addPlanForm = document.getElementById('add-plan-form');
const plansTableBody = document.getElementById('plans-table-body');
const searchInput = document.getElementById('search-input');

function showMessage(message, isError=false) {
    const msgBox = document.getElementById('messageBox');
    msgBox.textContent = message;
    msgBox.style.backgroundColor = isError ? '#ff4d4d' : '#22c55e';
    msgBox.style.color = 'white';
    msgBox.classList.add('show');
    setTimeout(() => msgBox.classList.remove('show'), 3000);
}

// Render plans
function renderPlans(plans, searchTerm='') {
    plansTableBody.innerHTML = '';
    const filteredPlans = plans.filter(plan => 
        plan.plan_name.toLowerCase().includes(searchTerm.toLowerCase())
    );
    if (!filteredPlans.length) {
        plansTableBody.innerHTML = `<tr><td colspan="4" style="text-align:center">No plans found.</td></tr>`;
        return;
    }
    filteredPlans.forEach(plan => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${plan.plan_name}</td>
            <td>${plan.validity} ${plan.validity>1?'months':'month'}</td>
            <td>$${plan.amount.toFixed(2)}</td>
            <td>
                <button onclick="handleDelete(${plan.id})">Delete</button>
            </td>
        `;
        plansTableBody.appendChild(row);
    });
}

// Fetch plans from Django view
let currentPlans = [];
async function fetchPlans() {
    const response = await fetch('/plans/');
    const plansData = await response.json(); // You'll need to make your Django view return JSON if using API
    currentPlans = plansData.plans;
    renderPlans(currentPlans, searchInput.value);
}

// Add plan
addPlanForm.addEventListener('submit', async e => {
    e.preventDefault();
    const formData = new FormData(addPlanForm);
    const response = await fetch('/plans/add/', {
        method: 'POST',
        headers: { 'X-CSRFToken': getCookie('csrftoken') },
        body: formData
    });
    const data = await response.json();
    showMessage(data.message, !data.success);
    if (data.success) { addPlanForm.reset(); fetchPlans(); }
});

// Delete plan
async function handleDelete(planId) {
    if (!confirm('Are you sure?')) return;
    const response = await fetch(`/plans/delete/${planId}/`);
    const data = await response.json();
    showMessage(data.message, !data.success);
    fetchPlans();
}

// Search
searchInput.addEventListener('input', () => renderPlans(currentPlans, searchInput.value));

fetchPlans();
