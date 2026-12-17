const ATOMIC_MASS = {
  H: 1.008, He: 4.003, Li: 6.94, Be: 9.012, B: 10.81, C: 12.011, N: 14.007,
  O: 15.999, F: 18.998, Ne: 20.18, Na: 22.99, Mg: 24.305, Al: 26.982, Si: 28.085,
  P: 30.974, S: 32.06, Cl: 35.45, K: 39.098, Ca: 40.078, Cr: 51.996, Mn: 54.938,
  Fe: 55.845, Co: 58.933, Ni: 58.693, Cu: 63.546, Zn: 65.38, Br: 79.904,
  Ag: 107.868, Sn: 118.71, I: 126.904, Ba: 137.327, Pt: 195.084, Au: 196.967,
  Hg: 200.592, Pb: 207.2
};

const METALS = new Set(["Li","Na","K","Mg","Ca","Ba","Al","Fe","Cu","Zn","Ag","Au","Pb","Hg","Sn","Mn","Cr","Co","Ni"]);

export function parseFormulaMass(formula) {
  const clean = formula.trim();
  if (!clean) throw new Error("Ingresa una formula quimica (ej. H2SO4 o Ca(OH)2).");
  const stack = [{}];
  const regex = /([A-Z][a-z]?|\(|\)|\d+)/g;
  const tokens = clean.match(regex);
  if (!tokens || tokens.join("") !== clean) {
    throw new Error("Formula invalida. Usa mayusculas correctas (ej. NaCl, Ca(OH)2).");
  }

  for (let i = 0; i < tokens.length; i += 1) {
    const tk = tokens[i];
    if (tk === "(") {
      stack.push({});
    } else if (tk === ")") {
      if (stack.length < 2) throw new Error("Parentesis desbalanceados en la formula.");
      const group = stack.pop();
      let mult = 1;
      if (i + 1 < tokens.length && /^\d+$/.test(tokens[i + 1])) {
        mult = parseInt(tokens[i + 1], 10);
        i += 1;
      }
      const target = stack[stack.length - 1];
      for (const [el, cnt] of Object.entries(group)) {
        target[el] = (target[el] || 0) + cnt * mult;
      }
    } else if (/^[A-Z]/.test(tk)) {
      if (!(tk in ATOMIC_MASS)) throw new Error(`Elemento no soportado: ${tk}`);
      let mult = 1;
      if (i + 1 < tokens.length && /^\d+$/.test(tokens[i + 1])) {
        mult = parseInt(tokens[i + 1], 10);
        i += 1;
      }
      const target = stack[stack.length - 1];
      target[tk] = (target[tk] || 0) + mult;
    } else {
      throw new Error(`Numero mal ubicado cerca de ${tk}`);
    }
  }
  if (stack.length !== 1) throw new Error("Parentesis sin cerrar en la formula.");

  const counts = stack[0];
  let total = 0;
  for (const [el, cnt] of Object.entries(counts)) {
    total += ATOMIC_MASS[el] * cnt;
  }
  return { total, counts };
}

export function solveStoichiometry({ formula, massG, volumeL }) {
  if (massG <= 0 || volumeL <= 0) throw new Error("Masa y volumen deben ser positivos.");
  const { total, counts } = parseFormulaMass(formula);
  const moles = massG / total;
  const molarity = moles / volumeL;

  const labels = Object.keys(counts);
  const pctValues = labels.map((el) => ((ATOMIC_MASS[el] * counts[el]) / total) * 100);

  return {
    title: `Estequiometria y Soluciones (${formula})`,
    result: `M = ${molarity.toFixed(4)} mol/L | n = ${moles.toFixed(4)} mol`,
    formula: "n = m / PM  |  M = n / V(L)",
    steps: [
      `Masa molar (PM) de ${formula} = ${total.toFixed(3)} g/mol.`,
      `Moles de soluto: n = ${massG} g / ${total.toFixed(3)} g/mol = ${moles.toFixed(4)} mol.`,
      `Concentracion molar: M = ${moles.toFixed(4)} mol / ${volumeL} L = ${molarity.toFixed(4)} M.`
    ],
    foundation: "La estequiometria conecta masas medibles con cantidades de sustancia (moles) mediante la masa molar. La molaridad expresa cuantos moles de soluto se disuelven por cada litro de solucion.",
    chart: {
      type: "bar",
      title: `Composicion Centesimal (%) de ${formula}`,
      meta: `PM = ${total.toFixed(2)} g/mol`,
      labels,
      values: pctValues
    }
  };
}

