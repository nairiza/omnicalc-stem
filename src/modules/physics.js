const G = 9.81;

export function solveKinematics({ mode, v0, a, t, h0 }) {
  if (t < 0) throw new Error("El tiempo debe ser mayor o igual a cero.");
  const acc = mode === "mru" ? 0 : mode === "freefall" ? -G : a;
  const startY = mode === "freefall" ? h0 : 0;
  const pos = startY + v0 * t + 0.5 * acc * t * t;
  const vf = v0 + acc * t;

  const pointsPos = [];
  const pointsVel = [];
  const steps = 60;
  const tMax = Math.max(t, 1);
  for (let i = 0; i <= steps; i += 1) {
    const ti = (i / steps) * tMax;
    pointsPos.push({ x: ti, y: startY + v0 * ti + 0.5 * acc * ti * ti });
    pointsVel.push({ x: ti, y: v0 + acc * ti });
  }

  return {
    title: `Cinematica (${mode.toUpperCase()})`,
    result: `x(t) = ${pos.toFixed(3)} m | v(t) = ${vf.toFixed(3)} m/s`,
    formula: "x(t) = x0 + v0*t + (1/2)*a*t^2  |  v(t) = v0 + a*t",
    steps: [
      `Aceleracion aplicada: a = ${acc.toFixed(2)} m/s^2.`,
      `Posicion final: ${startY} + (${v0})(${t}) + 0.5(${acc})(${t}^2) = ${pos.toFixed(3)} m.`,
      `Velocidad final: ${v0} + (${acc})(${t}) = ${vf.toFixed(3)} m/s.`
    ],
    foundation: "La cinematica describe la trayectoria y rapidez de un cuerpo en funcion del tiempo. En MRU la pendiente de posicion es constante; en MRUV y caida libre la posicion forma una parabola debido a la aceleracion uniforme.",
    chart: {
      type: "series",
      title: "Posicion y Velocidad vs Tiempo",
      meta: `${mode.toUpperCase()} | t = 0..${tMax}s`,
      xLabel: "t (s)",
      yLabel: "m / m/s",
      series: [
        { label: "Posicion x(t) [m]", points: pointsPos, color: "#38e8ff" },
        { label: "Velocidad v(t) [m/s]", points: pointsVel, color: "#a78bfa" }
      ]
    }
  };
}

export function solveWorkEnergy({ m, v, h, force, dist, angleDeg }) {
  if (m <= 0) throw new Error("La masa debe ser positiva.");
  const rad = (angleDeg * Math.PI) / 180;
  const work = force * dist * Math.cos(rad);
  const ek = 0.5 * m * v * v;
  const ep = m * G * h;
  const em = ek + ep;

  return {
    title: "Trabajo y Energia Mecanica",
    result: `W = ${work.toFixed(2)} J | Em = ${em.toFixed(2)} J`,
    formula: "W = F*d*cos(theta) | Ec = 0.5*m*v^2 | Ep = m*g*h | Em = Ec + Ep",
    steps: [
      `Trabajo mecanico: ${force} * ${dist} * cos(${angleDeg} deg) = ${work.toFixed(2)} J.`,
      `Energia cinetica: 0.5 * ${m} * ${v}^2 = ${ek.toFixed(2)} J.`,
      `Energia potencial gravitatoria: ${m} * 9.81 * ${h} = ${ep.toFixed(2)} J.`,
      `Energia mecanica total: ${em.toFixed(2)} J.`
    ],
    foundation: "El teorema trabajo-energia vincula la accion de fuerzas sobre una distancia con el cambio de energia del sistema. Sin friccion, la energia mecanica total se conserva transformandose entre cinetica y potencial.",
    chart: {
      type: "bar",
      title: "Balance Energetico (Joules)",
      meta: `m = ${m} kg | h = ${h} m`,
      labels: ["Trabajo W", "Cinetica Ec", "Potencial Ep", "Total Em"],
      values: [work, ek, ep, em]
    }
  };
}

