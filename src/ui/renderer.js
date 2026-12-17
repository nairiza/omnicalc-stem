export function renderControls(tab, container, state, handlers) {
  if (tab === "math") {
    container.innerHTML = `
      <h2 class="section-title">Calculadora Cientifica y Graficador</h2>
      <div class="form-grid">
        <div class="form-full">
          <label for="mathExpr">Expresion matematica o funcion f(x)</label>
          <input id="mathExpr" value="${state.lastExpr}" placeholder="Ej: sin(x)*2 + x^2 - 3" />
        </div>
        <div>
          <label for="mathX">Evaluar en x =</label>
          <input id="mathX" type="number" step="any" value="1" />
        </div>
        <div>
          <label for="mathRange">Rango grafico (+/- X)</label>
          <input id="mathRange" type="number" step="1" min="1" max="100" value="10" />
        </div>
      </div>

      <div class="keypad" id="mathKeypad">
        ${["sin(","cos(","tan(","sqrt(","ln(","log(","pi","^","(",")","x","fact(","7","8","9","/","4","5","6","*","1","2","3","-","0",".","C","+"].map(
          (k) => `<button type="button" class="btn-ghost" data-key="${k}">${k}</button>`
        ).join("")}
      </div>

      <div class="form-grid">
        <button type="button" class="btn-ghost" id="toggleAngleBtn">Cambiar a ${state.angleMode === "RAD" ? "DEG" : "RAD"}</button>
        <button type="button" class="btn-primary" id="runMathBtn">Calcular y Graficar</button>
      </div>
    `;

    container.querySelector("#mathKeypad").addEventListener("click", (e) => {
      const btn = e.target.closest("button");
      if (!btn) return;
      const input = container.querySelector("#mathExpr");
      const key = btn.dataset.key;
      if (key === "C") input.value = "";
      else input.value += key;
      input.focus();
    });

    container.querySelector("#toggleAngleBtn").addEventListener("click", handlers.onToggleAngle);
    container.querySelector("#runMathBtn").addEventListener("click", () => {
      handlers.onMath({
        expr: container.querySelector("#mathExpr").value,
        xVal: parseFloat(container.querySelector("#mathX").value) || 0,
        range: parseFloat(container.querySelector("#mathRange").value) || 10
      });
    });
    return;
  }

  if (tab === "physics") {
    container.innerHTML = `
      <h2 class="section-title">Modulos de Fisica</h2>
      <div class="form-grid">
        <div class="form-full">
          <label for="phyTopic">Submodulo</label>
          <select id="phyTopic">
            <option value="kinematics">Cinematica (MRU, MRUV, Caida Libre)</option>
            <option value="energy">Trabajo y Energia Mecanica</option>
            <option value="shm">MAS y Ondas Mecanicas</option>
            <option value="em">Electrodinamica y Electromagnetismo</option>
          </select>
        </div>
      </div>
      <div id="phyFields"></div>
      <button type="button" class="btn-primary" id="runPhyBtn">Resolver Fisica</button>
    `;

    const fieldsEl = container.querySelector("#phyFields");
    const topicEl = container.querySelector("#phyTopic");
    const renderFields = () => {
      const t = topicEl.value;
      if (t === "kinematics") {
        fieldsEl.innerHTML = `
          <div class="form-grid">
            <div class="form-full">
              <label>Tipo de movimiento</label>
              <select id="kMode">
                <option value="mruv">MRUV (Acelerado)</option>
                <option value="mru">MRU (Velocidad constante)</option>
                <option value="freefall">Caida Libre (g = -9.81 m/s^2)</option>
              </select>
            </div>
            <div><label>Velocidad inicial v0 (m/s)</label><input id="kV0" type="number" step="any" value="15" /></div>
            <div><label>Aceleracion a (m/s^2)</label><input id="kA" type="number" step="any" value="2" /></div>
            <div><label>Tiempo t (s)</label><input id="kT" type="number" step="any" value="4" /></div>
            <div><label>Altura inicial h0 (m)</label><input id="kH0" type="number" step="any" value="40" /></div>
          </div>`;
      } else if (t === "energy") {
        fieldsEl.innerHTML = `
          <div class="form-grid">
            <div><label>Masa m (kg)</label><input id="eM" type="number" step="any" value="5" /></div>
            <div><label>Velocidad v (m/s)</label><input id="eV" type="number" step="any" value="8" /></div>
            <div><label>Altura h (m)</label><input id="eH" type="number" step="any" value="10" /></div>
            <div><label>Fuerza aplicada F (N)</label><input id="eF" type="number" step="any" value="30" /></div>
            <div><label>Distancia d (m)</label><input id="eD" type="number" step="any" value="12" /></div>
            <div><label>Angulo (grados)</label><input id="eAng" type="number" step="any" value="30" /></div>
          </div>`;
      } else if (t === "shm") {
        fieldsEl.innerHTML = `
          <div class="form-grid">
            <div><label>Amplitud A (m)</label><input id="sA" type="number" step="any" value="0.5" /></div>
            <div><label>Frecuencia f (Hz)</label><input id="sF" type="number" step="any" value="2" /></div>
            <div><label>Fase inicial (deg)</label><input id="sP" type="number" step="any" value="0" /></div>
            <div><label>Velocidad onda v (m/s)</label><input id="sV" type="number" step="any" value="340" /></div>
          </div>`;
      } else {
        fieldsEl.innerHTML = `
          <div class="form-grid">
            <div><label>Voltaje V (V)</label><input id="emV" type="number" step="any" value="12" /></div>
            <div><label>Resistencia R (Ohm)</label><input id="emR" type="number" step="any" value="4" /></div>
            <div><label>Carga q (C)</label><input id="emQ" type="number" step="any" value="0.0000016" /></div>
            <div><label>Velocidad v (m/s)</label><input id="emVel" type="number" step="any" value="2000" /></div>
            <div><label>Campo B (T)</label><input id="emB" type="number" step="any" value="0.5" /></div>
            <div><label>Angulo (deg)</label><input id="emAng" type="number" step="any" value="90" /></div>
          </div>`;
      }
    };
    renderFields();
    topicEl.addEventListener("change", renderFields);
    container.querySelector("#runPhyBtn").addEventListener("click", () => {
      const t = topicEl.value;
      const num = (id) => parseFloat(container.querySelector(id).value);
      if (t === "kinematics") handlers.onPhysics("kinematics", { mode: container.querySelector("#kMode").value, v0: num("#kV0"), a: num("#kA"), t: num("#kT"), h0: num("#kH0") });
      else if (t === "energy") handlers.onPhysics("energy", { m: num("#eM"), v: num("#eV"), h: num("#eH"), force: num("#eF"), dist: num("#eD"), angleDeg: num("#eAng") });
      else if (t === "shm") handlers.onPhysics("shm", { amp: num("#sA"), freq: num("#sF"), phaseDeg: num("#sP"), waveSpeed: num("#sV") });
      else handlers.onPhysics("em", { voltage: num("#emV"), resistance: num("#emR"), charge: num("#emQ"), vel: num("#emVel"), bField: num("#emB"), angleDeg: num("#emAng") });
    });
    return;
  }

  if (tab === "chemistry") {
    container.innerHTML = `
      <h2 class="section-title">Modulos de Quimica</h2>
      <div class="form-grid">
        <div class="form-full">
          <label for="chemTopic">Submodulo</label>
          <select id="chemTopic">
            <option value="stoich">Estequiometria y Soluciones</option>
            <option value="organic">Quimica Organica (Hidrocarburos)</option>
            <option value="inorganic">Nomenclatura Inorganica</option>
            <option value="kinetics">Cinetica y Equilibrio (pH)</option>
            <option value="electro">Electroquimica (Faraday y dG)</option>
          </select>
        </div>
      </div>
      <div id="chemFields"></div>
      <button type="button" class="btn-primary" id="runChemBtn">Resolver Quimica</button>
    `;

    const fieldsEl = container.querySelector("#chemFields");
    const topicEl = container.querySelector("#chemTopic");
    const renderFields = () => {
      const t = topicEl.value;
      if (t === "stoich") {
        fieldsEl.innerHTML = `
          <div class="form-grid">
            <div class="form-full"><label>Formula quimica (ej. H2SO4, Ca(OH)2)</label><input id="cForm" value="H2SO4" /></div>
            <div><label>Masa soluto (g)</label><input id="cMass" type="number" step="any" value="49" /></div>
            <div><label>Volumen solucion (L)</label><input id="cVol" type="number" step="any" value="0.5" /></div>
          </div>`;
      } else if (t === "organic") {
        fieldsEl.innerHTML = `
          <div class="form-grid">
            <div><label>Atomos de Carbono (1-12)</label><input id="oC" type="number" min="1" max="12" value="4" /></div>
            <div><label>Familia</label>
              <select id="oFam">
                <option value="alcano">Alcano (enlace simple)</option>
                <option value="alqueno">Alqueno (enlace doble)</option>
                <option value="alquino">Alquino (enlace triple)</option>
              </select>
            </div>
          </div>`;
      } else if (t === "inorganic") {
        fieldsEl.innerHTML = `
          <div class="form-grid">
            <div class="form-full"><label>Formula inorganica (ej. Fe2O3, NaOH, H2SO4, NaCl)</label><input id="inForm" value="Fe2O3" /></div>
          </div>`;
      } else if (t === "kinetics") {
        fieldsEl.innerHTML = `
          <div class="form-grid">
            <div><label>Conc. inicial C0 (M)</label><input id="kinC0" type="number" step="any" value="1.5" /></div>
            <div><label>Constante k (1/s)</label><input id="kinK" type="number" step="any" value="0.08" /></div>
            <div><label>Tiempo t (s)</label><input id="kinT" type="number" step="any" value="25" /></div>
            <div><label>Concentracion [H+] (M)</label><input id="kinH" type="number" step="any" value="0.001" /></div>
          </div>`;
      } else {
        fieldsEl.innerHTML = `
          <div class="form-grid">
            <div><label>Corriente I (A)</label><input id="elI" type="number" step="any" value="2.5" /></div>
            <div><label>Tiempo t (s)</label><input id="elT" type="number" step="any" value="1800" /></div>
            <div><label>Electrones n</label><input id="elN" type="number" step="1" value="2" /></div>
            <div><label>Masa molar (g/mol)</label><input id="elPM" type="number" step="any" value="63.546" /></div>
            <div class="form-full"><label>Potencial de celda E (V)</label><input id="elE" type="number" step="any" value="1.10" /></div>
          </div>`;
      }
    };
    renderFields();
    topicEl.addEventListener("change", renderFields);
    container.querySelector("#runChemBtn").addEventListener("click", () => {
      const t = topicEl.value;
      const num = (id) => parseFloat(container.querySelector(id).value);
      if (t === "stoich") handlers.onChemistry("stoich", { formula: container.querySelector("#cForm").value, massG: num("#cMass"), volumeL: num("#cVol") });
      else if (t === "organic") handlers.onChemistry("organic", { carbons: num("#oC"), family: container.querySelector("#oFam").value });
      else if (t === "inorganic") handlers.onChemistry("inorganic", { formula: container.querySelector("#inForm").value });
      else if (t === "kinetics") handlers.onChemistry("kinetics", { c0: num("#kinC0"), kRate: num("#kinK"), timeMax: num("#kinT"), hConc: num("#kinH") });
      else handlers.onChemistry("electro", { currentA: num("#elI"), timeS: num("#elT"), electronsN: num("#elN"), molarMass: num("#elPM"), eCell: num("#elE") });
    });
    return;
  }

  if (tab === "biology") {
    container.innerHTML = `
      <h2 class="section-title">Biologia Cuantitativa</h2>
      <div class="form-grid">
        <div class="form-full">
          <label for="bioTopic">Submodulo</label>
          <select id="bioTopic">
            <option value="genetics">Genetica (Cuadro de Punnett)</option>
            <option value="evolution">Evolucion (Hardy-Weinberg)</option>
            <option value="ecology">Ecologia (Poblacion y Shannon)</option>
            <option value="circulatory">Sistema Circulatorio (Hemodinamica)</option>
          </select>
        </div>
      </div>
      <div id="bioFields"></div>
      <button type="button" class="btn-primary" id="runBioBtn">Resolver Biologia</button>
    `;

    const fieldsEl = container.querySelector("#bioFields");
    const topicEl = container.querySelector("#bioTopic");
    const renderFields = () => {
      const t = topicEl.value;
      if (t === "genetics") {
        fieldsEl.innerHTML = `
          <div class="form-grid">
            <div><label>Progenitor 1 (ej. Aa)</label><input id="bP1" value="Aa" maxlength="2" /></div>
            <div><label>Progenitor 2 (ej. Aa)</label><input id="bP2" value="Aa" maxlength="2" /></div>
          </div>`;
      } else if (t === "evolution") {
        fieldsEl.innerHTML = `
          <div class="form-grid">
            <div class="form-full"><label>Frecuencia alelo dominante p (0 a 1)</label><input id="bP" type="number" step="0.01" min="0" max="1" value="0.7" /></div>
          </div>`;
      } else if (t === "ecology") {
        fieldsEl.innerHTML = `
          <div class="form-grid">
            <div><label>Poblacion inicial N0</label><input id="ecN0" type="number" step="any" value="20" /></div>
            <div><label>Tasa crecimiento r</label><input id="ecR" type="number" step="any" value="0.35" /></div>
            <div><label>Capacidad de carga K</label><input id="ecK" type="number" step="any" value="500" /></div>
            <div><label>Tiempo maximo</label><input id="ecT" type="number" step="any" value="20" /></div>
            <div class="form-full"><label>Individuos por especie (CSV para Shannon)</label><input id="ecCsv" value="40, 25, 18, 12, 5" /></div>
          </div>`;
      } else {
        fieldsEl.innerHTML = `
          <div class="form-grid">
            <div><label>Frecuencia cardiaca (bpm)</label><input id="ciHr" type="number" step="any" value="72" /></div>
            <div><label>Volumen sistolico (mL)</label><input id="ciSv" type="number" step="any" value="70" /></div>
            <div><label>Presion sistolica (mmHg)</label><input id="ciSbp" type="number" step="any" value="120" /></div>
            <div><label>Presion diastolica (mmHg)</label><input id="ciDbp" type="number" step="any" value="80" /></div>
          </div>`;
      }
    };
    renderFields();
    topicEl.addEventListener("change", renderFields);
    container.querySelector("#runBioBtn").addEventListener("click", () => {
      const t = topicEl.value;
      const num = (id) => parseFloat(container.querySelector(id).value);
      if (t === "genetics") handlers.onBiology("genetics", { parent1: container.querySelector("#bP1").value, parent2: container.querySelector("#bP2").value });
      else if (t === "evolution") handlers.onBiology("evolution", { pFreq: num("#bP") });
      else if (t === "ecology") handlers.onBiology("ecology", { n0: num("#ecN0"), rRate: num("#ecR"), kCap: num("#ecK"), timeMax: num("#ecT"), speciesCsv: container.querySelector("#ecCsv").value });
      else handlers.onBiology("circulatory", { hr: num("#ciHr"), svMl: num("#ciSv"), sbp: num("#ciSbp"), dbp: num("#ciDbp") });
    });
    return;
  }

  // Pestana de Auditoria SHA-256
  container.innerHTML = `
    <h2 class="section-title">Auditoria Criptografica SHA-256</h2>
    <p class="foundation-text" style="margin-top:0;">Cada calculo genera una huella SHA-256 inmutable para verificar integridad antes de exportar reportes.</p>
    <div class="audit-actions">
      <button type="button" class="btn-primary" id="verifyAllBtn">Verificar Integridad</button>
      <button type="button" class="btn-ghost" id="exportAuditBtn">Exportar JSON</button>
    </div>
    <div id="auditVerifyStatus" style="margin-top:10px;"></div>
    <div class="audit-list">
      ${state.auditLog.length === 0
        ? `<p class="foundation-text">Aun no hay registros firmados en esta sesion.</p>`
        : state.auditLog.map((item) => `
          <div class="audit-item">
            <strong>${item.module}</strong> | ${item.expression}<br/>
            <span style="color:var(--cyan)">${item.result}</span>
            <div class="hash-chip">${item.sha256}</div>
          </div>
        `).join("")}
    </div>
  `;

  container.querySelector("#verifyAllBtn").addEventListener("click", handlers.onVerifyAudit);
  container.querySelector("#exportAuditBtn").addEventListener("click", handlers.onExportAudit);
}