const FUNCTIONS = new Set([
  "sin", "cos", "tan", "asin", "acos", "atan",
  "sqrt", "abs", "ln", "log", "exp", "fact"
]);

const CONSTANTS = { pi: Math.PI, e: Math.E };

const OPERATORS = {
  "+": { prec: 1, assoc: "L", arity: 2 },
  "-": { prec: 1, assoc: "L", arity: 2 },
  "*": { prec: 2, assoc: "L", arity: 2 },
  "/": { prec: 2, assoc: "L", arity: 2 },
  "%": { prec: 2, assoc: "L", arity: 2 },
  "u-": { prec: 3, assoc: "R", arity: 1 },
  "^": { prec: 4, assoc: "R", arity: 2 }
};

function factorial(n) {
  if (!Number.isInteger(n) || n < 0 || n > 170) {
    throw new Error("fact() requiere un entero entre 0 y 170.");
  }
  let acc = 1;
  for (let i = 2; i <= n; i += 1) acc *= i;
  return acc;
}

function tokenize(rawExpr) {
  const expr = rawExpr.replace(/\s+/g, "").toLowerCase();
  if (!expr) throw new Error("Ingresa una expresion valida.");
  const rawTokens = [];
  let i = 0;

  while (i < expr.length) {
    const ch = expr[i];
    if (/[0-9.]/.test(ch)) {
      let num = "";
      while (i < expr.length && /[0-9.]/.test(expr[i])) {
        num += expr[i];
        i += 1;
      }
      if (num.split(".").length > 2) throw new Error("Numero decimal invalido.");
      rawTokens.push({ type: "number", value: parseFloat(num) });
      continue;
    }

    if (/[a-z]/.test(ch)) {
      let ident = "";
      while (i < expr.length && /[a-z]/.test(expr[i])) {
        ident += expr[i];
        i += 1;
      }
      if (FUNCTIONS.has(ident)) {
        rawTokens.push({ type: "func", value: ident });
      } else if (ident in CONSTANTS) {
        rawTokens.push({ type: "number", value: CONSTANTS[ident] });
      } else if (ident === "x") {
        rawTokens.push({ type: "var", value: "x" });
      } else {
        throw new Error(`Identificador no reconocido: ${ident}`);
      }
      continue;
    }

    if ("+-*/%^()".includes(ch)) {
      rawTokens.push({ type: ch === "(" || ch === ")" ? "paren" : "op", value: ch });
      i += 1;
      continue;
    }

    throw new Error(`Simbolo no permitido: ${ch}`);
  }

  // Inserta multiplicacion implicita (ej. 2x, 3sin(x), 2(x+1)) y detecta menos unario
  const tokens = [];
  for (let idx = 0; idx < rawTokens.length; idx += 1) {
    const curr = rawTokens[idx];
    const prev = tokens[tokens.length - 1];

    if (prev) {
      const prevIsVal = prev.type === "number" || prev.type === "var" || prev.value === ")";
      const currStartsVal = curr.type === "var" || curr.type === "func" || curr.value === "(" || curr.type === "number";
      if (prevIsVal && currStartsVal) {
        tokens.push({ type: "op", value: "*" });
      }
    }

    const updatedPrev = tokens[tokens.length - 1];
    if (
      curr.type === "op" &&
      curr.value === "-" &&
      (!updatedPrev || updatedPrev.type === "op" || updatedPrev.value === "(")
    ) {
      tokens.push({ type: "op", value: "u-" });
    } else {
      tokens.push(curr);
    }
  }
  return tokens;
}