export function solveOrganicHydrocarbon({ carbons, family }) {
  const n = Math.floor(carbons);
  if (n < 1 || n > 12) throw new Error("Ingresa entre 1 y 12 atomos de carbono.");
  if ((family === "alqueno" || family === "alquino") && n < 2) {
    throw new Error("Alquenos y alquinos requieren al menos 2 carbonos.");
  }

  const roots = ["", "Met", "Et", "Prop", "But", "Pent", "Hex", "Hept", "Oct", "Non", "Dec", "Undec", "Dodec"];
  const suffix = family === "alcano" ? "ano" : family === "alqueno" ? "eno" : "ino";
  const hCount = family === "alcano" ? 2 * n + 2 : family === "alqueno" ? 2 * n : 2 * n - 2;
  const formulaStr = `C${n}H${hCount}`;
  const mass = n * ATOMIC_MASS.C + hCount * ATOMIC_MASS.H;
  const o2Needed = n + hCount / 4;

  return {
    title: `Quimica Organica: ${roots[n]}${suffix}`,
    result: `${formulaStr} | PM = ${mass.toFixed(2)} g/mol`,
    formula: family === "alcano" ? "CnH(2n+2)" : family === "alqueno" ? "CnH(2n)" : "CnH(2n-2)",
    steps: [
      `Nombre IUPAC lineal: ${roots[n]}${suffix}.`,
      `Formula molecular: ${formulaStr} (${n} C, ${hCount} H).`,
      `Combustion completa (1 mol): ${formulaStr} + ${o2Needed} O2 -> ${n} CO2 + ${hCount / 2} H2O.`
    ],
    foundation: "Los hidrocarburos aciclicos se clasifican segun el tipo de enlace carbono-carbono: simples (alcanos, hibridacion sp3), dobles (alquenos, sp2) o triples (alquinos, sp), lo que define su saturacion y reactividad.",
    chart: {
      type: "bar",
      title: "Atomos y Estequiometria de Combustion",
      meta: `${roots[n]}${suffix} (${formulaStr})`,
      labels: ["C", "H", "O2 req", "CO2 prod", "H2O prod"],
      values: [n, hCount, o2Needed, n, hCount / 2]
    }
  };
}

export function solveInorganicNomenclature({ formula }) {
  const clean = formula.trim();
  const known = {
    H2O: { type: "Oxido neutro / Agua", name: "Oxido de dihidrogeno (Agua)" },
    CO2: { type: "Oxido acido (Anhidrido)", name: "Dioxido de carbono" },
    NaOH: { type: "Hidroxido (Base)", name: "Hidroxido de sodio" },
    HCl: { type: "Hidracido", name: "Acido clorhidrico / Cloruro de hidrogeno" },
    H2SO4: { type: "Oxacido", name: "Acido sulfurico" },
    NaCl: { type: "Sal haloidea", name: "Cloruro de sodio" },
    CaCO3: { type: "Oxisal", name: "Carbonato de calcio" },
    Fe2O3: { type: "Oxido basico", name: "Trioxido de dihierro / Oxido ferrico" }
  };

  const { total, counts } = parseFormulaMass(clean);
  const els = Object.keys(counts);
  let funcType = "Compuesto inorganico";
  let iupacHint = "Usa prefijos numericos (mono, di, tri) segun subindices.";

  if (clean in known) {
    funcType = known[clean].type;
    iupacHint = known[clean].name;
  } else if (clean.includes("OH")) {
    funcType = "Hidroxido (Base fuerte/debil)";
    iupacHint = `Hidroxido de ${els.find((e) => e !== "O" && e !== "H") || "metal"}`;
  } else if (els[0] === "H" && els.includes("O")) {
    funcType = "Oxacido (Acido ternario)";
    iupacHint = "Acido + raiz del no metal + terminacion (-oso / -ico)";
  } else if (els[0] === "H" && els.length === 2) {
    funcType = "Hidracido";
    iupacHint = `Acido ${els[1]}-hidrico (en solucion acuosa)`;
  } else if (els.length === 2 && els.includes("O")) {
    const other = els.find((e) => e !== "O");
    funcType = METALS.has(other) ? "Oxido basico (Metal + O)" : "Oxido acido (No metal + O)";
    iupacHint = `Oxido de ${other} (verificar estado de oxidacion)`;
  } else if (els.some((e) => METALS.has(e))) {
    funcType = els.includes("O") ? "Oxisal (Sal ternaria)" : "Sal haloidea (Sal binaria)";
  }

  return {
    title: `Nomenclatura Inorganica (${clean})`,
    result: `${funcType}`,
    formula: `Compuesto: ${clean} | PM = ${total.toFixed(3)} g/mol`,
    steps: [
      `Funcion quimica detectada: ${funcType}.`,
      `Nombre sistematico / referencia: ${iupacHint}.`,
      `Elementos presentes: ${els.map((e) => `${e}=${counts[e]}`).join(", ")}.`
    ],
    foundation: "La nomenclatura inorganica clasifica los compuestos por su grupo funcional (oxidos, hidroxidos, acidos y sales). Reconocer metales, no metales, H+ y OH- permite predecir el tipo de reaccion acido-base o de neutralizacion.",
    chart: {
      type: "bar",
      title: `Cantidad de Atomos por Elemento en ${clean}`,
      meta: funcType,
      labels: els,
      values: els.map((e) => counts[e])
    }
  };
}

