const API_BASE = '/api/students.php';

const tbody = document.getElementById('students-tbody');
const rowTemplate = document.getElementById('row-template');

const form = document.getElementById('student-form');
const idInput = document.getElementById('student-id');
const firstNameInput = document.getElementById('first_name');
const lastNameInput = document.getElementById('last_name');
const emailInput = document.getElementById('email');
const phoneInput = document.getElementById('phone');
const dobInput = document.getElementById('dob');

const refreshBtn = document.getElementById('refresh-btn');
const resetBtn = document.getElementById('reset-btn');

function formatDate(dateString) {
  if (!dateString) return '';
  try {
    const date = new Date(dateString);
    if (Number.isNaN(date.getTime())) return dateString;
    return date.toISOString().slice(0, 10);
  } catch { return dateString; }
}

async function fetchStudents() {
  const res = await fetch(API_BASE);
  if (!res.ok) throw new Error('Failed to fetch');
  return res.json();
}

async function createStudent(payload) {
  const res = await fetch(API_BASE, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
  if (!res.ok) throw new Error('Create failed');
  return res.json();
}

async function updateStudent(id, payload) {
  const url = `${API_BASE}?id=${encodeURIComponent(id)}`;
  const res = await fetch(url, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
  if (!res.ok) throw new Error('Update failed');
  return res.json();
}

async function deleteStudent(id) {
  const url = `${API_BASE}?id=${encodeURIComponent(id)}`;
  const res = await fetch(url, { method: 'DELETE' });
  if (!res.ok) throw new Error('Delete failed');
  return res.json();
}

function renderRows(students) {
  tbody.innerHTML = '';
  students.forEach((s) => {
    const clone = rowTemplate.content.cloneNode(true);
    clone.querySelector('.cell-id').textContent = s.id;
    clone.querySelector('.cell-name').textContent = `${s.first_name} ${s.last_name}`;
    clone.querySelector('.cell-email').textContent = s.email || '';
    clone.querySelector('.cell-phone').textContent = s.phone || '';
    clone.querySelector('.cell-dob').textContent = formatDate(s.dob);

    const editBtn = clone.querySelector('.edit');
    const delBtn = clone.querySelector('.delete');

    editBtn.addEventListener('click', () => {
      idInput.value = s.id;
      firstNameInput.value = s.first_name || '';
      lastNameInput.value = s.last_name || '';
      emailInput.value = s.email || '';
      phoneInput.value = s.phone || '';
      dobInput.value = formatDate(s.dob) || '';
      firstNameInput.focus();
    });

    delBtn.addEventListener('click', async () => {
      if (!confirm('Delete this student?')) return;
      try {
        await deleteStudent(s.id);
        await loadAndRender();
      } catch (e) {
        alert(e.message || 'Delete failed');
      }
    });

    tbody.appendChild(clone);
  });
}

async function loadAndRender() {
  try {
    const students = await fetchStudents();
    renderRows(students);
  } catch (e) {
    console.error(e);
    alert('Failed to load students');
  }
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const id = idInput.value.trim();
  const payload = {
    first_name: firstNameInput.value.trim(),
    last_name: lastNameInput.value.trim(),
    email: emailInput.value.trim(),
    phone: phoneInput.value.trim() || null,
    dob: dobInput.value || null,
  };

  try {
    if (id) {
      await updateStudent(id, payload);
    } else {
      await createStudent(payload);
    }
    form.reset();
    idInput.value = '';
    await loadAndRender();
  } catch (e) {
    alert(e.message || 'Operation failed');
  }
});

resetBtn.addEventListener('click', () => {
  form.reset();
  idInput.value = '';
});

refreshBtn.addEventListener('click', () => loadAndRender());

loadAndRender();
