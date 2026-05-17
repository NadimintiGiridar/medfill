const API = 'http://localhost:5000/api';
let token = '';
let userId = '';
let selectedDate = new Date().toISOString().split('T')[0];

if ("Notification" in window && Notification.permission !== "granted") {
  Notification.requestPermission().then(permission => {
    if (permission === "granted") console.log("🔔 Notifications enabled");
  });
}

function showMsg(msg) {
  document.getElementById('msg').innerText = msg;
}

async function signup() {
  const username = document.getElementById('signupUsername').value;
  const password = document.getElementById('signupPassword').value;

  const res = await fetch(`${API}/signup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password })
  });

  const data = await res.json();
  showMsg(data.msg || 'Signup failed');
}

async function login() {
  const username = document.getElementById('loginUsername').value;
  const password = document.getElementById('loginPassword').value;

  const res = await fetch(`${API}/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password })
  });

  const data = await res.json();

  if (res.ok) {
    token = data.token;
    userId = data.userId;

    document.getElementById('auth-section')?.remove();
    document.querySelector('.sidebar').style.display = 'block';
    document.querySelector('.main-content').style.display = 'block';
    showSection('home');
    loadMedicines();
    loadProfile();
    showMsg('Login successful');
    document.body.classList.add('logged-in');
  } else {
    showMsg(data.msg || 'Login failed');
  }
}

function logout() {
  token = '';
  userId = '';
  location.reload();
}

async function addMedicine() {
  const name = document.getElementById('medName').value;
  const time = document.getElementById('medTime').value;

  const res = await fetch(`${API}/medicine/add`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userId, name, time, date: selectedDate })
  });

  const data = await res.json();
  showMsg(data.msg || 'Medicine added');
  showMedicinesForDate(selectedDate);
}

async function markTaken(id) {
  await fetch(`${API}/medicine/mark-taken`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id })
  });
  showMedicinesForDate(selectedDate);
}

async function deleteMed(id) {
  await fetch(`${API}/medicine/${id}`, {
    method: 'DELETE' });
  showMedicinesForDate(selectedDate);
}

async function loadMedicines() {
  showMedicinesForDate(selectedDate);
}

function showMedicinesForDate(dateStr) {
  fetch(`${API}/medicine/${userId}`)
    .then(res => res.json())
    .then(meds => {
      const filtered = meds.filter(m => m.date === dateStr);
      const list = document.getElementById('medList');
      list.innerHTML = '';
      filtered.forEach(med => {
        const li = document.createElement('li');
        li.innerHTML = `
          ${med.name} at ${med.time} ${med.taken ? '(Taken)' : ''}
          ${!med.taken ? `<button onclick="markTaken('${med._id}')">Mark Taken</button>` : ''}
          <button onclick="deleteMed('${med._id}')">Delete</button>
        `;
        list.appendChild(li);
      });
    });
}

setInterval(checkMedicineTime, 60000);

function checkMedicineTime() {
  if (!userId) return;

  const now = new Date();
  const currentTime = now.toTimeString().slice(0, 5);
  const today = new Date().toISOString().split('T')[0];

  fetch(`${API}/medicine/${userId}`)
    .then(res => res.json())
    .then(meds => {
      meds.forEach(med => {
        if (med.date === today && med.time === currentTime && !med.taken) {
          showNotification(`💊 Time to take: ${med.name}`);
        }
      });
    });
}

function showNotification(message) {
  if (Notification.permission === "granted") {
    new Notification("Medicine Reminder", {
      body: message,
      icon: "https://cdn-icons-png.flaticon.com/512/2920/2920322.png"
    });
  }
}

function toggleDarkMode() {
  document.body.classList.toggle('dark-mode');
  const isDark = document.body.classList.contains('dark-mode');
  document.getElementById('darkToggle').innerText = isDark ? '☀️ Light Mode' : '🌙 Dark Mode';
}

document.addEventListener('DOMContentLoaded', () => {
  const calendar = new VanillaCalendar('#calendar', {
    type: 'default',
    settings: {
      visibility: { weekend: true }
    },
    actions: {
      clickDay(event, self) {
        selectedDate = self.selectedDates[0];
        showMedicinesForDate(selectedDate);
      }
    }
  });
  calendar.init();
});

function showSection(sectionId) {
  document.querySelectorAll('.section').forEach(sec => {
    sec.style.display = 'none';
  });
  const target = document.getElementById(sectionId);
  if (target) target.style.display = 'block';
}

function saveSettings() {
  const soundEnabled = document.getElementById('soundToggle').checked;
  const frequency = document.getElementById('reminderFreq').value;
  const notifTime = document.getElementById('notifTime').value;

  localStorage.setItem('pharmaSettings', JSON.stringify({
    sound: soundEnabled,
    frequency,
    notifTime
  }));

  document.getElementById('settingsMsg').textContent = 'Settings saved successfully!';
}

async function loadProfile() {
  const res = await fetch(`${API}/profile/${userId}`);
  const data = await res.json();
  document.getElementById('profileUsername').textContent = data.username;
  document.getElementById('profileCreated').textContent = new Date(data.createdAt).toLocaleDateString();
  document.getElementById('editUsername').value = data.username;

  // Count medicines
  fetch(`${API}/medicine/${userId}`)
    .then(res => res.json())
    .then(meds => {
      document.getElementById('profileMedCount').textContent = meds.length;
    });
}

async function updateProfile() {
  const newUsername = document.getElementById('editUsername').value;
  const res = await fetch(`${API}/profile/${userId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: newUsername })
  });

  const data = await res.json();
  document.getElementById('profileUsername').textContent = data.user.username;
  showMsg(data.msg || 'Username updated');
}
