let appointments = [];
let currentDate = new Date();
let editingAppointmentId = null;
let filteredAppointments = [];

let elements = {};

function initializeElements() {
    elements = {
        sidebarToggle: document.getElementById('sidebarToggle'),
        sidebarCollapse: document.getElementById('sidebarCollapse'),
        sidebar: document.getElementById('sidebar'),
        sidebarHeader: document.querySelector('.sidebar-header'),
        calendarNav: document.getElementById('calendarNav'),
        dashboardNav: document.getElementById('dashboardNav'),

        calendarView: document.getElementById('calendarView'),
        dashboardView: document.getElementById('dashboardView'),
        pageTitle: document.getElementById('pageTitle'),

        calendarDays: document.getElementById('calendarDays'),
        currentMonth: document.getElementById('currentMonth'),
        prevMonth: document.getElementById('prevMonth'),
        nextMonth: document.getElementById('nextMonth'),
        todayBtn: document.getElementById('todayBtn'),

        modal: document.getElementById('appointmentModal'),
        appointmentForm: document.getElementById('appointmentForm'),
        bookAppointmentBtn: document.getElementById('bookAppointmentBtn'),
        closeModal: document.getElementById('closeModal'),
        cancelBtn: document.getElementById('cancelBtn'),

        appointmentId: document.getElementById('appointmentId'),
        patientName: document.getElementById('patientName'),
        doctorNameInput: document.getElementById('doctorNameInput'),
        hospitalName: document.getElementById('hospitalName'),
        specialty: document.getElementById('specialty'),
        appointmentDate: document.getElementById('appointmentDate'),
        appointmentTime: document.getElementById('appointmentTime'),
        reason: document.getElementById('reason'),

        patientSearch: document.getElementById('patientSearch'),
        doctorSearch: document.getElementById('doctorSearch'),
        dateFrom: document.getElementById('dateFrom'),
        dateTo: document.getElementById('dateTo'),
        updateFilter: document.getElementById('updateFilter'),
        appointmentsTableBody: document.getElementById('appointmentsTableBody'),
        calendarCollapse: document.getElementById('calendarCollapse'),
        dashboardCard: document.getElementById('dashboardCard'),
        dashboardCollapse: document.getElementById('dashboardCollapse')
    };
}

function init() {
    initializeElements();
    loadAppointmentsFromStorage();
    setupEventListeners();
    renderCalendar();
    updateDashboard();

    if (elements.sidebarCollapse) {
        const collapsed = elements.sidebar.classList.contains('collapsed');
        elements.sidebarCollapse.innerHTML = collapsed ? '&raquo;' : '&laquo;';
    }

    if (elements.calendarCollapse) {
        const calCard = document.querySelector('.calendar-card');
        if (calCard) {
            elements.calendarCollapse.textContent = calCard.classList.contains('card-collapsed') ? '+' : '–';
        }
    }

    if (elements.dashboardCollapse && elements.dashboardCard) {
        elements.dashboardCollapse.textContent = elements.dashboardCard.classList.contains('card-collapsed') ? '+' : '–';
    }
}

function toggleSidebarCollapse() {
    const isMobile = window.innerWidth <= 767;
    if (isMobile) {
        elements.sidebar.classList.toggle('active');
    }
    elements.sidebar.classList.toggle('collapsed');
    const collapsed = elements.sidebar.classList.contains('collapsed');
    elements.sidebarCollapse.innerHTML = collapsed ? '&raquo;' : '&laquo;';
}

