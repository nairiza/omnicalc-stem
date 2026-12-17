# OmniCalc STEM

Calculadora científica modular con interfaz futurista *glassmorphism*, plano cartesiano interactivo, explicación paso a paso de fundamentos y auditoría criptográfica **SHA-256**.

## Arquitectura

- `styles/`: tema translúcido futurista y diseño responsivo en CSS Grid.
- `src/core/parser.js`: evaluador matemático seguro (Shunting-Yard + RPN) con soporte de multiplicación implícita, grados/radianes y cero uso de `eval()`.
- `src/core/plotter.js`: motor gráfico en HTML5 Canvas para planos cartesianos, detección de raíces, series temporales y gráficos de barras.
- `src/modules/`: lógica pura para Física (Cinemática, Trabajo-Energía, MAS/Ondas, Electromagnetismo), Química (Estequiometría, Orgánica, Nomenclatura Inorgánica, Cinética/pH, Electroquímica) y Biología Cuantitativa (Punnett, Hardy-Weinberg, Ecología/Shannon, Hemodinámica).
- `src/security/auditSha256.js`: firma, verificación y exportación de historial mediante Web Crypto API (`SHA-256`).

## Ejecución local

Al utilizar módulos ES (`type="module"`) y `crypto.subtle`, ejecuta un servidor local desde la raíz del proyecto:

```powershell
python -m http.server 8000