export function solveKineticsEquilibrium({ c0, kRate, timeMax, hConc }) {
  if (c0 <= 0 || kRate <= 0 || timeMax <= 0 || hConc <= 0) {
    throw new Error("Todos los parametros de cinetica y [H+] deben ser positivos.");
  }
  const cFinal = c0 * Math.exp(-kRate * timeMax);
  const halfLife = Math.LN2 / kRate;
  const pH = -Math.log10(hConc);
  const pOH = 14 - pH;
  const nature = pH < 6.95 ? "Acida" : pH > 7.05 ? "Basica" : "Neutra";

  const pts = [];
  for (let i = 0; i <= 60; i += 1) {
    const t = (i / 60) * timeMax;
    pts.push({ x: t, y: c0 * Math.exp(-kRate * t) });
  }

  return {
    title: "Cinetica (1er Orden) y Equilibrio pH",
    result: `C(t) = ${cFinal.toFixed(4)} M | pH = ${pH.toFixed(2)} (${nature})`,
    formula: "C(t) = C0 * e^(-k*t) | t(1/2) = ln(2)/k | pH = -log10([H+])",
    steps: [
      `Concentracion final tras ${timeMax} s: C(t) = ${cFinal.toFixed(4)} M.`,
      `Tiempo de vida media: t(1/2) = 0.6931 / ${kRate} = ${halfLife.toFixed(3)} s.`,
      `Equilibrio ionico del agua: pH = ${pH.toFixed(2)}, pOH = ${pOH.toFixed(2)} (${nature}).`
    ],
    foundation: "En una reaccion de primer orden la velocidad depende linealmente de la concentracion del reactivo, generando un decaimiento exponencial con vida media constante. El pH mide en escala logaritmica la acidez en equilibrio acuoso.",
    chart: {
      type: "series",
      title: "Decaimiento Cinetico C(t) vs Tiempo",
      meta: `k=${kRate} s^-1 | t1/2=${halfLife.toFixed(2)}s`,
      xLabel: "t (s)",
      yLabel: "[C] (M)",
      series: [{ label: "Concentracion C(t)", points: pts, color: "#34d399" }]
    }
  };
}

export function solveElectrochemistry({ currentA, timeS, electronsN, molarMass, eCell }) {
  if (currentA <= 0 || timeS <= 0 || electronsN <= 0 || molarMass <= 0) {
    throw new Error("Corriente, tiempo, electrones y masa molar deben ser positivos.");
  }
  const FARADAY = 96485;
  const chargeC = currentA * timeS;
  const molesDeposited = chargeC / (electronsN * FARADAY);
  const massDeposited = molesDeposited * molarMass;
  const deltaG = (-electronsN * FARADAY * eCell) / 1000;
  const spontaneous = deltaG < 0 ? "Espontanea (celda galvanica)" : "No espontanea (requiere electrolisis)";

  return {
    title: "Electroquimica (Faraday y Energia Libre)",
    result: `m = ${massDeposited.toFixed(4)} g | dG = ${deltaG.toFixed(2)} kJ/mol`,
    formula: "m = (I * t * PM) / (n * F)  |  dG = -n * F * E_celda",
    steps: [
      `Carga electrica transferida: Q = ${currentA} A * ${timeS} s = ${chargeC.toFixed(2)} C.`,
      `Moles depositados: ${molesDeposited.toExponential(4)} mol -> Masa = ${massDeposited.toFixed(4)} g.`,
      `Energia libre de Gibbs: dG = ${deltaG.toFixed(2)} kJ/mol -> ${spontaneous}.`
    ],
    foundation: "Las leyes de Faraday cuantifican la masa transformada en los electrodos segun la carga electrica circulada (F = 96485 C/mol e-). El signo de dG determina si la reaccion redox produce electricidad de forma espontanea.",
    chart: {
      type: "bar",
      title: "Magnitudes Electroquimicas",
      meta: spontaneous,
      labels: ["Corriente (A)", "Masa (g)", "E celda (V)"],
      values: [currentA, massDeposited, eCell]
    }
  };
}