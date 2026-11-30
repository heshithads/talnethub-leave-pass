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

  // Storage key for persistent browser localStorage
  const STORAGE_KEY = 'talenthub_leave_pass_data';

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

  // --- Save All Data to LocalStorage ---
  function saveAllToLocalStorage(data) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) {
      console.error('Failed to save to localStorage', e);
    }
  }

  // --- Load All Data from LocalStorage ---
  function loadAllFromLocalStorage() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch (e) {
      console.error('Failed to load from localStorage', e);
      return null;
    }
  }

  // --- Apply Data to UI Elements ---
  function applyDataToUI(data) {
    if (!data) return;

    // 1. Update Topbar
    const displayName = data.name && data.name.length > 15 ? data.name.substring(0, 14) + '...' : (data.name || 'Denagamage H...');
    document.getElementById('topbarUserName').textContent = displayName;
    document.getElementById('topbarUserRole').textContent = `Intern - ${data.traineeId || '3914'}`;

    // 2. Update Requests List View
    if (data.formattedDate) document.getElementById('requestsDateTitle').textContent = `Requests for ${data.formattedDate}`;
    if (data.timeSlot) document.getElementById('cardTimeSlot').textContent = data.timeSlot;
    if (data.purpose) document.getElementById('cardPurpose').textContent = `${data.purpose} Purpose`;
    if (data.reason) document.getElementById('cardReason').textContent = data.reason;
    if (data.nic) document.getElementById('cardNic').textContent = data.nic;
    if (data.submittedAt) document.getElementById('cardSubmittedAt').textContent = data.submittedAt;

    // 3. Update Leave Pass View
    if (data.expiresAt) document.getElementById('passExpiresTime').textContent = data.expiresAt;
    if (data.name) document.getElementById('passInternName').textContent = data.name;
    if (data.traineeId) document.getElementById('passTraineeId').textContent = data.traineeId;
    if (data.nic) document.getElementById('passNic').textContent = data.nic;
    if (data.formattedDate) document.getElementById('passDateText').textContent = data.formattedDate;
    if (data.timeSlot) document.getElementById('passTimeSlot').textContent = data.timeSlot;
    if (data.purpose) document.getElementById('passPurposeType').textContent = data.purpose;
    if (data.reason) document.getElementById('passPurposeDescription').textContent = data.reason;
    if (data.authorizer) document.getElementById('passAuthorizedBy').textContent = data.authorizer;
    if (data.authorizedTime) document.getElementById('passAuthorizedTime').textContent = data.authorizedTime;

    // 4. Pre-fill Form Inputs so user doesn't have to re-type
    if (data.name && document.getElementById('inputName')) document.getElementById('inputName').value = data.name;
    if (data.traineeId && document.getElementById('inputId')) document.getElementById('inputId').value = data.traineeId;
    if (data.nic && document.getElementById('inputNic')) document.getElementById('inputNic').value = data.nic;
    if (data.rawDate && document.getElementById('inputDate')) document.getElementById('inputDate').value = data.rawDate;
    if (data.timeSlot && document.getElementById('inputTime')) document.getElementById('inputTime').value = data.timeSlot;
    if (data.expiresAt && document.getElementById('inputExpiry')) document.getElementById('inputExpiry').value = data.expiresAt;
    if (data.purpose && document.getElementById('inputPurpose')) document.getElementById('inputPurpose').value = data.purpose;
    if (data.reason && document.getElementById('inputReason')) document.getElementById('inputReason').value = data.reason;
    if (data.authorizer && document.getElementById('inputAuthorizer')) document.getElementById('inputAuthorizer').value = data.authorizer;
    if (data.authDate && document.getElementById('inputAuthDate')) document.getElementById('inputAuthDate').value = data.authDate;
    if (data.authTime && document.getElementById('inputAuthTimePicker')) document.getElementById('inputAuthTimePicker').value = data.authTime;
  }

  // Initialize default date in pickers
  const today = new Date();
  const dateStr = today.toISOString().split('T')[0];
  const inputDate = document.getElementById('inputDate');
  if (inputDate && !inputDate.value) inputDate.value = dateStr;
  const inputAuthDate = document.getElementById('inputAuthDate');
  if (inputAuthDate && !inputAuthDate.value) inputAuthDate.value = dateStr;

  // Load and apply saved data if available
  const existingData = loadAllFromLocalStorage();
  if (existingData) {
    applyDataToUI(existingData);
  }

  // --- Modal Open & Close Handlers ---
  openModalBtn.addEventListener('click', () => {
    requestModal.classList.remove('hidden');
  });

  closeModalBtn.addEventListener('click', () => {
    requestModal.classList.add('hidden');
  });

  // Clicking on profile badge also opens the modal so user can quickly edit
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

  // --- Form Submit: Save everything to LocalStorage & Update UI ---
  leavePassForm.addEventListener('submit', (e) => {
    e.preventDefault();

    // Read form values
    const rawDate = document.getElementById('inputDate').value;
    const timeSlot = document.getElementById('inputTime').value.trim(); // 12h: e.g. 02:20
    const expiresAt = document.getElementById('inputExpiry').value.trim(); // 12h: e.g. 4:30 PM
    const name = document.getElementById('inputName').value.trim();
    const traineeId = document.getElementById('inputId').value.trim();
    const nic = document.getElementById('inputNic').value.trim();
    const purpose = document.getElementById('inputPurpose').value;
    const reason = document.getElementById('inputReason').value.trim();
    const authorizer = document.getElementById('inputAuthorizer').value.trim();
    const authDate = document.getElementById('inputAuthDate') ? document.getElementById('inputAuthDate').value : '';
    const authTime = document.getElementById('inputAuthTimePicker') ? document.getElementById('inputAuthTimePicker').value : '';

    const formattedDate = formatFullDate(rawDate);
    const formattedAuthStamp = formatAuthDateTime(authDate, authTime);
    const submittedAt = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

    // Pack all details into one object
    const passData = {
      rawDate,
      formattedDate,
      timeSlot,
      expiresAt,
      name,
      traineeId,
      nic,
      purpose,
      reason,
      authorizer,
      authDate,
      authTime,
      authorizedTime: formattedAuthStamp,
      submittedAt
    };

    // Save permanently to browser localStorage
    saveAllToLocalStorage(passData);

    // Apply new data to the entire UI
    applyDataToUI(passData);

    // Close Modal
    requestModal.classList.add('hidden');

    // Instantly transition to the Green "VALID PASS" view
    requestsView.classList.add('hidden');
    passView.classList.remove('hidden');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
});
