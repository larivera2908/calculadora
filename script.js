// ── Calculator State ──────────────────────────────
const state = {
  currentValue: '0',
  previousValue: null,
  operator: null,
  shouldResetDisplay: false,
  expression: '',
};

// ── DOM Elements ──────────────────────────────────
const displayValue = document.getElementById('displayValue');
const expression = document.getElementById('expression');
const calculator = document.getElementById('calculator');

// ── Helpers ───────────────────────────────────────
function formatNumber(num) {
  if (num === 'Error') return 'Error';
  const n = parseFloat(num);
  if (isNaN(n)) return '0';

  // Avoid overly long decimals
  if (num.includes('.') && !num.endsWith('.')) {
    const formatted = parseFloat(parseFloat(num).toPrecision(12));
    const str = formatted.toString();
    return str.length > 14 ? formatted.toExponential(6) : str;
  }
  return num;
}

function updateDisplay() {
  const formatted = formatNumber(state.currentValue);
  displayValue.textContent = formatted;
  expression.textContent = state.expression;

  // Shrink text if too long
  displayValue.classList.remove('shrink', 'shrink-more');
  if (formatted.length > 12) {
    displayValue.classList.add('shrink-more');
  } else if (formatted.length > 8) {
    displayValue.classList.add('shrink');
  }
}

function getOperatorSymbol(op) {
  const symbols = { '+': '+', '-': '−', '*': '×', '/': '÷' };
  return symbols[op] || op;
}

// ── Ripple Effect ─────────────────────────────────
function createRipple(e, button) {
  const existing = button.querySelector('.ripple');
  if (existing) existing.remove();

  const ripple = document.createElement('span');
  ripple.classList.add('ripple');

  const rect = button.getBoundingClientRect();
  const size = Math.max(rect.width, rect.height);
  ripple.style.width = ripple.style.height = size + 'px';
  ripple.style.left = (e.clientX - rect.left - size / 2) + 'px';
  ripple.style.top = (e.clientY - rect.top - size / 2) + 'px';

  button.appendChild(ripple);
  ripple.addEventListener('animationend', () => ripple.remove());
}

// ── Calculator Operations ─────────────────────────
function calculate(a, b, op) {
  const numA = parseFloat(a);
  const numB = parseFloat(b);

  switch (op) {
    case '+': return numA + numB;
    case '-': return numA - numB;
    case '*': return numA * numB;
    case '/':
      if (numB === 0) return 'Error';
      return numA / numB;
    default: return numB;
  }
}

function inputNumber(num) {
  if (state.shouldResetDisplay) {
    state.currentValue = num === '.' ? '0.' : num;
    state.shouldResetDisplay = false;
  } else {
    if (num === '.' && state.currentValue.includes('.')) return;
    if (state.currentValue === '0' && num !== '.') {
      state.currentValue = num;
    } else {
      state.currentValue += num;
    }
  }
  updateDisplay();
}

function inputOperator(op) {
  // Clear active state from all operator buttons
  document.querySelectorAll('.btn-operator').forEach(btn => btn.classList.remove('active'));

  if (state.operator && !state.shouldResetDisplay) {
    // Chain operations
    const result = calculate(state.previousValue, state.currentValue, state.operator);
    state.expression = formatNumber(result.toString()) + ' ' + getOperatorSymbol(op);
    state.currentValue = result.toString();
    state.previousValue = state.currentValue;
  } else {
    state.expression = formatNumber(state.currentValue) + ' ' + getOperatorSymbol(op);
    state.previousValue = state.currentValue;
  }

  state.operator = op;
  state.shouldResetDisplay = true;

  // Highlight active operator
  const activeBtn = document.querySelector(`[data-operator="${op}"]`);
  if (activeBtn) activeBtn.classList.add('active');

  updateDisplay();
}

function inputEquals() {
  if (!state.operator || state.previousValue === null) return;

  const result = calculate(state.previousValue, state.currentValue, state.operator);
  state.expression = formatNumber(state.previousValue) + ' ' + getOperatorSymbol(state.operator) + ' ' + formatNumber(state.currentValue) + ' =';
  state.currentValue = result.toString();
  state.previousValue = null;
  state.operator = null;
  state.shouldResetDisplay = true;

  document.querySelectorAll('.btn-operator').forEach(btn => btn.classList.remove('active'));
  updateDisplay();
}

function clear() {
  state.currentValue = '0';
  state.previousValue = null;
  state.operator = null;
  state.shouldResetDisplay = false;
  state.expression = '';

  document.querySelectorAll('.btn-operator').forEach(btn => btn.classList.remove('active'));
  updateDisplay();
}

function toggleSign() {
  if (state.currentValue === '0' || state.currentValue === 'Error') return;
  state.currentValue = state.currentValue.startsWith('-')
    ? state.currentValue.slice(1)
    : '-' + state.currentValue;
  updateDisplay();
}

function percent() {
  if (state.currentValue === 'Error') return;
  state.currentValue = (parseFloat(state.currentValue) / 100).toString();
  updateDisplay();
}

// ── Event Handling ────────────────────────────────
calculator.addEventListener('click', (e) => {
  const button = e.target.closest('.btn');
  if (!button) return;

  createRipple(e, button);

  if (button.dataset.number !== undefined) {
    // Remove operator highlight when typing new number
    document.querySelectorAll('.btn-operator').forEach(btn => btn.classList.remove('active'));
    inputNumber(button.dataset.number);
  } else if (button.dataset.operator) {
    inputOperator(button.dataset.operator);
  } else if (button.dataset.action) {
    switch (button.dataset.action) {
      case 'clear': clear(); break;
      case 'sign': toggleSign(); break;
      case 'percent': percent(); break;
      case 'equals': inputEquals(); break;
    }
  }
});

// ── Keyboard Support ──────────────────────────────
document.addEventListener('keydown', (e) => {
  if (e.key >= '0' && e.key <= '9') inputNumber(e.key);
  else if (e.key === '.') inputNumber('.');
  else if (e.key === '+') inputOperator('+');
  else if (e.key === '-') inputOperator('-');
  else if (e.key === '*') inputOperator('*');
  else if (e.key === '/') { e.preventDefault(); inputOperator('/'); }
  else if (e.key === 'Enter' || e.key === '=') inputEquals();
  else if (e.key === 'Escape') clear();
  else if (e.key === 'Backspace') {
    if (state.currentValue.length > 1) {
      state.currentValue = state.currentValue.slice(0, -1);
    } else {
      state.currentValue = '0';
    }
    updateDisplay();
  }
});

// ── Initial Render ────────────────────────────────
updateDisplay();
