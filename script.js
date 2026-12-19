// Calculator: basic arithmetic without eval().
const screen = document.getElementById('screen');
const history = document.getElementById('history');
let current = '0';     // number being typed
let stored = null;     // left operand
let operator = null;   // pending operator
let fresh = false;     // next digit starts a new number

const symbols = { '+': (a, b) => a + b, '−': (a, b) => a - b, '×': (a, b) => a * b, '÷': (a, b) => a / b };

function show() { screen.textContent = current; }
function format(n) { return String(parseFloat(n.toPrecision(12))); }

function inputDigit(d) {
  current = (fresh || current === '0') ? d : current + d;
  fresh = false; show();
}
function inputDot() {
  if (fresh) { current = '0'; fresh = false; }
  if (!current.includes('.')) current += '.';
  show();
}
function setOperator(op) {
  if (operator && !fresh) calculate(true);
  stored = parseFloat(current); operator = op; fresh = true;
  history.textContent = format(stored) + ' ' + op;
  document.querySelectorAll('.op').forEach(b => b.classList.toggle('active', b.dataset.op === op));
}
function calculate(chain) {
  if (operator === null) return;
  const right = parseFloat(current);
  if (operator === '÷' && right === 0) { current = 'Cannot divide by 0'; stored = null; operator = null; fresh = true; history.textContent = ''; show(); return; }
  const result = symbols[operator](stored, right);
  if (!chain) history.textContent = format(stored) + ' ' + operator + ' ' + format(right) + ' =';
  current = format(result); stored = chain ? result : null;
  if (!chain) operator = null;
  fresh = true; show();
  document.querySelectorAll('.op').forEach(b => b.classList.remove('active'));
}
function clearAll() { current = '0'; stored = null; operator = null; fresh = false; history.textContent = ''; show(); document.querySelectorAll('.op').forEach(b => b.classList.remove('active')); }

document.querySelector('.keys').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (current === 'Cannot divide by 0') clearAll();
  if (b.dataset.num) return inputDigit(b.dataset.num);
  if (b.dataset.op) return setOperator(b.dataset.op);
  switch (b.dataset.action) {
    case 'dot': inputDot(); break;
    case 'equals': calculate(false); break;
    case 'clear': clearAll(); break;
    case 'sign': current = format(-parseFloat(current)); show(); break;
    case 'percent': current = format(parseFloat(current) / 100); show(); break;
    case 'back': current = current.length > 1 && !fresh ? current.slice(0, -1) : '0'; show(); break;
  }
});

// Keyboard support
document.addEventListener('keydown', e => {
  const map = { '+': '+', '-': '−', '*': '×', '/': '÷' };
  if (/\d/.test(e.key)) inputDigit(e.key);
  else if (map[e.key]) { e.preventDefault(); setOperator(map[e.key]); }
  else if (e.key === '.') inputDot();
  else if (e.key === 'Enter' || e.key === '=') calculate(false);
  else if (e.key === 'Backspace') document.querySelector('[data-action=back]').click();
  else if (e.key === 'Escape') clearAll();
});
