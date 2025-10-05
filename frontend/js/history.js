const API_BASE = localStorage.getItem('API_BASE') || 'http://localhost:4000/api';
const listEl = document.getElementById('history-list');
const emptyEl = document.getElementById('empty');
const user = JSON.parse(localStorage.getItem('user') || 'null');

async function loadHistory() {
  if (!user) {
    emptyEl.textContent = 'Login to see your history.';
    emptyEl.style.display = 'block';
    return;
  }
  const res = await fetch(`${API_BASE}/risk/history/${user.id}`);
  const data = await res.json();
  listEl.innerHTML = '';
  if (!data.length) {
    emptyEl.style.display = 'block';
    return;
  }
  data.forEach(item => {
    const li = document.createElement('li');
    const date = new Date(item.createdAt).toLocaleString();
    const { riskScore, category, recommendedAllocation } = item.result;
    li.innerHTML = `
      <span>${date}</span>
      <span>Score: <strong>${riskScore}</strong> • ${category} • S:${recommendedAllocation.stocks}% B:${recommendedAllocation.bonds}% C:${recommendedAllocation.cash}%</span>
    `;
    listEl.appendChild(li);
  });
}

loadHistory();
