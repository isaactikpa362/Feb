// Simple Calculator Logic
(() => {
  const displayEl = document.getElementById('display');
  const keysEl = document.getElementById('keys');

  let expression = ''; // stores expression as user sees it
  const operators = ['+', '-', '×', '÷', '%'];

  function updateDisplay() {
    displayEl.textContent = expression || '0';
  }

  function isOperator(ch) {
    return operators.includes(ch);
  }

  function appendValue(val) {
    // handle percent as operator that applies to previous number
    if (val === '%') {
      if (!expression) return;
      // avoid consecutive %
      const last = expression.slice(-1);
      if (last === '%') return;
      expression += '%';
      updateDisplay();
      return;
    }

    // handle dot: prevent two dots in the current number segment
    if (val === '.') {
      // find last operator
      let i = expression.length - 1;
      while (i >= 0 && !isOperator(expression[i])) i--;
      const lastNumber = expression.slice(i + 1);
      if (lastNumber.includes('.')) return;
      if (lastNumber === '') expression += '0';
      expression += '.';
      updateDisplay();
      return;
    }

    // handle operators: if last is operator, replace it
    if (isOperator(val)) {
      if (!expression) {
        // allow minus at start for negative numbers
        if (val === '-') {
          expression = '-';
          updateDisplay();
        }
        return;
      }
      const last = expression.slice(-1);
      if (isOperator(last)) {
        // replace last operator with new one
        expression = expression.slice(0, -1) + val;
      } else {
        expression += val;
      }
      updateDisplay();
      return;
    }

    // numbers:
    expression += String(val);
    updateDisplay();
  }

  function clearAll() {
    expression = '';
    updateDisplay();
  }

  function deleteLast() {
    if (!expression) return;
    expression = expression.slice(0, -1);
    updateDisplay();
  }

  function evaluateExpression() {
    if (!expression) return;
    try {
      // Convert displayed operators to JS-friendly tokens
      let expr = expression
        .replace(/×/g, '*')
        .replace(/÷/g, '/')
        // handle percent: convert "number%" -> "(number/100)"
        .replace(/(\d+(\.\d+)?)%/g, '($1/100)');

      // Avoid accidental code execution by allowing only digits, operators, parentheses, and dots
      if (/[^0-9+\-*/().% ]/.test(expr)) {
        throw new Error('Invalid characters in expression');
      }

      // Use Function constructor for evaluation
      const result = Function(`"use strict"; return (${expr})`)();
      // format result: if integer, show integer; else show up to 10 decimals trimmed
      const out =
        typeof result === 'number' && Number.isFinite(result)
          ? (Number.isInteger(result) ? String(result) : parseFloat(result.toFixed(10)).toString())
          : 'Error';
      expression = out === 'Error' ? '' : out;
      updateDisplay();
    } catch (e) {
      expression = '';
      displayEl.textContent = 'Error';
    }
  }

  // click handling via delegation
  keysEl.addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;
    const action = btn.dataset.action;
    const value = btn.dataset.value;

    if (action === 'clear') {
      clearAll();
      return;
    }
    if (action === 'delete') {
      deleteLast();
      return;
    }
    if (action === 'equals') {
      evaluateExpression();
      return;
    }
    if (value !== undefined) {
      appendValue(value);
    }
  });

  // keyboard support
  window.addEventListener('keydown', (e) => {
    const key = e.key;
    if ((/^[0-9]$/).test(key)) {
      appendValue(key);
      return;
    }
    if (key === 'Enter' || key === '=') {
      e.preventDefault();
      evaluateExpression();
      return;
    }
    if (key === 'Backspace') {
      deleteLast();
      return;
    }
    if (key === 'Escape') {
      clearAll();
      return;
    }
    if (key === '.') {
      appendValue('.');
      return;
    }
    if (key === '+' || key === '-') {
      appendValue(key);
      return;
    }
    if (key === '*' ) {
      appendValue('×');
      return;
    }
    if (key === '/') {
      appendValue('÷');
      return;
    }
    if (key === '%') {
      appendValue('%');
      return;
    }
  });

  // initial
  updateDisplay();
})();