export function solveGeneticsPunnett({ parent1, parent2 }) {
  const p1 = parent1.trim();
  const p2 = parent2.trim();
  if (!/^[A-Za-z]{2}$/.test(p1) || !/^[A-Za-z]{2}$/.test(p2)) {
    throw new Error("Usa genotipos de 2 alelos (ej. Aa y Aa, o Bb y bb).");
  }
  const g1 = [p1[0], p1[1]];
  const g2 = [p2[0], p2[1]];
  const counts = {};
  const grid = [];

  for (const a of g1) {
    const row = [];
    for (const b of g2) {
      const pair = a === a.toUpperCase() && b === b.toLowerCase()
        ? a + b
        : b === b.toUpperCase() && a === a.toLowerCase()
        ? b + a
        : [a, b].sort().join("");
      row.push(pair);
      counts[pair] = (counts[pair] || 0) + 1;
    }
    grid.push(row);
  }

  const labels = Object.keys(counts);
  const pcts = labels.map((k) => (counts[k] / 4) * 100);
  const domCount = Object.entries(counts)
    .filter(([k]) => /[A-Z]/.test(k))
    .reduce((acc, [, v]) => acc + v, 0);

  return {
    title: `Genetica Mendeliana (${p1} x ${p2})`,
    result: `Fenotipo dominante: ${(domCount / 4) * 100}% | Recesivo: ${((4 - domCount) / 4) * 100}%`,
    formula: "Segunda Ley de Mendel: Segregacion independiente de alelos",
    steps: [
      `Gametos progenitor 1: [${g1.join(", ")}] | Gametos progenitor 2: [${g2.join(", ")}].`,
      `Proporcion genotipica: ${labels.map((k, i) => `${k} (${pcts[i]}%)`).join(" | ")}.`,
      `Fenotipo dominante (al menos un alelo mayuscula): ${domCount}/4.`
    ],
    foundation: "El cuadro de Punnett modela las combinaciones probabilisticas de alelos heredados durante la fecundacion bajo dominancia completa.",
    punnett: { g1, g2, grid },
    chart: {
      type: "bar",
      title: "Distribucion Genotipica (%)",
      meta: `Cruce ${p1} x ${p2}`,
      labels,
      values: pcts
    }
  };
}

export function solveHardyWeinberg({ pFreq }) {
  if (pFreq < 0 || pFreq > 1) throw new Error("La frecuencia alelica p debe estar entre 0 y 1.");
  const q = 1 - pFreq;
  const pp = pFreq * pFreq;
  const pq2 = 2 * pFreq * q;
  const qq = q * q;

  return {
    title: "Evolucion: Equilibrio de Hardy-Weinberg",
    result: `AA: ${(pp * 100).toFixed(1)}% | Aa: ${(pq2 * 100).toFixed(1)}% | aa: ${(qq * 100).toFixed(1)}%`,
    formula: "p + q = 1  |  p^2 + 2pq + q^2 = 1",
    steps: [
      `Frecuencia del alelo dominante p = ${pFreq.toFixed(3)}, recesivo q = ${q.toFixed(3)}.`,
      `Homocigotos dominantes (p^2) = ${pp.toFixed(4)} (${(pp * 100).toFixed(2)}%).`,
      `Heterocigotos portadores (2pq) = ${pq2.toFixed(4)} (${(pq2 * 100).toFixed(2)}%).`,
      `Homocigotos recesivos (q^2) = ${qq.toFixed(4)} (${(qq * 100).toFixed(2)}%).`
    ],
    foundation: "El principio de Hardy-Weinberg establece la linea base de una poblacion sin evolucion. Si las frecuencias observadas se desvian de p^2, 2pq y q^2, actuan fuerzas evolutivas como seleccion natural, deriva genetica o migracion.",
    chart: {
      type: "bar",
      title: "Frecuencias Genotipicas en Equilibrio (%)",
      meta: `p=${pFreq.toFixed(2)} | q=${q.toFixed(2)}`,
      labels: ["AA (p^2)", "Aa (2pq)", "aa (q^2)"],
      values: [pp * 100, pq2 * 100, qq * 100]
    }
  };
}

