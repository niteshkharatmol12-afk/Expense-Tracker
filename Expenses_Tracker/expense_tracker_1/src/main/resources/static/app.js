const API = '/api/expenses';
let expenses = [];

const form = document.getElementById('expenseForm');
const formMessage = document.getElementById('formMessage');
const list = document.getElementById('expenseList');
const searchInput = document.getElementById('searchInput');
const categoryFilter = document.getElementById('categoryFilter');

const currency = value => new Intl.NumberFormat('en-IN', {
  style: 'currency', currency: 'INR', maximumFractionDigits: 2
}).format(Number(value || 0));

const dateLabel = value => {
  if (!value) return '';
  return new Date(`${value}T00:00:00`).toLocaleDateString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric'
  });
};

const categoryIcons = {
  Food: '🍲', Transport: '🚌', Shopping: '🛍️', Bills: '🧾',
  Health: '💊', Education: '📚', Entertainment: '🎬',
  Rent: '🏠', Travel: '✈️', Other: '💳'
};

document.getElementById('todayLabel').textContent = new Date().toLocaleDateString('en-IN', {
  weekday: 'short', day: 'numeric', month: 'short', year: 'numeric'
});
document.getElementById('expenseDate').value = new Date().toISOString().slice(0, 10);

async function request(url, options = {}) {
  const response = await fetch(url, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options
  });
  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    try {
      const body = await response.json();
      message = body.message || body.detail || message;
    } catch (_) {}
    throw new Error(message);
  }
  if (response.status === 204) return null;
  return response.json();
}

async function loadExpenses() {
  list.innerHTML = '<div class="empty-state">Loading expenses...</div>';
  try {
    expenses = await request(API);
    render();
  } catch (error) {
    list.innerHTML = `<div class="empty-state">Could not load expenses. Check that Spring Boot and MySQL are running.<br>${escapeHtml(error.message)}</div>`;
  }
}

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[char]));
}

function render() {
  const total = expenses.reduce((sum, item) => sum + Number(item.amount), 0);
  const now = new Date();
  const monthTotal = expenses.filter(item => {
    const date = new Date(`${item.expenseDate}T00:00:00`);
    return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
  }).reduce((sum, item) => sum + Number(item.amount), 0);

  document.getElementById('totalAmount').textContent = currency(total);
  document.getElementById('expenseCount').textContent = expenses.length;
  document.getElementById('monthAmount').textContent = currency(monthTotal);

  const term = searchInput.value.trim().toLowerCase();
  const category = categoryFilter.value;
  const filtered = expenses.filter(item =>
    (!category || item.category === category) &&
    [item.title, item.category, item.notes].some(value => String(value || '').toLowerCase().includes(term))
  );
  document.getElementById('listCount').textContent = `${filtered.length} ${filtered.length === 1 ? 'item' : 'items'}`;

  if (!filtered.length) {
    list.innerHTML = `<div class="empty-state">${expenses.length ? 'No expenses match your filters.' : 'No expenses yet. Add your first one using the form.'}</div>`;
    document.getElementById('emptyHint').classList.toggle('hidden', !expenses.length);
    return;
  }
  document.getElementById('emptyHint').classList.add('hidden');
  list.innerHTML = filtered.map(item => `
    <div class="expense-row">
      <div class="category-icon">${categoryIcons[item.category] || '💳'}</div>
      <div class="expense-info">
        <h4 title="${escapeHtml(item.title)}">${escapeHtml(item.title)}</h4>
        <div class="expense-meta"><span class="category-tag">${escapeHtml(item.category)}</span><span>${dateLabel(item.expenseDate)}</span></div>
        ${item.notes ? `<div class="expense-meta" style="margin-top:5px">${escapeHtml(item.notes)}</div>` : ''}
      </div>
      <div class="expense-right">
        <div class="expense-amount">${currency(item.amount)}</div>
        <div class="row-actions">
          <button class="action-btn" data-action="edit" data-id="${item.id}">Edit</button>
          <button class="action-btn delete" data-action="delete" data-id="${item.id}">Delete</button>
        </div>
      </div>
    </div>`).join('');
}

form.addEventListener('submit', async event => {
  event.preventDefault();
  formMessage.textContent = '';
  formMessage.classList.remove('error');
  const id = document.getElementById('expenseId').value;
  const payload = {
    title: document.getElementById('title').value.trim(),
    amount: Number(document.getElementById('amount').value),
    category: document.getElementById('category').value,
    expenseDate: document.getElementById('expenseDate').value,
    notes: document.getElementById('notes').value.trim()
  };
  if (!payload.title || !payload.category || !payload.expenseDate || payload.amount <= 0) {
    formMessage.textContent = 'Please enter a name, positive amount, category and date.';
    formMessage.classList.add('error');
    return;
  }
  const button = document.getElementById('saveButton');
  button.disabled = true;
  button.textContent = 'Saving...';
  try {
    await request(id ? `${API}/${id}` : API, {
      method: id ? 'PUT' : 'POST',
      body: JSON.stringify(payload)
    });
    resetForm();
    formMessage.textContent = id ? 'Expense updated successfully.' : 'Expense saved successfully.';
    await loadExpenses();
  } catch (error) {
    formMessage.textContent = error.message;
    formMessage.classList.add('error');
  } finally {
    button.disabled = false;
    button.innerHTML = 'Save expense <span>→</span>';
  }
});

function resetForm() {
  form.reset();
  document.getElementById('expenseId').value = '';
  document.getElementById('expenseDate').value = new Date().toISOString().slice(0, 10);
  document.getElementById('formHeading').textContent = 'Add an expense';
  document.getElementById('saveButton').innerHTML = 'Save expense <span>→</span>';
  document.getElementById('cancelEdit').classList.add('hidden');
}

document.getElementById('cancelEdit').addEventListener('click', resetForm);

list.addEventListener('click', async event => {
  const button = event.target.closest('button[data-action]');
  if (!button) return;
  const id = Number(button.dataset.id);
  const item = expenses.find(expense => expense.id === id);
  if (!item) return;
  if (button.dataset.action === 'edit') {
    document.getElementById('expenseId').value = item.id;
    document.getElementById('title').value = item.title;
    document.getElementById('amount').value = item.amount;
    document.getElementById('category').value = item.category;
    document.getElementById('expenseDate').value = item.expenseDate;
    document.getElementById('notes').value = item.notes || '';
    document.getElementById('formHeading').textContent = 'Edit expense';
    document.getElementById('saveButton').innerHTML = 'Update expense <span>→</span>';
    document.getElementById('cancelEdit').classList.remove('hidden');
    document.getElementById('formHeading').scrollIntoView({ behavior: 'smooth', block: 'center' });
  } else if (button.dataset.action === 'delete') {
    if (!confirm(`Delete "${item.title}"? This cannot be undone.`)) return;
    try {
      await request(`${API}/${id}`, { method: 'DELETE' });
      await loadExpenses();
    } catch (error) {
      alert(`Could not delete expense: ${error.message}`);
    }
  }
});

searchInput.addEventListener('input', render);
categoryFilter.addEventListener('change', render);
loadExpenses();
