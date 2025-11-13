const equipmentTableBody = document.getElementById('equipment-table-body');
const searchInput = document.getElementById('search-input');
const messageBox = document.getElementById('messageBox');
const addEquipmentBtn = document.getElementById('add-equipment-btn');

let currentEquipment = [];

function showMessage(message, isError = false) {
    messageBox.textContent = message;
    messageBox.className = isError ? 'error show' : 'show';
    setTimeout(() => messageBox.classList.remove('show'), 3000);
}

function renderEquipment(equipment, searchTerm = '') {
    equipmentTableBody.innerHTML = '';
    const term = searchTerm.toLowerCase().trim();

    const filtered = equipment.filter(item =>
        item.name.toLowerCase().includes(term) ||
        item.total_no.toString().includes(term) ||
        item.status.toLowerCase().includes(term)
    );

    if (!filtered.length) {
        equipmentTableBody.innerHTML = `<tr><td colspan="4" style="text-align:center;">No equipment found.</td></tr>`;
        return;
    }

    filtered.forEach(item => {
        const statusClass = item.status === 'Available' ? 'status-active' : 'status-inactive';
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${item.name}</td>
            <td>${item.total_no}</td>
            <td class="${statusClass}">${item.status}</td>
            <td class="action-buttons">
                <button onclick="handleEditEquipment(${item.id}, '${item.name}')">Edit</button>
            </td>
        `;
        equipmentTableBody.appendChild(row);
    });
}

window.handleEditEquipment = (id, name) => {
    showMessage(`Editing ${name} (Simulated)`);
};

window.simulateAddEquipment = () => {
    showMessage("Opening 'Add Equipment' form (Simulated)");
};

searchInput.addEventListener('input', () => renderEquipment(currentEquipment, searchInput.value));
addEquipmentBtn.addEventListener('click', window.simulateAddEquipment);

function fetchEquipment() {
    fetch('/equipment/data/')
        .then(res => res.json())
        .then(data => {
            currentEquipment = data.equipment;
            renderEquipment(currentEquipment, searchInput.value);
        })
        .catch(err => showMessage('Failed to load equipment data', true));
}

window.onload = fetchEquipment;
