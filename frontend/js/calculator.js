const API_BASE = localStorage.getItem('API_BASE') || 'http://localhost:4000/api';

const formEl = document.getElementById('calc-form');
const resultEl = document.getElementById('result');

function renderResult({ riskScore, recommendedAllocation, category }) {
  resultEl.innerHTML = `
    <div class="metric"><span class="label">Risk Score</span> <span class="value">${riskScore}</span></div>
    <p class="muted">Category: <strong>${category}</strong></p>
    <ul class="list">
      <li>Stocks: <strong>${recommendedAllocation.stocks}%</strong></li>
      <li>Bonds: <strong>${recommendedAllocation.bonds}%</strong></li>
      <li>Cash: <strong>${recommendedAllocation.cash}%</strong></li>
    </ul>
  `;
}

formEl.addEventListener('submit', async (e) => {
  e.preventDefault();
  const amount = Number(document.getElementById('amount').value);
  const tolerance = Number(document.getElementById('tolerance').value);
  const volatility = Number(document.getElementById('volatility').value);
  const horizon = Number(document.getElementById('horizon').value);
  const user = JSON.parse(localStorage.getItem('user') || 'null');

  try {
    const res = await fetch(`${API_BASE}/risk/calculate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        investmentAmount: amount,
        riskTolerance: tolerance,
        volatility,
        timeHorizonYears: horizon,
        userId: user?.id
      })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to calculate');
    renderResult(data);
  } catch (err) {
    resultEl.innerHTML = `<p class="error">${err.message}</p>`;
  }
});
