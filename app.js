(function () {
  const exprEl = document.getElementById("expr");
  const outEl = document.getElementById("out");

  let display = "0";
  let expression = "";
  let pendingOp = null;
  let stored = null;
  let fresh = true;

  const OPS = {
    "+": (a, b) => a + b,
    "-": (a, b) => a - b,
    "*": (a, b) => a * b,
    "/": (a, b) => (b === 0 ? NaN : a / b),
  };

  function formatNum(n) {
    if (!Number.isFinite(n)) return "오류";
    const s = String(n);
    if (s.length > 12) {
      const exp = n.toExponential(6);
      return exp.length > 14 ? n.toExponential(4) : exp;
    }
    return s.replace(/\.0+$/, "").replace(/(\.\d*?)0+$/, "$1").replace(/\.$/, "");
  }

  function updateView() {
    outEl.textContent = display;
    exprEl.textContent = expression;
  }

  function inputDigit(d) {
    if (display === "오류") fresh = true;
    if (fresh) {
      display = d === "0" ? "0" : d;
      fresh = false;
    } else {
      if (display === "0" && d !== "0") display = d;
      else if (display === "0" && d === "0") return;
      else if (display.replace(".", "").length < 14) display += d;
    }
    updateView();
  }

  function inputDot() {
    if (display === "오류") fresh = true;
    if (fresh) {
      display = "0.";
      fresh = false;
    } else if (!display.includes(".")) {
      display += ".";
    }
    updateView();
  }

  function toNumber() {
    const n = parseFloat(display);
    return Number.isFinite(n) ? n : 0;
  }

  function applyPending() {
    if (stored === null || pendingOp === null) return toNumber();
    const b = toNumber();
    const fn = OPS[pendingOp];
    return fn(stored, b);
  }

  function commitOp(op) {
    const current = toNumber();
    if (stored === null || fresh) {
      stored = current;
    } else if (pendingOp) {
      const r = applyPending();
      if (!Number.isFinite(r)) {
        display = formatNum(r);
        resetSoft();
        fresh = true;
        updateView();
        return;
      }
      stored = r;
      display = formatNum(stored);
    }
    pendingOp = op;
    expression =
      formatNum(stored) + " " + ({ "*": "×", "/": "÷", "-": "−", "+": "+" }[op] || op) + " ";
    fresh = true;
    updateView();
  }

  function equals() {
    if (pendingOp === null) return;
    const sym = { "*": "×", "/": "÷", "-": "−", "+": "+" }[pendingOp] || pendingOp;
    expression = formatNum(stored) + " " + sym + " " + display + " =";
    const r = applyPending();
    display = formatNum(r);
    stored = null;
    pendingOp = null;
    fresh = true;
    updateView();
  }

  function resetAll() {
    display = "0";
    expression = "";
    pendingOp = null;
    stored = null;
    fresh = true;
    updateView();
  }

  function resetSoft() {
    pendingOp = null;
    stored = null;
    expression = "";
  }

  function toggleSign() {
    if (display === "0" && !display.includes(".")) return;
    if (display.startsWith("-")) display = display.slice(1);
    else display = "-" + display;
    updateView();
  }

  function percent() {
    const n = toNumber() / 100;
    display = formatNum(n);
    fresh = true;
    updateView();
  }

  document.querySelector(".keys").addEventListener("click", (e) => {
    const btn = e.target.closest("button");
    if (!btn) return;
    const d = btn.dataset.digit;
    if (d !== undefined) {
      inputDigit(d);
      return;
    }
    const op = btn.dataset.op;
    if (op) {
      commitOp(op);
      return;
    }
    const act = btn.dataset.action;
    if (act === "dot") inputDot();
    else if (act === "eq") equals();
    else if (act === "clear") resetAll();
    else if (act === "sign") toggleSign();
    else if (act === "percent") percent();
  });

  const keyMap = {
    "0": "0",
    "1": "1",
    "2": "2",
    "3": "3",
    "4": "4",
    "5": "5",
    "6": "6",
    "7": "7",
    "8": "8",
    "9": "9",
    "+": "+",
    "-": "-",
    "*": "*",
    "/": "/",
    Enter: "=",
    "=": "=",
    ".": ".",
    ",": ".",
    Escape: "Escape",
    Backspace: "Backspace",
  };

  document.addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const k = keyMap[e.key];
    if (k === undefined) return;
    e.preventDefault();
    if (/^\d$/.test(k)) inputDigit(k);
    else if (k === ".") inputDot();
    else if ("+-*/".includes(k)) commitOp(k);
    else if (k === "=") equals();
    else if (k === "Escape") resetAll();
    else if (k === "Backspace") {
      if (display === "오류") {
        resetAll();
        return;
      }
      if (!fresh && display.length > 1) {
        display = display.slice(0, -1);
        if (display === "-" || display === "") display = "0";
      } else display = "0";
      updateView();
    }
  });
})();