export function solveShmWaves({ amp, freq, phaseDeg, waveSpeed }) {
  if (amp <= 0 || freq <= 0 || waveSpeed <= 0) {
    throw new Error("Amplitud, frecuencia y velocidad deben ser positivas.");
  }
  const period = 1 / freq;
  const omega = 2 * Math.PI * freq;
  const phi = (phaseDeg * Math.PI) / 180;
  const vmax = omega * amp;
  const amax = omega * omega * amp;
  const wavelength = waveSpeed / freq;

  const pts = [];
  const tMax = period * 2;
  for (let i = 0; i <= 100; i += 1) {
    const t = (i / 100) * tMax;
    pts.push({ x: t, y: amp * Math.cos(omega * t + phi) });
  }

  return {
    title: "MAS y Ondas Mecanicas",
    result: `T = ${period.toFixed(4)} s | lambda = ${wavelength.toFixed(3)} m`,
    formula: "x(t) = A*cos(w*t + phi) | w = 2*pi*f | lambda = v / f",
    steps: [
      `Periodo T = 1 / ${freq} = ${period.toFixed(4)} s.`,
      `Frecuencia angular w = 2*pi*${freq} = ${omega.toFixed(3)} rad/s.`,
      `Rapidez maxima = ${vmax.toFixed(3)} m/s | Aceleracion maxima = ${amax.toFixed(3)} m/s^2.`,
      `Longitud de onda lambda = ${waveSpeed} / ${freq} = ${wavelength.toFixed(3)} m.`
    ],
    foundation: "En el Movimiento Armonico Simple la fuerza restauradora es proporcional al desplazamiento. Cuando esta oscilacion se propaga en un medio elastico genera una onda mecanica cuya longitud de onda depende de la rapidez del medio y la frecuencia.",
    chart: {
      type: "series",
      title: "Oscilacion Armonica x(t) - 2 Periodos",
      meta: `A=${amp}m | f=${freq}Hz | lambda=${wavelength.toFixed(2)}m`,
      xLabel: "t (s)",
      yLabel: "x (m)",
      series: [{ label: "Elongacion x(t)", points: pts, color: "#38e8ff" }]
    }
  };
}

export function solveElectromagnetism({ voltage, resistance, charge, vel, bField, angleDeg }) {
  if (resistance <= 0) throw new Error("La resistencia debe ser mayor a cero.");
  const current = voltage / resistance;
  const power = voltage * current;
  const lorentz = Math.abs(charge) * vel * bField * Math.sin((angleDeg * Math.PI) / 180);

  return {
    title: "Electrodinamica y Electromagnetismo",
    result: `I = ${current.toFixed(3)} A | P = ${power.toFixed(2)} W | F_B = ${lorentz.toExponential(3)} N`,
    formula: "I = V / R | P = V * I | F_B = |q| * v * B * sin(theta)",
    steps: [
      `Ley de Ohm: I = ${voltage} V / ${resistance} Ohm = ${current.toFixed(3)} A.`,
      `Potencia electrica disipada: P = ${voltage} * ${current.toFixed(3)} = ${power.toFixed(2)} W.`,
      `Fuerza magnetica de Lorentz: F = |${charge}| * ${vel} * ${bField} * sin(${angleDeg} deg) = ${lorentz.toExponential(3)} N.`
    ],
    foundation: "La ley de Ohm modela la corriente en circuitos resistivos lineales, mientras que la fuerza de Lorentz explica como un campo magnetico desvia cargas electricas en movimiento de forma perpendicular a su velocidad.",
    chart: {
      type: "bar",
      title: "Parametros Electricos del Circuito",
      meta: `V=${voltage}V | R=${resistance} Ohm`,
      labels: ["Voltaje (V)", "Corriente (A)", "Potencia (W)"],
      values: [voltage, current, power]
    }
  };
}