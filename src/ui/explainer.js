export function renderExplanation(container, payload, auditEntry) {
  let punnettHtml = "";
  if (payload.punnett) {
    const { g1, g2, grid } = payload.punnett;
    punnettHtml = `
      <table class="punnett-table">
        <thead>
          <tr><th>x</th><th>${g2[0]}</th><th>${g2[1]}</th></tr>
        </thead>
        <tbody>
          <tr><th>${g1[0]}</th><td>${grid[0][0]}</td><td>${grid[0][1]}</td></tr>
          <tr><th>${g1[1]}</th><td>${grid[1][0]}</td><td>${grid[1][1]}</td></tr>
        </tbody>
      </table>
    `;
  }

  container.innerHTML = `
    <span class="badge badge-cyan">${payload.title}</span>
    <div class="result-value">${payload.result}</div>
    <div class="formula-box">${payload.formula}</div>
    ${punnettHtml}
    <ol class="steps-list">
      ${payload.steps.map((s) => `<li>${s}</li>`).join("")}
    </ol>
    <p class="foundation-text"><strong>Fundamento:</strong> ${payload.foundation}</p>
    ${auditEntry ? `<div class="hash-chip">SHA-256: ${auditEntry.sha256}</div>` : ""}
  `;
}

export function renderError(container, message) {
  container.innerHTML = `
    <span class="badge badge-err">Error de validacion</span>
    <div class="result-value" style="color: var(--rose); font-size: 1.15rem;">${message}</div>
    <p class="foundation-text">Revisa los valores ingresados. El motor defensivo bloquea divisiones por cero, sintaxis invalida o magnitudes fuera de dominio fisico.</p>
  `;
}