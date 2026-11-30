// ============================================================
// TalentHub Leave Pass - Main JavaScript Application Logic
// ============================================================

document.addEventListener('DOMContentLoaded', () => {
  // DOM Elements
  const requestsView = document.getElementById('requestsView');
  const passView = document.getElementById('passView');
  const requestModal = document.getElementById('requestModal');
  const openModalBtn = document.getElementById('openModalBtn');
  const closeModalBtn = document.getElementById('closeModalBtn');
  const btnViewPass = document.getElementById('btnViewPass');
  const btnBackToRequests = document.getElementById('btnBackToRequests');
  const leavePassForm = document.getElementById('leavePassForm');

  // Accordion elements
  const accordionToggle = document.getElementById('accordionToggle');
  const accordionBody = document.getElementById('accordionBody');
  const accordionIcon = document.getElementById('accordionIcon');

  // Real-time Live Clock elements
  const liveDigitalTime = document.getElementById('liveDigitalTime');
  const liveDigitalDate = document.getElementById('liveDigitalDate');

  // Set default date to today in the date pickers
  const today = new Date();
  const dateStr = today.toISOString().split('T')[0];
  const inputDate = document.getElementById('inputDate');
  if (inputDate) {
    inputDate.value = dateStr;
  }
  const inputAuthDate = document.getElementById('inputAuthDate');
  if (inputAuthDate) {
    inputAuthDate.value = dateStr;
  }

  // --- Real-time Digital Clock Updater (Updates every 1 second) ---
  function updateLiveClock() {
    const now = new Date();
    
    // Format Time: HH:MM:SS AM/PM (12-hour format)
    let hours = now.getHours();
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12;
    hours = hours ? hours : 12; // 0 becomes 12
    const strHours = String(hours).padStart(2, '0');
    
    liveDigitalTime.textContent = `${strHours}:${minutes}:${seconds} ${ampm}`;

    // Format Date: TUE, OCT 27
    const days = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
    const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
    const dayName = days[now.getDay()];
    const monthName = months[now.getMonth()];
    const dayNumber = now.getDate();

    liveDigitalDate.textContent = `${dayName}, ${monthName} ${dayNumber}`;
  }

  // Run clock immediately and start interval
  updateLiveClock();
  setInterval(updateLiveClock, 1000);

  // --- Load previously saved details if available in localStorage ---
  const savedName = localStorage.getItem('internName');
  const savedId = localStorage.getItem('internId');
  const savedNic = localStorage.getItem('internNic');

  if (savedName) {
    document.getElementById('inputName').value = savedName;
    document.getElementById('passInternName').textContent = savedName;
    document.getElementById('topbarUserName').textContent = savedName.length > 15 ? savedName.substring(0, 14) + '...' : savedName;
  }
  if (savedId) {
    document.getElementById('inputId').value = savedId;
    document.getElementById('passTraineeId').textContent = savedId;
    document.getElementById('topbarUserRole').textContent = `Intern - ${savedId}`;
  }
  if (savedNic) {
    document.getElementById('inputNic').value = savedNic;
    document.getElementById('passNic').textContent = savedNic;
    document.getElementById('cardNic').textContent = savedNic;
  }

  // --- Modal Open & Close Handlers ---
  openModalBtn.addEventListener('click', () => {
    requestModal.classList.remove('hidden');
  });

  closeModalBtn.addEventListener('click', () => {
    requestModal.classList.add('hidden');
  });

  // Clicking on profile badge also opens the modal so user can quickly edit name/ID
  const topbarProfileBadge = document.getElementById('topbarProfileBadge');
  if (topbarProfileBadge) {
    topbarProfileBadge.addEventListener('click', () => {
      requestModal.classList.remove('hidden');
    });
  }

  // Close modal if user clicks outside of modal content
  window.addEventListener('click', (e) => {
    if (e.target === requestModal) {
      requestModal.classList.add('hidden');
    }
  });

  // --- View Switching (Requests list <-> Leave Pass) ---
  btnViewPass.addEventListener('click', () => {
    requestsView.classList.add('hidden');
    passView.classList.remove('hidden');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  btnBackToRequests.addEventListener('click', () => {
    passView.classList.add('hidden');
    requestsView.classList.remove('hidden');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  // --- Accordion Toggle on Requests Card ---
  accordionToggle.addEventListener('click', () => {
    const isHidden = accordionBody.style.display === 'none';
    accordionBody.style.display = isHidden ? 'flex' : 'none';
    accordionIcon.className = isHidden ? 'fa-solid fa-chevron-up' : 'fa-solid fa-chevron-down';
  });

  // --- Helper function to format readable full date (e.g. Tuesday, October 27, 2026) ---
  function formatFullDate(dateString) {
    if (!dateString) return 'Tuesday, October 27, 2026';
    const d = new Date(dateString + 'T00:00:00');
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    return d.toLocaleDateString('en-US', options);
  }

  // --- Helper function to format Authorization Date & Time to: "OCT 27, 12:57 PM" ---
  function formatAuthDateTime(dateVal, timeVal) {
    if (!dateVal || !timeVal) return 'OCT 27, 12:57 PM';
    const d = new Date(dateVal + 'T00:00:00');
    const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
    const month = months[d.getMonth()];
    const day = d.getDate();

    const [h, m] = timeVal.split(':');
    let hour = parseInt(h, 10);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    hour = hour % 12 || 12;

    return `${month} ${day}, ${hour}:${m} ${ampm}`;
  }

  // --- Form Submit: Update UI with Selected 12-hour Date & Time & Intern details ---
  leavePassForm.addEventListener('submit', (e) => {
    e.preventDefault();

    // Read form values
    const selectedDate = document.getElementById('inputDate').value;
    const selectedTime = document.getElementById('inputTime').value.trim(); // 12h: e.g. 02:20
    const selectedExpiry = document.getElementById('inputExpiry').value.trim(); // 12h: e.g. 4:30 PM
    const name = document.getElementById('inputName').value.trim();
    const traineeId = document.getElementById('inputId').value.trim();
    const nic = document.getElementById('inputNic').value.trim();
    const purpose = document.getElementById('inputPurpose').value;
    const reason = document.getElementById('inputReason').value.trim();
    const authorizer = document.getElementById('inputAuthorizer').value.trim();
    const authDateVal = document.getElementById('inputAuthDate') ? document.getElementById('inputAuthDate').value : '';
    const authTimeVal = document.getElementById('inputAuthTimePicker') ? document.getElementById('inputAuthTimePicker').value : '';
    const formattedAuthStamp = formatAuthDateTime(authDateVal, authTimeVal);

    // Save to LocalStorage so inputs remember user choices across reloads
    localStorage.setItem('internName', name);
    localStorage.setItem('internId', traineeId);
    localStorage.setItem('internNic', nic);

    const formattedDate = formatFullDate(selectedDate);

    // 1. Update Request List View
    document.getElementById('requestsDateTitle').textContent = `Requests for ${formattedDate}`;
    document.getElementById('cardTimeSlot').textContent = selectedTime;
    document.getElementById('cardPurpose').textContent = `${purpose} Purpose`;
    document.getElementById('cardReason').textContent = reason;
    document.getElementById('cardNic').textContent = nic;
    document.getElementById('cardSubmittedAt').textContent = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

    // 2. Update Topbar details
    document.getElementById('topbarUserName').textContent = name.length > 15 ? name.substring(0, 14) + '...' : name;
    document.getElementById('topbarUserRole').textContent = `Intern - ${traineeId}`;

    // 3. Update Leave Pass View (Valid Pass Screen)
    document.getElementById('passExpiresTime').textContent = selectedExpiry;
    document.getElementById('passInternName').textContent = name;
    document.getElementById('passTraineeId').textContent = traineeId;
    document.getElementById('passNic').textContent = nic;
    document.getElementById('passDateText').textContent = formattedDate;
    document.getElementById('passTimeSlot').textContent = selectedTime;
    document.getElementById('passPurposeType').textContent = purpose;
    document.getElementById('passPurposeDescription').textContent = reason;
    document.getElementById('passAuthorizedBy').textContent = authorizer;
    
    // Set authorized timestamp from user-selected date and time pickers
    document.getElementById('passAuthorizedTime').textContent = formattedAuthStamp;

    // Close Modal
    requestModal.classList.add('hidden');

    // Instantly transition to the Green "VALID PASS" view
    requestsView.classList.add('hidden');
    passView.classList.remove('hidden');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
});
