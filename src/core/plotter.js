function setupCanvas(canvas) {
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  const width = Math.max(300, Math.floor(rect.width));
  const height = Math.max(260, Math.floor(rect.height));
  canvas.width = width * dpr;
  canvas.height = height * dpr;
  const ctx = canvas.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, width, height);
  return { ctx, width, height };
}

function drawGridAndAxes(ctx, width, height, pad, xMin, xMax, yMin, yMax, xLabel, yLabel) {
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;
  const mapX = (x) => pad.left + ((x - xMin) / (xMax - xMin)) * plotW;
  const mapY = (y) => pad.top + ((yMax - y) / (yMax - yMin)) * plotH;

  ctx.strokeStyle = "rgba(148, 210, 255, 0.12)";
  ctx.lineWidth = 1;
  ctx.font = "11px Consolas, monospace";
  ctx.fillStyle = "#9eb1d4";

  for (let i = 0; i <= 8; i += 1) {
    const xv = xMin + (i / 8) * (xMax - xMin);
    const px = mapX(xv);
    ctx.beginPath();
    ctx.moveTo(px, pad.top);
    ctx.lineTo(px, height - pad.bottom);
    ctx.stroke();
    ctx.fillText(xv.toFixed(1), px - 14, height - pad.bottom + 16);
  }

  for (let j = 0; j <= 6; j += 1) {
    const yv = yMin + (j / 6) * (yMax - yMin);
    const py = mapY(yv);
    ctx.beginPath();
    ctx.moveTo(pad.left, py);
    ctx.lineTo(width - pad.right, py);
    ctx.stroke();
    ctx.fillText(yv.toFixed(1), 6, py + 4);
  }

  ctx.strokeStyle = "rgba(255, 255, 255, 0.35)";
  ctx.lineWidth = 1.5;
  if (xMin <= 0 && xMax >= 0) {
    const x0 = mapX(0);
    ctx.beginPath();
    ctx.moveTo(x0, pad.top);
    ctx.lineTo(x0, height - pad.bottom);
    ctx.stroke();
  }
  if (yMin <= 0 && yMax >= 0) {
    const y0 = mapY(0);
    ctx.beginPath();
    ctx.moveTo(pad.left, y0);
    ctx.lineTo(width - pad.right, y0);
    ctx.stroke();
  }

  ctx.fillStyle = "#38e8ff";
  ctx.fillText(xLabel || "x", width - pad.right - 22, height - 8);
  ctx.fillText(yLabel || "y", pad.left + 6, 16);

  return { mapX, mapY };
}