export function solveEcology({ n0, rRate, kCap, timeMax, speciesCsv }) {
  if (n0 <= 0 || kCap <= 0 || timeMax <= 0) {
    throw new Error("N0, capacidad de carga K y tiempo deben ser positivos.");
  }
  const logisticPts = [];
  const expPts = [];
  for (let i = 0; i <= 60; i += 1) {
    const t = (i / 60) * timeMax;
    const nLog = kCap / (1 + ((kCap - n0) / n0) * Math.exp(-rRate * t));
    const nExp = Math.min(n0 * Math.exp(rRate * t), kCap * 1.4);
    logisticPts.push({ x: t, y: nLog });
    expPts.push({ x: t, y: nExp });
  }

  const counts = speciesCsv
    .split(",")
    .map((s) => parseFloat(s.trim()))
    .filter((v) => Number.isFinite(v) && v > 0);
  const totalInd = counts.reduce((a, b) => a + b, 0);
  let shannon = 0;
  if (totalInd > 0) {
    for (const c of counts) {
      const pi = c / totalInd;
      shannon -= pi * Math.log(pi);
    }
  }

  const nFinal = logisticPts[logisticPts.length - 1].y;
  return {
    title: "Ecologia: Dinamica Poblacional y Biodiversidad",
    result: `N(${timeMax}) = ${nFinal.toFixed(1)} ind | Indice Shannon H' = ${shannon.toFixed(3)}`,
    formula: "N(t) = K / (1 + ((K - N0)/N0)*e^(-r*t))  |  H' = -sum(pi * ln(pi))",
    steps: [
      `Poblacion logistica esperada en t=${timeMax}: ${nFinal.toFixed(1)} individuos (limite K = ${kCap}).`,
      `Especies evaluadas: ${counts.length} (total ${totalInd} individuos).`,
      `Indice de diversidad de Shannon-Wiener: H' = ${shannon.toFixed(3)} (valores > 2 indican alta diversidad).`
    ],
    foundation: "El modelo logistico incorpora la resistencia ambiental y la capacidad de carga K (clave en ecosistemas afectados por contaminacion o escasez). El indice de Shannon cuantifica la riqueza y equitatividad de especies.",
    chart: {
      type: "series",
      title: "Crecimiento Logistico vs Exponencial",
      meta: `K=${kCap} | r=${rRate} | H'=${shannon.toFixed(2)}`,
      xLabel: "Tiempo",
      yLabel: "Poblacion N(t)",
      series: [
        { label: "Logistico (real)", points: logisticPts, color: "#34d399" },
        { label: "Exponencial (ideal)", points: expPts, color: "#fb7185" }
      ]
    }
  };
}

export function solveCirculatory({ hr, svMl, sbp, dbp }) {
  if (hr <= 0 || svMl <= 0 || sbp <= 0 || dbp <= 0) {
    throw new Error("Los parametros hemodinamicos deben ser positivos.");
  }
  const coLmin = (hr * svMl) / 1000;
  const mapMmHg = dbp + (sbp - dbp) / 3;
  const pulsePressure = sbp - dbp;

  return {
    title: "Sistema Circulatorio: Hemodinamica",
    result: `Gasto Cardiaco = ${coLmin.toFixed(2)} L/min | PAM = ${mapMmHg.toFixed(1)} mmHg`,
    formula: "GC = FC * VS  |  PAM = PAD + (PAS - PAD) / 3",
    steps: [
      `Gasto cardiaco: ${hr} lat/min * ${svMl} mL / 1000 = ${coLmin.toFixed(2)} L/min (referencia reposo: 4.5 - 6.0 L/min).`,
      `Presion de pulso: ${sbp} - ${dbp} = ${pulsePressure.toFixed(1)} mmHg.`,
      `Presion arterial media (PAM): ${dbp} + (${pulsePressure.toFixed(1)} / 3) = ${mapMmHg.toFixed(1)} mmHg (referencia: 70 - 100 mmHg).`
    ],
    foundation: "El gasto cardiaco mide el volumen de sangre bombeado por minuto hacia la circulacion sistemica. La presion arterial media (PAM) pondera mas la diastole porque el corazon pasa aproximadamente dos tercios del ciclo en relajacion.",
    chart: {
      type: "bar",
      title: "Indicadores Hemodinamicos",
      meta: `GC=${coLmin.toFixed(2)} L/min | PAM=${mapMmHg.toFixed(1)} mmHg`,
      labels: ["PAS (mmHg)", "PAD (mmHg)", "PAM (mmHg)", "FC (bpm)"],
      values: [sbp, dbp, mapMmHg, hr]
    }
  };
}