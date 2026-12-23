const DB_KEY = 'bitbucks_accounts_db_v2';
const SESSION_KEY = 'bitbucks_active_email_v2';

// Load all registered accounts and global exchange rate
let db = JSON.parse(localStorage.getItem(DB_KEY)) || {
  rate: 2.50,
  users: {}
};

let activeEmail = localStorage.getItem(SESSION_KEY) || null;
let isRegisterMode = false;
let mineClicks = 0;

const CLICKS_REQUIRED = 5;
const MINE_REWARD = 15.00;

// DOM Elements
const authView = document.getElementById('authView');
const dashboardView = document.getElementById('dashboardView');
const userControls = document.getElementById('userControls');
const userEmailDisplay = document.getElementById('userEmailDisplay');
const logoutBtn = document.getElementById('logoutBtn');

const authTitle = document.getElementById('authTitle');
const authSubtitle = document.getElementById('authSubtitle');
const authForm = document.getElementById('authForm');
const emailInput = document.getElementById('emailInput');
const passwordInput = document.getElementById('passwordInput');
const authSubmitBtn = document.getElementById('authSubmitBtn');
const authSwitchText = document.getElementById('authSwitchText');
const toggleAuthModeBtn = document.getElementById('toggleAuthModeBtn');

const walletIdDisplay = document.getElementById('walletIdDisplay');
const balanceDisplay = document.getElementById('balanceDisplay');
const usdRateEl = document.getElementById('usdRate');
const usdTotalEl = document.getElementById('usdTotal');
const rateChangeEl = document.getElementById('rateChange');

const mineBtn = document.getElementById('mineBtn');
const mineProgress = document.getElementById('mineProgress');
const sendBtn = document.getElementById('sendBtn');
const recipientInput = document.getElementById('recipientInput');
const amountInput = document.getElementById('amountInput');
const txList = document.getElementById('txList');

function saveDB() {
  localStorage.setItem(DB_KEY, JSON.stringify(db));
}

function getCurrentUser() {
  return activeEmail ? db.users[activeEmail] : null;
}

// Toggle Sign In vs Create Account
toggleAuthModeBtn.addEventListener('click', () => {
  isRegisterMode = !isRegisterMode;
  authTitle.textContent = isRegisterMode ? 'Create Bitbucks Account' : 'Sign In to Bitbucks';
  authSubtitle.textContent = isRegisterMode
    ? 'Register an email to claim 100.00 free BTB.'
    : 'Access your virtual BTB wallet using your email.';
  authSubmitBtn.textContent = isRegisterMode ? 'Create Account' : 'Sign In';
  authSwitchText.textContent = isRegisterMode ? 'Already have an account?' : "Don't have an account?";
  toggleAuthModeBtn.textContent = isRegisterMode ? 'Sign In' : 'Create one';
});

// Handle Login / Registration
authForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const email = emailInput.value.trim().toLowerCase();
  const password = passwordInput.value;

  if (isRegisterMode) {
    if (db.users[email]) {
      alert('An account with this email already exists. Please sign in.');
      return;
    }
    db.users[email] = {
      email,
      password,
      walletId: 'BTB-' + Math.floor(1000 + Math.random() * 9000),
      balance: 100.00,
      transactions: [
        {
          title: 'Welcome Signup Bonus',
          amount: 100.00,
          type: 'in',
          time: new Date().toLocaleString()
        }
      ]
    };
    saveDB();
  } else {
    const user = db.users[email];
    if (!user || user.password !== password) {
      alert('Invalid email or password.');
      return;
    }
  }

  activeEmail = email;
  localStorage.setItem(SESSION_KEY, activeEmail);
  emailInput.value = '';
  passwordInput.value = '';
  renderApp();
});

// Log Out
logoutBtn.addEventListener('click', () => {
  activeEmail = null;
  mineClicks = 0;
  mineProgress.style.width = '0%';
  mineBtn.textContent = `Hash Block (0/${CLICKS_REQUIRED})`;
  localStorage.removeItem(SESSION_KEY);
  renderApp();
});