function toRpn(tokens) {
  const output = [];
  const stack = [];

  for (const token of tokens) {
    if (token.type === "number" || token.type === "var") {
      output.push(token);
    } else if (token.type === "func") {
      stack.push(token);
    } else if (token.type === "op") {
      if (token.value === "u-") {
        stack.push(token);
        continue;
      }
      const o1 = OPERATORS[token.value];
      while (stack.length > 0) {
        const top = stack[stack.length - 1];
        if (top.type === "op") {
          const o2 = OPERATORS[top.value];
          if ((o1.assoc === "L" && o1.prec <= o2.prec) || (o1.assoc === "R" && o1.prec < o2.prec)) {
            output.push(stack.pop());
            continue;
          }
        }
        break;
      }
      stack.push(token);
    } else if (token.value === "(") {
      stack.push(token);
    } else if (token.value === ")") {
      while (stack.length > 0 && stack[stack.length - 1].value !== "(") {
        output.push(stack.pop());
      }
      if (stack.length === 0) throw new Error("Parentesis desbalanceados.");
      stack.pop();
      if (stack.length > 0 && stack[stack.length - 1].type === "func") {
        output.push(stack.pop());
      }
    }
  }

  while (stack.length > 0) {
    const top = stack.pop();
    if (top.value === "(") throw new Error("Parentesis sin cerrar.");
    output.push(top);
  }
  return output;
}

export function compileExpression(expr, angleMode = "RAD") {
  const rpn = toRpn(tokenize(expr));
  const toRad = (v) => (angleMode === "DEG" ? (v * Math.PI) / 180 : v);
  const fromRad = (v) => (angleMode === "DEG" ? (v * 180) / Math.PI : v);

  return (xValue = 0) => {
    const st = [];
    for (const tk of rpn) {
      if (tk.type === "number") {
        st.push(tk.value);
      } else if (tk.type === "var") {
        st.push(xValue);
      } else if (tk.type === "op") {
        if (tk.value === "u-") {
          if (st.length < 1) throw new Error("Expresion incompleta.");
          st.push(-st.pop());
        } else {
          if (st.length < 2) throw new Error("Faltan operandos.");
          const b = st.pop();
          const a = st.pop();
          if (tk.value === "+") st.push(a + b);
          else if (tk.value === "-") st.push(a - b);
          else if (tk.value === "*") st.push(a * b);
          else if (tk.value === "/") {
            if (b === 0) throw new Error("Division por cero no permitida.");
            st.push(a / b);
          } else if (tk.value === "%") st.push(a % b);
          else if (tk.value === "^") st.push(Math.pow(a, b));
        }
      } else if (tk.type === "func") {
        if (st.length < 1) throw new Error(`Falta argumento para ${tk.value}().`);
        const v = st.pop();
        switch (tk.value) {
          case "sin": st.push(Math.sin(toRad(v))); break;
          case "cos": st.push(Math.cos(toRad(v))); break;
          case "tan": st.push(Math.tan(toRad(v))); break;
          case "asin": st.push(fromRad(Math.asin(v))); break;
          case "acos": st.push(fromRad(Math.acos(v))); break;
          case "atan": st.push(fromRad(Math.atan(v))); break;
          case "sqrt":
            if (v < 0) throw new Error("Raiz real de numero negativo.");
            st.push(Math.sqrt(v));
            break;
          case "abs": st.push(Math.abs(v)); break;
          case "ln":
            if (v <= 0) throw new Error("ln() requiere argumento mayor a 0.");
            st.push(Math.log(v));
            break;
          case "log":
            if (v <= 0) throw new Error("log() requiere argumento mayor a 0.");
            st.push(Math.log10(v));
            break;
          case "exp": st.push(Math.exp(v)); break;
          case "fact": st.push(factorial(v)); break;
          default: throw new Error(`Funcion desconocida: ${tk.value}`);
        }
      }
    }
    if (st.length !== 1 || !Number.isFinite(st[0])) {
      throw new Error("Resultado indefinido o fuera de rango.");
    }
    return st[0];
  };
}

export function evaluateExpression(expr, xValue = 0, angleMode = "RAD") {
  const fn = compileExpression(expr, angleMode);
  return fn(xValue);
}