function setupEventListeners() {
    if (elements.sidebarToggle) {
        elements.sidebarToggle.addEventListener('click', () => {
            elements.sidebar.classList.toggle('active');
        });
    }

    if (elements.sidebarCollapse) {
        elements.sidebarCollapse.addEventListener('click', toggleSidebarCollapse);
    }

    if (elements.sidebarHeader) {
        elements.sidebarHeader.addEventListener('click', (e) => {
            const target = e.target;
            const isButton = target === elements.sidebarCollapse || target.closest('#sidebarCollapse');
            if (!isButton) {
                toggleSidebarCollapse();
            }
        });
    }

    if (elements.calendarCollapse) {
        elements.calendarCollapse.addEventListener('click', () => toggleCardCollapse('calendar'));
    }

    if (elements.dashboardCollapse) {
        elements.dashboardCollapse.addEventListener('click', () => toggleCardCollapse('dashboard'));
    }

    elements.calendarNav.addEventListener('click', (e) => {
        e.preventDefault();
        showView('calendar');
    });

    elements.dashboardNav.addEventListener('click', (e) => {
        e.preventDefault();
        showView('dashboard');
    });

    elements.prevMonth.addEventListener('click', () => {
        currentDate.setMonth(currentDate.getMonth() - 1);
        renderCalendar();
    });

    elements.nextMonth.addEventListener('click', () => {
        currentDate.setMonth(currentDate.getMonth() + 1);
        renderCalendar();
    });

    elements.todayBtn.addEventListener('click', () => {
        currentDate = new Date();
        renderCalendar();
    });

    elements.bookAppointmentBtn.addEventListener('click', () => {
        openModal();
    });

    elements.closeModal.addEventListener('click', () => {
        closeModal();
    });

    elements.cancelBtn.addEventListener('click', () => {
        closeModal();
    });

    elements.modal.addEventListener('click', (e) => {
        if (e.target === elements.modal) {
            closeModal();
        }
    });

    elements.appointmentForm.addEventListener('submit', (e) => {
        e.preventDefault();
        saveAppointment();
    });

    elements.updateFilter.addEventListener('click', () => {
        applyFilters();
    });

    elements.patientSearch.addEventListener('input', applyFilters);
    elements.doctorSearch.addEventListener('input', applyFilters);
}

function showView(view) {
    if (view === 'calendar') {
        elements.calendarView.classList.remove('hidden');
        elements.dashboardView.classList.add('hidden');
        elements.calendarNav.classList.add('active');
        elements.dashboardNav.classList.remove('active');
        elements.pageTitle.textContent = 'Calendar';
        renderCalendar();
    } else if (view === 'dashboard') {
        elements.calendarView.classList.add('hidden');
        elements.dashboardView.classList.remove('hidden');
        elements.calendarNav.classList.remove('active');
        elements.dashboardNav.classList.add('active');
        elements.pageTitle.textContent = 'Practice Dashboard';
        updateDashboard();
    }
}

function renderCalendar() {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
                       'July', 'August', 'September', 'October', 'November', 'December'];
    elements.currentMonth.textContent = `${monthNames[month]} ${currentDate.getDate()}, ${year}`;

    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const daysInPrevMonth = new Date(year, month, 0).getDate();

    elements.calendarDays.innerHTML = '';

    for (let i = firstDay - 1; i >= 0; i--) {
        const day = daysInPrevMonth - i;
        const dayElement = createDayElement(day, true, year, month - 1);
        elements.calendarDays.appendChild(dayElement);
    }

    for (let day = 1; day <= daysInMonth; day++) {
        const dayElement = createDayElement(day, false, year, month);
        elements.calendarDays.appendChild(dayElement);
    }

    const totalCells = elements.calendarDays.children.length;
    const remainingCells = 42 - totalCells;
    for (let day = 1; day <= remainingCells; day++) {
        const dayElement = createDayElement(day, true, year, month + 1);
        elements.calendarDays.appendChild(dayElement);
    }
}

