document.addEventListener('DOMContentLoaded', () => {
    // ------------------- Member Search -------------------
    const memberSearch = document.getElementById('memberSearch');
    const memberItems = document.querySelectorAll('.member-item:not(.member-header)');

    if(memberSearch) {
        memberSearch.addEventListener('input', () => {
            const filter = memberSearch.value.toLowerCase();
            memberItems.forEach(item => {
                const name = item.querySelector('.member-name').innerText.toLowerCase();
                const email = item.querySelector('.member-details small:first-child')?.innerText.toLowerCase();
                if(name.includes(filter) || (email && email.includes(filter))) {
                    item.style.display = 'flex';
                } else {
                    item.style.display = 'none';
                }
            });
        });
    }

    // ------------------- Calendar -------------------
    function renderCalendar() {
        const calendarContainer = document.getElementById('calendarContainer');
        if (!calendarContainer) return;

        const date = new Date();
        const year = date.getFullYear();
        const month = date.getMonth();

        const monthNames = ["January","February","March","April","May","June","July",
                            "August","September","October","November","December"];

        const firstDay = new Date(year, month, 1).getDay();
        const daysInMonth = new Date(year, month + 1, 0).getDate();

        let calendarHTML = `<table>
            <tr><th colspan="7">${monthNames[month]} ${year}</th></tr>
            <tr><th>Sun</th><th>Mon</th><th>Tue</th><th>Wed</th>
                <th>Thu</th><th>Fri</th><th>Sat</th></tr><tr>`;

        // Empty cells
        for(let i = 0; i < firstDay; i++) calendarHTML += "<td></td>";

        // Days
        for(let day = 1; day <= daysInMonth; day++) {
            calendarHTML += `<td>${day}</td>`;
            if((day + firstDay) % 7 === 0) calendarHTML += "</tr><tr>";
        }

        calendarHTML += "</tr></table>";
        calendarContainer.innerHTML = calendarHTML;
    }

    renderCalendar();
});
