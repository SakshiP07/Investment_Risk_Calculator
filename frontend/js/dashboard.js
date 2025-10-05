const API_BASE = localStorage.getItem('API_BASE') || 'http://localhost:4000/api';

const user = JSON.parse(localStorage.getItem('user') || 'null');
const authLink = document.getElementById('auth-link');
const riskScoreEl = document.getElementById('risk-score');
const riskCategoryEl = document.getElementById('risk-category');
const stocksBar = document.getElementById('alloc-stocks');
const bondsBar = document.getElementById('alloc-bonds');
const cashBar = document.getElementById('alloc-cash');
const stocksLabel = document.getElementById('stocks-label');
const bondsLabel = document.getElementById('bonds-label');
const cashLabel = document.getElementById('cash-label');
const recentList = document.getElementById('recent-list');

if (user) {
  authLink.textContent = 'Logout';
  authLink.href = '#';
  authLink.addEventListener('click', () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.reload();
  });
}

function renderAlloc({ stocks, bonds, cash }) {
  stocksBar.style.width = `${stocks}%`;
  bondsBar.style.width = `${bonds}%`;
  cashBar.style.width = `${cash}%`;
  stocksLabel.textContent = `${stocks}%`;
  bondsLabel.textContent = `${bonds}%`;
  cashLabel.textContent = `${cash}%`;
}

async function loadRecent() {
  if (!user) return;
  const res = await fetch(`${API_BASE}/risk/history/${user.id}`);
  const data = await res.json();
  recentList.innerHTML = '';
  (data.slice(0, 5)).forEach(item => {
    const li = document.createElement('li');
    const date = new Date(item.createdAt).toLocaleString();
    li.innerHTML = `
      <span>${date}</span>
      <span>Score: <strong>${item.result.riskScore}</strong> • ${item.result.category}</span>
    `;
    recentList.appendChild(li);
  });
  if (data[0]) {
    riskScoreEl.textContent = data[0].result.riskScore;
    riskCategoryEl.textContent = data[0].result.category;
    renderAlloc(data[0].result.recommendedAllocation);
  }
}

loadRecent();