function createDayElement(day, isOtherMonth, year, month) {
    const dayElement = document.createElement('div');
    dayElement.className = 'calendar-day';
    
    if (isOtherMonth) {
        dayElement.classList.add('other-month');
    }
    
    const today = new Date();
    const cellDate = new Date(year, month, day);
    if (cellDate.toDateString() === today.toDateString()) {
        dayElement.classList.add('today');
    }

    const dayNumber = document.createElement('div');
    dayNumber.className = 'day-number';
    dayNumber.textContent = day;
    dayElement.appendChild(dayNumber);

    const appointmentsList = document.createElement('div');
    appointmentsList.className = 'appointments-list';
    
    const dateStr = formatDate(cellDate);
    const dayAppointments = appointments.filter(apt => apt.date === dateStr);
    
    dayAppointments.forEach(apt => {
        const aptItem = document.createElement('div');
        aptItem.className = 'appointment-item';
        aptItem.innerHTML = `
            <div class="appointment-item-title">🩺 ${apt.patientName} (Dr.${apt.doctorName})</div>
            <div class="appointment-item-time">⏰ ${formatTime(apt.time)}</div>
        `;
        aptItem.addEventListener('click', (e) => {
            e.stopPropagation();
            editAppointment(apt.id);
        });
        appointmentsList.appendChild(aptItem);
    });
    
    dayElement.appendChild(appointmentsList);
    
    dayElement.addEventListener('click', () => {
        openModal(cellDate);
    });
    
    return dayElement;
}

function openModal(date = null) {
    editingAppointmentId = null;
    elements.appointmentForm.reset();
    elements.appointmentId.value = '';
    
    if (date) {
        elements.appointmentDate.value = formatDate(date);
    }
    
    elements.modal.classList.add('active');
}

function closeModal() {
    elements.modal.classList.remove('active');
    editingAppointmentId = null;
    elements.appointmentForm.reset();
}

function editAppointment(id) {
    const appointment = appointments.find(apt => apt.id === id);
    if (!appointment) return;
    
    editingAppointmentId = id;
    elements.appointmentId.value = id;
    elements.patientName.value = appointment.patientName;
    elements.doctorNameInput.value = appointment.doctorName;
    elements.hospitalName.value = appointment.hospitalName;
    elements.specialty.value = appointment.specialty;
    elements.appointmentDate.value = appointment.date;
    elements.appointmentTime.value = appointment.time;
    elements.reason.value = appointment.reason || '';
    
    elements.modal.classList.add('active');
}

function saveAppointment() {
    console.log('saveAppointment called');
    
    const appointmentData = {
        id: editingAppointmentId || generateId(),
        patientName: elements.patientName.value.trim(),
        doctorName: elements.doctorNameInput.value.trim(),
        hospitalName: elements.hospitalName.value.trim(),
        specialty: elements.specialty.value.trim(),
        date: elements.appointmentDate.value,
        time: elements.appointmentTime.value,
        reason: elements.reason.value.trim()
    };
    
    console.log('Appointment data:', appointmentData);
    
    if (!appointmentData.patientName || !appointmentData.doctorName || 
        !appointmentData.hospitalName || !appointmentData.specialty ||
        !appointmentData.date || !appointmentData.time) {
        alert('Please fill in all required fields');
        return;
    }

    if (editingAppointmentId) {
        const index = appointments.findIndex(apt => apt.id === editingAppointmentId);
        if (index !== -1) {
            appointments[index] = appointmentData;
        }
    } else {
        appointments.push(appointmentData);
    }
    
    console.log('Total appointments:', appointments.length);
    
    saveAppointmentsToStorage();
    closeModal();
    renderCalendar();
    updateDashboard();
    
    alert('Appointment saved successfully!');
}

function deleteAppointment(id) {
    if (confirm('Are you sure you want to delete this appointment?')) {
        appointments = appointments.filter(apt => apt.id !== id);
        saveAppointmentsToStorage();
        renderCalendar();
        updateDashboard();
    }
}

function updateDashboard() {
    filteredAppointments = [...appointments];
    renderAppointmentsTable();
}