export function drawCartesianFunction(canvas, fn, options = {}) {
  const { xMin = -10, xMax = 10, xLabel = "x", yLabel = "f(x)" } = options;
  const { ctx, width, height } = setupCanvas(canvas);
  const samples = 420;
  const pts = [];
  let yMin = Infinity;
  let yMax = -Infinity;

  for (let i = 0; i <= samples; i += 1) {
    const x = xMin + (i / samples) * (xMax - xMin);
    try {
      const y = fn(x);
      if (Number.isFinite(y) && Math.abs(y) < 1e5) {
        pts.push({ x, y });
        if (y < yMin) yMin = y;
        if (y > yMax) yMax = y;
      } else {
        pts.push(null);
      }
    } catch {
      pts.push(null);
    }
  }

  if (!Number.isFinite(yMin) || !Number.isFinite(yMax)) {
    yMin = -10;
    yMax = 10;
  } else if (Math.abs(yMax - yMin) < 1e-6) {
    yMin -= 5;
    yMax += 5;
  } else {
    const margin = (yMax - yMin) * 0.12;
    yMin -= margin;
    yMax += margin;
  }

  const pad = { top: 24, right: 20, bottom: 34, left: 48 };
  const { mapX, mapY } = drawGridAndAxes(ctx, width, height, pad, xMin, xMax, yMin, yMax, xLabel, yLabel);

  ctx.save();
  ctx.strokeStyle = "#38e8ff";
  ctx.lineWidth = 2.4;
  ctx.shadowColor = "rgba(56, 232, 255, 0.7)";
  ctx.shadowBlur = 10;
  ctx.beginPath();
  let drawing = false;

  for (const p of pts) {
    if (!p) {
      drawing = false;
      continue;
    }
    const px = mapX(p.x);
    const py = mapY(p.y);
    if (!drawing) {
      ctx.moveTo(px, py);
      drawing = true;
    } else {
      ctx.lineTo(px, py);
    }
  }
  ctx.stroke();
  ctx.restore();

  // Detecta raices aproximadas (cruces por cero)
  const roots = [];
  for (let i = 1; i < pts.length; i += 1) {
    const a = pts[i - 1];
    const b = pts[i];
    if (a && b && a.y * b.y <= 0 && Math.abs(a.y - b.y) < (yMax - yMin) * 0.5) {
      const rx = a.x - (a.y * (b.x - a.x)) / ((b.y - a.y) || 1);
      roots.push(rx);
      ctx.fillStyle = "#34d399";
      ctx.beginPath();
      ctx.arc(mapX(rx), mapY(0), 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  return roots;
}

export function drawXYSeries(canvas, seriesList, options = {}) {
  const { ctx, width, height } = setupCanvas(canvas);
  const allPts = seriesList.flatMap((s) => s.points);
  if (allPts.length === 0) return;

  let xMin = Math.min(...allPts.map((p) => p.x));
  let xMax = Math.max(...allPts.map((p) => p.x));
  let yMin = Math.min(...allPts.map((p) => p.y));
  let yMax = Math.max(...allPts.map((p) => p.y));

  if (xMin === xMax) { xMin -= 1; xMax += 1; }
  if (yMin === yMax) { yMin -= 1; yMax += 1; }
  const yPad = (yMax - yMin) * 0.12;
  yMin -= yPad;
  yMax += yPad;

  const pad = { top: 28, right: 20, bottom: 34, left: 52 };
  const { mapX, mapY } = drawGridAndAxes(ctx, width, height, pad, xMin, xMax, yMin, yMax, options.xLabel, options.yLabel);

  const palette = ["#38e8ff", "#a78bfa", "#34d399", "#fb7185"];
  seriesList.forEach((serie, idx) => {
    const color = serie.color || palette[idx % palette.length];
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.4;
    ctx.shadowColor = color;
    ctx.shadowBlur = 8;
    ctx.beginPath();
    serie.points.forEach((p, i) => {
      const px = mapX(p.x);
      const py = mapY(p.y);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = color;
    ctx.font = "12px Segoe UI, sans-serif";
    ctx.fillText(serie.label, pad.left + 8 + idx * 140, 16);
  });
}

export function drawBarChart(canvas, labels, values, options = {}) {
  const { ctx, width, height } = setupCanvas(canvas);
  const pad = { top: 30, right: 20, bottom: 44, left: 48 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;
  const maxVal = Math.max(...values.map((v) => Math.abs(v)), 1) * 1.15;
  const palette = ["#38e8ff", "#a78bfa", "#34d399", "#fb7185", "#facc15"];

  ctx.strokeStyle = "rgba(148, 210, 255, 0.25)";
  ctx.beginPath();
  ctx.moveTo(pad.left, height - pad.bottom);
  ctx.lineTo(width - pad.right, height - pad.bottom);
  ctx.stroke();

  const barW = Math.min(68, (plotW / Math.max(labels.length, 1)) * 0.62);
  const gap = plotW / Math.max(labels.length, 1);

  labels.forEach((lbl, idx) => {
    const val = values[idx];
    const h = (Math.abs(val) / maxVal) * plotH;
    const x = pad.left + gap * idx + (gap - barW) / 2;
    const y = height - pad.bottom - h;
    const color = palette[idx % palette.length];

    ctx.save();
    ctx.fillStyle = color;
    ctx.shadowColor = color;
    ctx.shadowBlur = 12;
    ctx.fillRect(x, y, barW, h);
    ctx.restore();

    ctx.fillStyle = "#eef4ff";
    ctx.font = "12px Consolas, monospace";
    ctx.textAlign = "center";
    ctx.fillText(val.toFixed(2), x + barW / 2, y - 6);
    ctx.fillStyle = "#9eb1d4";
    ctx.fillText(lbl, x + barW / 2, height - pad.bottom + 18);
  });

  if (options.title) {
    ctx.textAlign = "left";
    ctx.fillStyle = "#38e8ff";
    ctx.font = "12px Segoe UI, sans-serif";
    ctx.fillText(options.title, pad.left, 18);
  }
}