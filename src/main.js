import { compileExpression } from "./core/parser.js";
import { drawCartesianFunction, drawXYSeries, drawBarChart } from "./core/plotter.js";
import { solveKinematics, solveWorkEnergy, solveShmWaves, solveElectromagnetism } from "./modules/physics.js";
import { solveStoichiometry, solveOrganicHydrocarbon, solveInorganicNomenclature, solveKineticsEquilibrium, solveElectrochemistry } from "./modules/chemistry.js";
import { solveGeneticsPunnett, solveHardyWeinberg, solveEcology, solveCirculatory } from "./modules/biology.js";
import { generateAuditEntry, verifyAuditEntry, exportAuditJson } from "./security/auditSha256.js";
import { renderExplanation, renderError } from "./ui/explainer.js";
import { renderControls } from "./ui/renderer.js";

const state = {
  activeTab: "math",
  angleMode: "RAD",
  lastExpr: "sin(x) * 3 + 0.1 * x^2 - 1",
  auditLog: []
};

const controlsPanel = document.getElementById("controlsPanel");
const resultPanel = document.getElementById("resultPanel");
const mainCanvas = document.getElementById("mainCanvas");
const canvasTitle = document.getElementById("canvasTitle");
const canvasMeta = document.getElementById("canvasMeta");
const angleBadge = document.getElementById("angleBadge");
const auditCountBadge = document.getElementById("auditCountBadge");
const tabNav = document.getElementById("tabNav");

async function finalizeOutput(moduleName, exprSummary, payload) {
  let entry = null;
  try {
    entry = await generateAuditEntry(moduleName, exprSummary, payload.result);
    state.auditLog.unshift(entry);
    auditCountBadge.textContent = `SHA-256: ${state.auditLog.length} registros`;
  } catch {
    entry = null;
  }

  renderExplanation(resultPanel, payload, entry);

  if (payload.chart) {
    canvasTitle.textContent = payload.chart.title;
    canvasMeta.textContent = payload.chart.meta;
    if (payload.chart.type === "series") {
      drawXYSeries(mainCanvas, payload.chart.series, payload.chart);
    } else if (payload.chart.type === "bar") {
      drawBarChart(mainCanvas, payload.chart.labels, payload.chart.values, payload.chart);
    }
  }
}

const handlers = {
  onToggleAngle() {
    state.angleMode = state.angleMode === "RAD" ? "DEG" : "RAD";
    angleBadge.textContent = `Modo: ${state.angleMode}`;
    renderActiveTab();
  },

  async onMath({ expr, xVal, range }) {
    try {
      state.lastExpr = expr;
      const fn = compileExpression(expr, state.angleMode);
      const yVal = fn(xVal);
      canvasTitle.textContent = "Plano Cartesiano Interactivo";
      canvasMeta.textContent = `f(x) = ${expr} | [${-range}, ${range}]`;
      const roots = drawCartesianFunction(mainCanvas, fn, { xMin: -range, xMax: range });

      const rootsText = roots.length > 0
        ? `Raices reales aproximadas en [${-range}, ${range}]: ${roots.slice(0, 6).map((r) => r.toFixed(3)).join(", ")}.`
        : "No se detectaron cruces con el eje X en el rango seleccionado.";

      await finalizeOutput("Cientifica", `f(${xVal}) = ${expr}`, {
        title: `Evaluacion Cientifica (${state.angleMode})`,
        result: `f(${xVal}) = ${Number(yVal.toFixed(6))}`,
        formula: `f(x) = ${expr}`,
        steps: [
          "Expresion tokenizada y convertida a Notacion Polaca Inversa (Shunting-Yard) sin usar eval().",
          `Evaluacion puntual en x = ${xVal}: resultado = ${yVal.toFixed(6)}.`,
          rootsText
        ],
        foundation: "El algoritmo Shunting-Yard garantiza precedencia algebraica segura y bloquea ejecucion arbitraria de codigo. Los puntos verdes sobre el eje horizontal resaltan cambios de signo (raices aproximadas)."
      });
    } catch (err) {
      renderError(resultPanel, err.message);
    }
  },

  async onPhysics(sub, params) {
    try {
      const map = { kinematics: solveKinematics, energy: solveWorkEnergy, shm: solveShmWaves, em: solveElectromagnetism };
      const payload = map[sub](params);
      await finalizeOutput("Fisica", `${sub} ${JSON.stringify(params)}`, payload);
    } catch (err) {
      renderError(resultPanel, err.message);
    }
  },

  async onChemistry(sub, params) {
    try {
      const map = {
        stoich: solveStoichiometry,
        organic: solveOrganicHydrocarbon,
        inorganic: solveInorganicNomenclature,
        kinetics: solveKineticsEquilibrium,
        electro: solveElectrochemistry
      };
      const payload = map[sub](params);
      await finalizeOutput("Quimica", `${sub} ${JSON.stringify(params)}`, payload);
    } catch (err) {
      renderError(resultPanel, err.message);
    }
  },

  async onBiology(sub, params) {
    try {
      const map = { genetics: solveGeneticsPunnett, evolution: solveHardyWeinberg, ecology: solveEcology, circulatory: solveCirculatory };
      const payload = map[sub](params);
      await finalizeOutput("Biologia", `${sub} ${JSON.stringify(params)}`, payload);
    } catch (err) {
      renderError(resultPanel, err.message);
    }
  },

  async onVerifyAudit() {
    const box = document.getElementById("auditVerifyStatus");
    if (state.auditLog.length === 0) {
      box.innerHTML = `<span class="badge badge-violet">Sin registros para verificar</span>`;
      return;
    }
    const checks = await Promise.all(state.auditLog.map((e) => verifyAuditEntry(e)));
    const allValid = checks.every(Boolean);
    box.innerHTML = allValid
      ? `<span class="badge badge-ok">Integridad confirmada: ${checks.length}/${checks.length} firmas SHA-256 validas</span>`
      : `<span class="badge badge-err">Alerta: se detecto alteracion en uno o mas registros</span>`;
  },

  onExportAudit() {
    exportAuditJson(state.auditLog);
  }
};

function renderActiveTab() {
  renderControls(state.activeTab, controlsPanel, state, handlers);
}

tabNav.addEventListener("click", (e) => {
  const btn = e.target.closest(".tab-btn");
  if (!btn) return;
  tabNav.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
  btn.classList.add("active");
  state.activeTab = btn.dataset.tab;
  renderActiveTab();
});

renderActiveTab();
handlers.onMath({ expr: state.lastExpr, xVal: 1, range: 10 });