// Render UI
function renderApp() {
  const user = getCurrentUser();

  if (!user) {
    authView.classList.remove('hidden');
    dashboardView.classList.add('hidden');
    userControls.classList.add('hidden');
    return;
  }

  authView.classList.add('hidden');
  dashboardView.classList.remove('hidden');
  userControls.classList.remove('hidden');

  userEmailDisplay.textContent = user.email;
  walletIdDisplay.textContent = `ID: ${user.walletId}`;
  balanceDisplay.textContent = `${user.balance.toFixed(2)} BTB`;
  usdRateEl.textContent = db.rate.toFixed(2);
  usdTotalEl.textContent = (user.balance * db.rate).toFixed(2);

  txList.innerHTML = '';
  user.transactions.forEach(tx => {
    const li = document.createElement('li');
    li.className = 'tx-item';
    const sign = tx.type === 'in' ? '+' : '-';
    const cls = tx.type === 'in' ? 'tx-plus' : 'tx-minus';

    li.innerHTML = `
      <div class="tx-meta">
        <span class="tx-title">${tx.title}</span>
        <span class="tx-time">${tx.time}</span>
      </div>
      <span class="${cls}">${sign}${tx.amount.toFixed(2)} BTB</span>
    `;
    txList.appendChild(li);
  });
}

// Mine Bitbucks
mineBtn.addEventListener('click', () => {
  const user = getCurrentUser();
  if (!user) return;

  mineClicks++;
  const pct = (mineClicks / CLICKS_REQUIRED) * 100;
  mineProgress.style.width = `${pct}%`;

  if (mineClicks >= CLICKS_REQUIRED) {
    user.balance += MINE_REWARD;
    user.transactions.unshift({
      title: 'Block Mining Reward',
      amount: MINE_REWARD,
      type: 'in',
      time: new Date().toLocaleString()
    });
    saveDB();
    renderApp();

    mineClicks = 0;
    setTimeout(() => {
      mineProgress.style.width = '0%';
      mineBtn.textContent = `Hash Block (0/${CLICKS_REQUIRED})`;
    }, 200);
  } else {
    mineBtn.textContent = `Hash Block (${mineClicks}/${CLICKS_REQUIRED})`;
  }
});

// Send Bitbucks to Another Email
sendBtn.addEventListener('click', () => {
  const sender = getCurrentUser();
  if (!sender) return;

  const recipientEmail = recipientInput.value.trim().toLowerCase();
  const amount = parseFloat(amountInput.value);

  if (!recipientEmail || !recipientEmail.includes('@')) {
    alert('Please enter a valid recipient email address.');
    return;
  }
  if (recipientEmail === sender.email) {
    alert('You cannot send Bitbucks to your own email.');
    return;
  }
  if (isNaN(amount) || amount <= 0) {
    alert('Please enter an amount greater than 0.');
    return;
  }
  if (amount > sender.balance) {
    alert('Insufficient Bitbucks balance!');
    return;
  }

  const timestamp = new Date().toLocaleString();

  // Deduct from sender
  sender.balance -= amount;
  sender.transactions.unshift({
    title: `Sent to ${recipientEmail}`,
    amount,
    type: 'out',
    time: timestamp
  });

  // Credit recipient if they have a registered account
  if (db.users[recipientEmail]) {
    db.users[recipientEmail].balance += amount;
    db.users[recipientEmail].transactions.unshift({
      title: `Received from ${sender.email}`,
      amount,
      type: 'in',
      time: timestamp
    });
  }

  saveDB();
  renderApp();
  recipientInput.value = '';
  amountInput.value = '';
});

// Simulated Market Ticker
setInterval(() => {
  const changePct = (Math.random() - 0.48) * 0.06;
  db.rate = Math.max(0.10, db.rate * (1 + changePct));
  const displayPct = (changePct * 100).toFixed(2);

  rateChangeEl.textContent = `${changePct >= 0 ? '+' : ''}${displayPct}%`;
  rateChangeEl.className = `badge ${changePct >= 0 ? 'up' : 'down'}`;

  const user = getCurrentUser();
  if (user) {
    usdRateEl.textContent = db.rate.toFixed(2);
    usdTotalEl.textContent = (user.balance * db.rate).toFixed(2);
  }
  saveDB();
}, 4000);

// Initialize
renderApp();