function applyFilters() {
    const patientQuery = elements.patientSearch.value.toLowerCase().trim();
    const doctorQuery = elements.doctorSearch.value.toLowerCase().trim();
    const dateFrom = elements.dateFrom.value;
    const dateTo = elements.dateTo.value;
    
    filteredAppointments = appointments.filter(apt => {
        const matchesPatient = !patientQuery || apt.patientName.toLowerCase().includes(patientQuery);
        const matchesDoctor = !doctorQuery || apt.doctorName.toLowerCase().includes(doctorQuery);
        
        let matchesDate = true;
        if (dateFrom && dateTo) {
            matchesDate = apt.date >= dateFrom && apt.date <= dateTo;
        } else if (dateFrom) {
            matchesDate = apt.date >= dateFrom;
        } else if (dateTo) {
            matchesDate = apt.date <= dateTo;
        }
        
        return matchesPatient && matchesDoctor && matchesDate;
    });
    
    renderAppointmentsTable();
}

function renderAppointmentsTable() {
    elements.appointmentsTableBody.innerHTML = '';
    
    if (filteredAppointments.length === 0) {
        const row = document.createElement('tr');
        row.innerHTML = '<td colspan="7" style="text-align: center; padding: 20px; color: #999;">No appointments found</td>';
        elements.appointmentsTableBody.appendChild(row);
        return;
    }
    
    filteredAppointments.forEach(apt => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${apt.patientName}</td>
            <td>${apt.doctorName}</td>
            <td>${apt.hospitalName}</td>
            <td>${apt.specialty}</td>
            <td>${formatDateDisplay(apt.date)}</td>
            <td>${formatTime(apt.time)}</td>
            <td>
                <div class="table-actions">
                    <button class="action-btn edit" onclick="editAppointment('${apt.id}')" title="Edit">
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                            <path d="M11.5 2L14 4.5L5 13.5L2 14L2.5 11L11.5 2Z" stroke="currentColor" stroke-width="1.5"/>
                        </svg>
                    </button>
                    <button class="action-btn delete" onclick="deleteAppointment('${apt.id}')" title="Delete">
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                            <path d="M3 4H13M5 4V3C5 2.44772 5.44772 2 6 2H10C10.5523 2 11 2.44772 11 3V4M6 7V11M10 7V11M4 4H12V13C12 13.5523 11.5523 14 11 14H5C4.44772 14 4 13.5523 4 13V4Z" stroke="currentColor" stroke-width="1.5"/>
                        </svg>
                    </button>
                </div>
            </td>
        `;
        elements.appointmentsTableBody.appendChild(row);
    });
}

function saveAppointmentsToStorage() {
    localStorage.setItem('appointments', JSON.stringify(appointments));
}

function loadAppointmentsFromStorage() {
    const stored = localStorage.getItem('appointments');
    if (stored) {
        appointments = JSON.parse(stored);
    }
}

function generateId() {
    return 'apt_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

function formatDate(date) {
    if (typeof date === 'string') {
        date = new Date(date);
    }
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

function formatDateDisplay(dateStr) {
    const date = new Date(dateStr + 'T00:00:00');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const year = date.getFullYear();
    return `${month}/${day}/${year}`;
}

function formatTime(timeStr) {
    if (!timeStr) return '';
    
    const [hours, minutes] = timeStr.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    
    return `${displayHour}:${minutes} ${ampm}`;
}

document.addEventListener('DOMContentLoaded', init);

window.editAppointment = editAppointment;
window.deleteAppointment = deleteAppointment;

function toggleCardCollapse(which) {
    if (which === 'calendar') {
        const card = document.querySelector('.calendar-card');
        if (!card || !elements.calendarCollapse) return;
        card.classList.toggle('card-collapsed');
        elements.calendarCollapse.textContent = card.classList.contains('card-collapsed') ? '+' : '–';
    } else if (which === 'dashboard') {
        const card = elements.dashboardCard;
        if (!card || !elements.dashboardCollapse) return;
        card.classList.toggle('card-collapsed');
        elements.dashboardCollapse.textContent = card.classList.contains('card-collapsed') ? '+' : '–';
    }
}
