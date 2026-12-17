/* Pourbaix core for Cu and Fe in water.
   Same method as notebooks/stage1_pourbaix.py. Works in the browser and in Node (for tests).
   Free energies in kJ/mol, potentials in V vs SHE. */
(function (root) {
  // g: standard Gibbs energy of formation at 25 °C for each dataset (NBS, ATLAS).
  // dS: entropy of formation, kJ/(mol·K), from NBS ΔH°f and S° (null = not available, G held at 25 °C).
  // oxide / hydroxide: which solid-phase set the species belongs to ("both" = always present).
  const SPECIES = {
    Cu: [
      { id: "Cu",       label: "Cu",       phase: "s",  x: 1, y: 0, h: 0, q: 0,  g: { NBS: 0,      ATLAS: 0 },       dS: 0,          type: "immunity",  set: "both" },
      { id: "Cu+",      label: "Cu⁺",      phase: "aq", x: 1, y: 0, h: 0, q: 1,  g: { NBS: 49.98,  ATLAS: 50.21 },   dS: 0.07279,    type: "corrosion", set: "both" },
      { id: "Cu2+",     label: "Cu²⁺",     phase: "aq", x: 1, y: 0, h: 0, q: 2,  g: { NBS: 65.49,  ATLAS: 64.98 },   dS: -0.00207,   type: "corrosion", set: "both" },
      { id: "Cu2O",     label: "Cu₂O",     phase: "s",  x: 2, y: 1, h: 0, q: 0,  g: { NBS: -146.0, ATLAS: -146.36 },  dS: -0.07573,   type: "passivity", set: "both" },
      { id: "CuO",      label: "CuO",      phase: "s",  x: 1, y: 1, h: 0, q: 0,  g: { NBS: -129.7, ATLAS: -127.19 },  dS: -0.09309,   type: "passivity", set: "oxide" },
      { id: "Cu(OH)2",  label: "Cu(OH)₂",  phase: "s",  x: 1, y: 2, h: 2, q: 0,  g: { NBS: -356.9, ATLAS: -356.9 },   dS: null,       type: "passivity", set: "hydroxide" },
      { id: "HCuO2-",   label: "HCuO₂⁻",   phase: "aq", x: 1, y: 2, h: 1, q: -1, g: { NBS: -258.5, ATLAS: -256.98 },  dS: null,       type: "corrosion", set: "both" },
      { id: "CuO2 2-",  label: "CuO₂²⁻",   phase: "aq", x: 1, y: 2, h: 0, q: -2, g: { NBS: -183.6, ATLAS: -182.0 },   dS: null,       type: "corrosion", set: "both" },
      { id: "CuCl",     label: "CuCl",     phase: "s",  x: 1, y: 0, h: 0, q: 0, cl: 1, g: { NBS: -119.86, ATLAS: -119.86 }, dS: null,  type: "passivity", set: "chloride" },
      { id: "CuCl2-",   label: "CuCl₂⁻",   phase: "aq", x: 1, y: 0, h: 0, q: -1, cl: 2, g: { NBS: -240.1, ATLAS: -240.1 },  dS: null,     type: "corrosion", set: "chloride" },
    ],
    Fe: [
      { id: "Fe",       label: "Fe",       phase: "s",  x: 1, y: 0, h: 0, q: 0,  g: { NBS: 0,      ATLAS: 0 },       dS: 0,          type: "immunity",  set: "both" },
      { id: "Fe2+",     label: "Fe²⁺",     phase: "aq", x: 1, y: 0, h: 0, q: 2,  g: { NBS: -78.90, ATLAS: -84.94 },   dS: -0.0343,    type: "corrosion", set: "both" },
      { id: "Fe3+",     label: "Fe³⁺",     phase: "aq", x: 1, y: 0, h: 0, q: 3,  g: { NBS: -4.7,   ATLAS: -10.59 },   dS: -0.14716,   type: "corrosion", set: "both" },
      { id: "Fe3O4",    label: "Fe₃O₄",    phase: "s",  x: 3, y: 4, h: 0, q: 0,  g: { NBS: -1015.4, ATLAS: -1014.2 }, dS: -0.34572,   type: "passivity", set: "oxide" },
      { id: "Fe2O3",    label: "Fe₂O₃",    phase: "s",  x: 2, y: 3, h: 0, q: 0,  g: { NBS: -742.2, ATLAS: -740.99 },  dS: -0.27487,   type: "passivity", set: "oxide" },
      { id: "Fe(OH)2",  label: "Fe(OH)₂",  phase: "s",  x: 1, y: 2, h: 2, q: 0,  g: { NBS: -486.5, ATLAS: -483.5 },   dS: null,       type: "passivity", set: "hydroxide" },
      { id: "Fe(OH)3",  label: "Fe(OH)₃",  phase: "s",  x: 1, y: 3, h: 3, q: 0,  g: { NBS: -696.5, ATLAS: -694.5 },   dS: null,       type: "passivity", set: "hydroxide" },
      { id: "HFeO2-",   label: "HFeO₂⁻",   phase: "aq", x: 1, y: 2, h: 1, q: -1, g: { NBS: -379.2, ATLAS: -379.18 },  dS: null,       type: "corrosion", set: "both" },
    ],
    Al: [
      { id: "Al",       label: "Al",       phase: "s",  x: 1, y: 0, h: 0, q: 0,  g: { NBS: 0,       ATLAS: 0 },        dS: 0,    type: "immunity",  set: "both" },
      { id: "Al3+",     label: "Al³⁺",     phase: "aq", x: 1, y: 0, h: 0, q: 3,  g: { NBS: -485.0,  ATLAS: -485.3 },   dS: null, type: "corrosion", set: "both" },
      { id: "Al2O3",    label: "Al₂O₃",    phase: "s",  x: 2, y: 3, h: 0, q: 0,  g: { NBS: -1582.3, ATLAS: -1576.4 },  dS: null, type: "passivity", set: "oxide" },
      { id: "Al(OH)3",  label: "Al(OH)₃",  phase: "s",  x: 1, y: 3, h: 3, q: 0,  g: { NBS: -1154.9, ATLAS: -1150.4 },  dS: null, type: "passivity", set: "both" },
      { id: "AlO2-",    label: "AlO₂⁻",    phase: "aq", x: 1, y: 2, h: 0, q: -1, g: { NBS: -830.9,  ATLAS: -839.8 },   dS: null, type: "corrosion", set: "both" },
    ],
    Zn: [
      { id: "Zn",       label: "Zn",       phase: "s",  x: 1, y: 0, h: 0, q: 0,  g: { NBS: 0,       ATLAS: 0 },        dS: 0,    type: "immunity",  set: "both" },
      { id: "Zn2+",     label: "Zn²⁺",     phase: "aq", x: 1, y: 0, h: 0, q: 2,  g: { NBS: -147.06, ATLAS: -147.2 },   dS: null, type: "corrosion", set: "both" },
      { id: "ZnO",      label: "ZnO",      phase: "s",  x: 1, y: 1, h: 0, q: 0,  g: { NBS: -318.30, ATLAS: -318.2 },   dS: null, type: "passivity", set: "oxide" },
      { id: "Zn(OH)2",  label: "Zn(OH)₂",  phase: "s",  x: 1, y: 2, h: 2, q: 0,  g: { NBS: -553.5,  ATLAS: -553.5 },   dS: null, type: "passivity", set: "hydroxide" },
      { id: "HZnO2-",   label: "HZnO₂⁻",   phase: "aq", x: 1, y: 2, h: 1, q: -1, g: { NBS: -464.0,  ATLAS: -464.0 },   dS: null, type: "corrosion", set: "both" },
      { id: "ZnO2 2-",  label: "ZnO₂²⁻",   phase: "aq", x: 1, y: 2, h: 0, q: -2, g: { NBS: -389.2,  ATLAS: -389.2 },   dS: null, type: "corrosion", set: "both" },
    ],
    Ni: [
      { id: "Ni",       label: "Ni",       phase: "s",  x: 1, y: 0, h: 0, q: 0,  g: { NBS: 0,       ATLAS: 0 },        dS: 0,    type: "immunity",  set: "both" },
      { id: "Ni2+",     label: "Ni²⁺",     phase: "aq", x: 1, y: 0, h: 0, q: 2,  g: { NBS: -45.6,   ATLAS: -48.2 },    dS: null, type: "corrosion", set: "both" },
      { id: "NiO",      label: "NiO",      phase: "s",  x: 1, y: 1, h: 0, q: 0,  g: { NBS: -211.7,  ATLAS: -216.5 },   dS: null, type: "passivity", set: "oxide" },
      { id: "Ni(OH)2",  label: "Ni(OH)₂",  phase: "s",  x: 1, y: 2, h: 2, q: 0,  g: { NBS: -447.2,  ATLAS: -453.1 },   dS: null, type: "passivity", set: "hydroxide" },
      { id: "HNiO2-",   label: "HNiO₂⁻",   phase: "aq", x: 1, y: 2, h: 1, q: -1, g: { NBS: -349.2,  ATLAS: -349.2 },   dS: null, type: "corrosion", set: "both" },
    ],
    Cr: [
      { id: "Cr",       label: "Cr",       phase: "s",  x: 1, y: 0, h: 0, q: 0,  g: { NBS: 0,       ATLAS: 0 },        dS: 0,    type: "immunity",  set: "both" },
      { id: "Cr2+",     label: "Cr²⁺",     phase: "aq", x: 1, y: 0, h: 0, q: 2,  g: { NBS: -176.1,  ATLAS: -176.1 },   dS: null, type: "corrosion", set: "both" },
      { id: "Cr3+",     label: "Cr³⁺",     phase: "aq", x: 1, y: 0, h: 0, q: 3,  g: { NBS: -215.5,  ATLAS: -215.5 },   dS: null, type: "corrosion", set: "both" },
      { id: "Cr2O3",    label: "Cr₂O₃",    phase: "s",  x: 2, y: 3, h: 0, q: 0,  g: { NBS: -1058.1, ATLAS: -1053.1 },  dS: null, type: "passivity", set: "both" },
      { id: "HCrO4-",   label: "HCrO₄⁻",   phase: "aq", x: 1, y: 4, h: 1, q: -1, g: { NBS: -764.7,  ATLAS: -764.8 },   dS: null, type: "corrosion", set: "both" },
      { id: "CrO4 2-",  label: "CrO₄²⁻",   phase: "aq", x: 1, y: 4, h: 0, q: -2, g: { NBS: -727.75, ATLAS: -736.8 },   dS: null, type: "corrosion", set: "both" },
    ],
    Mg: [
      { id: "Mg",       label: "Mg",       phase: "s",  x: 1, y: 0, h: 0, q: 0,  g: { NBS: 0,       ATLAS: 0 },        dS: 0,    type: "immunity",  set: "both" },
      { id: "Mg2+",     label: "Mg²⁺",     phase: "aq", x: 1, y: 0, h: 0, q: 2,  g: { NBS: -454.8,  ATLAS: -456.0 },   dS: null, type: "corrosion", set: "both" },
      { id: "Mg(OH)2",  label: "Mg(OH)₂",  phase: "s",  x: 1, y: 2, h: 2, q: 0,  g: { NBS: -833.5,  ATLAS: -833.7 },   dS: null, type: "passivity", set: "both" },
    ],
  };
  const WATER = { g: { NBS: -237.13, ATLAS: -237.19 }, dS: -0.16334 };
  const G_CL = -131.23; // Cl- (aq), NBS
  const MEANING = {
    "Cu": "Copper metal is the stable form. The metal is immune: it cannot corrode here.",
    "Cu+": "Cu⁺ ions are stable. Copper dissolves (corrosion).",
    "Cu2+": "Cu²⁺ ions are stable. Copper dissolves into solution (corrosion).",
    "Cu2O": "Cuprous oxide (Cu₂O) is stable. A surface oxide can form and protect the metal (passivity).",
    "CuO": "Cupric oxide (CuO) is stable. A surface oxide can form and protect the metal (passivity).",
    "CuCl": "Cuprous chloride (CuCl) is stable. A chloride film forms on copper in salty water (partly protective).",
    "CuCl2-": "CuCl₂⁻ complex ions are stable. Copper dissolves as a chloride complex, as in seawater (corrosion).",
    "Cu(OH)2": "Copper hydroxide (Cu(OH)₂) is stable in the hydroxide model. A fresh hydroxide film can form (passivity).",
    "HCuO2-": "HCuO₂⁻ ions are stable. Copper dissolves in strong alkali (corrosion).",
    "CuO2 2-": "CuO₂²⁻ ions are stable. Copper dissolves in strong alkali (corrosion).",
    "Fe": "Iron metal is the stable form. The metal is immune: it cannot corrode here.",
    "Fe2+": "Fe²⁺ ions are stable. Iron dissolves (active corrosion, as in acid rusting).",
    "Fe3+": "Fe³⁺ ions are stable. Iron dissolves in strongly oxidising acid (corrosion).",
    "Fe3O4": "Magnetite (Fe₃O₄) is stable. A surface oxide can form (passivity).",
    "Fe2O3": "Haematite (Fe₂O₃) is stable. A protective oxide film can form (passivity).",
    "Fe(OH)2": "Ferrous hydroxide (Fe(OH)₂) is stable in the hydroxide model. A fresh film can form (passivity).",
    "Fe(OH)3": "Ferric hydroxide (Fe(OH)₃) is stable in the hydroxide model: the familiar rust film (passivity).",
    "HFeO2-": "HFeO₂⁻ ions are stable. Iron dissolves in very strong alkali (caustic corrosion).",
    "Al": "Aluminium metal is the stable form: it is immune here.",
    "Al3+": "Al³⁺ ions are stable. Aluminium dissolves in acid (corrosion).",
    "Al2O3": "Alumina (Al₂O₃) is stable. The thin oxide film that protects aluminium can form (passivity).",
    "Al(OH)3": "Gibbsite (Al(OH)₃), the stable form of alumina in water, is stable. The protective film on aluminium can form (passivity).",
    "AlO2-": "Aluminate ions (AlO₂⁻) are stable. Aluminium dissolves in alkali, e.g. in fresh concrete or caustic cleaners (corrosion).",
    "Zn": "Zinc metal is the stable form: it is immune here.",
    "Zn2+": "Zn²⁺ ions are stable. Zinc dissolves; this is how a galvanised coating sacrifices itself (corrosion).",
    "ZnO": "Zinc oxide is stable. A protective white film can form (passivity).",
    "Zn(OH)2": "Zinc hydroxide is stable in the hydroxide model (passivity).",
    "HZnO2-": "HZnO₂⁻ (zincate) ions are stable. Zinc dissolves in strong alkali (corrosion).",
    "ZnO2 2-": "ZnO₂²⁻ (zincate) ions are stable. Zinc dissolves in strong alkali (corrosion).",
    "Ni": "Nickel metal is the stable form: it is immune here.",
    "Ni2+": "Ni²⁺ ions are stable. Nickel dissolves (corrosion).",
    "NiO": "Nickel oxide is stable. A protective film can form (passivity).",
    "Ni(OH)2": "Nickel hydroxide is stable in the hydroxide model (passivity).",
    "HNiO2-": "HNiO₂⁻ ions are stable. Nickel dissolves in very strong alkali (corrosion).",
    "Cr": "Chromium metal is the stable form: it is immune here.",
    "Cr2+": "Cr²⁺ ions are stable. Chromium dissolves (active corrosion).",
    "Cr3+": "Cr³⁺ ions are stable. Chromium dissolves in acid (corrosion).",
    "Cr2O3": "Chromium oxide (Cr₂O₃) is stable. This is the film that makes stainless steel stainless (passivity).",
    "HCrO4-": "HCrO₄⁻ (chromate) ions are stable. The oxide dissolves at very high potentials (transpassive corrosion).",
    "CrO4 2-": "CrO₄²⁻ (chromate) ions are stable. The oxide dissolves at high potentials (transpassive corrosion).",
    "Mg": "Magnesium metal is the stable form: it is immune here.",
    "Mg2+": "Mg²⁺ ions are stable. Magnesium dissolves easily (corrosion); this is why it is used as a sacrificial anode.",
    "Mg(OH)2": "Magnesium hydroxide (brucite) is stable. A film can form in alkaline water (passivity).",
  };
  const REF = { "SHE": 0.0, "SCE": 0.241, "Ag/AgCl (sat. KCl)": 0.197, "Ag/AgCl (seawater)": 0.25, "Cu/CuSO4 (CSE)": 0.316 };
  const F = 96.485, R = 0.0083144626, LN10 = Math.LN10;

  // Options: { ds: "NBS"|"ATLAS", solids: "oxide"|"hydroxide", T: kelvin }
  const DEF = { ds: "NBS", solids: "oxide", T: 298.15, cl: null, aM: null };
  const opt = o => Object.assign({}, DEF, o || {});
  const rtln10 = T => R * T * LN10;
  const species = (metal, o) => { o = opt(o); return SPECIES[metal].filter(s => s.set === "both" || s.set === o.solids || (s.set === "chloride" && o.cl !== null)); };
  const gOf = (s, o) => { const g25 = s.g[o.ds]; return (s.dS === null || o.T === 298.15) ? g25 : g25 - (o.T - 298.15) * s.dS; };
  const gWater = o => WATER.g[o.ds] - (o.T - 298.15) * WATER.dS;
  const tempHeld = (metal, o) => { o = opt(o); return o.T === 298.15 ? [] : species(metal, o).filter(s => s.dS === null).map(s => s.label); };

  // Free energy per metal atom as a + b·pH + c·E (kJ). Reaction: x M + y H2O -> species + (2y-h) H+ + n e-
  // Reaction: x M + y H2O + z Cl- -> species + (2y-h) H+ + n e-, with n = q + 2y - h + z
  function coeffs(s, c, o, metal) {
    const z = s.cl || 0, n = s.q + 2 * s.y - s.h + z, k = rtln10(o.T);
    const act = s.phase === "aq" ? k * Math.log10(c) : 0;
    const clTerm = z ? -z * (G_CL + k * o.cl) : 0;
    let a = (gOf(s, o) - s.y * gWater(o) + act + clTerm) / s.x;
    // Metal dissolved in an alloy: activity a_M < 1 lowers the metal's own free energy (per atom).
    if (o.aM && metal && o.aM[metal] !== undefined && s.id === metal) a += k * o.aM[metal];
    return { a, b: -(2 * s.y - s.h) * k / s.x, c: -n * F / s.x, n, nH: 2 * s.y - s.h };
  }
  const energy = (s, pH, E, c, o, metal) => { const k = coeffs(s, c, opt(o), metal); return k.a + k.b * pH + k.c * E; };
  function stableIndex(metal, pH, E, c, o) {
    o = opt(o); const L = species(metal, o); let best = 0, bg = Infinity;
    for (let i = 0; i < L.length; i++) { const g = energy(L[i], pH, E, c, o, metal); if (g < bg) { bg = g; best = i; } }
    return best;
  }
  const stable = (metal, pH, E, c, o) => species(metal, o)[stableIndex(metal, pH, E, c, o)];
  const grid = (metal, c, pHs, Es, o) => Es.map(E => pHs.map(p => stableIndex(metal, p, E, c, o)));

  // Boundary between two species A and B: E = e0 + m·pH, or a vertical line pH = p.
  function boundary(A, B, c, o, metal) {
    o = opt(o); const a = coeffs(A, c, o, metal), b = coeffs(B, c, o, metal);
    if (Math.abs(a.c - b.c) < 1e-9) return { vertical: true, pH: (b.a - a.a) / (a.b - b.b) };
    return { vertical: false, e0: (b.a - a.a) / (a.c - b.c), m: (b.b - a.b) / (a.c - b.c) };
  }
  const fmtBoundary = bd => bd.vertical ? `pH = ${bd.pH.toFixed(2)}`
    : Math.abs(bd.m) < 1e-6 ? `E = ${bd.e0.toFixed(3)} V` : `E = ${bd.e0.toFixed(3)} ${bd.m < 0 ? "−" : "+"} ${Math.abs(bd.m).toFixed(4)} pH`;

  function bisectE(pred, lo, hi) { for (let k = 0; k < 60; k++) { const m = (lo + hi) / 2; if (pred(m)) lo = m; else hi = m; } return (lo + hi) / 2; }
  const immunityTop = (metal, pH, c, o) => bisectE(E => stableIndex(metal, pH, E, c, o) === 0, -3, 3);
  const waterO2 = (pH, o) => { o = opt(o); return -gWater(o) / (2 * F) - rtln10(o.T) / F * pH; };
  const waterH2 = (pH, o) => { o = opt(o); return -rtln10(o.T) / F * pH; };

  function envVerdict(metal, pH, c, aerated, o) {
    const eox = aerated ? waterO2(pH, o) : waterH2(pH, o);
    const eimm = immunityTop(metal, pH, c, o);
    if (eimm >= eox) return { verdict: "immune", product: species(metal, o)[0], eimm, eox };
    const prod = stable(metal, pH, eimm + 0.002, c, o);
    return { verdict: prod.phase === "aq" ? "corrodes" : "passivates", product: prod, eimm, eox };
  }
  function passiveWindows(metal, E, c, o) {
    const out = []; let start = null;
    for (let i = 0; i <= 1400; i++) {
      const p = i / 100, ok = stable(metal, p, E, c, o).type === "passivity";
      if (ok && start === null) start = p;
      if ((!ok || i === 1400) && start !== null) { out.push([start, ok ? p : p - 0.01]); start = null; }
    }
    return out;
  }
  // Text of the formation reaction used for each species.
  function reactionText(metal, s) {
    if (s.id === metal) return `${metal} (reference state)`;
    const nH = 2 * s.y - s.h, n = s.q + 2 * s.y - s.h, L = [];
    const lhs = [`${s.x > 1 ? s.x + " " : ""}${metal}`]; if (s.y) lhs.push(`${s.y > 1 ? s.y + " " : ""}H₂O`);
    const rhs = [s.label]; if (nH) rhs.push(`${nH > 1 ? nH + " " : ""}H⁺`); if (n) rhs.push(`${n > 1 ? n + " " : ""}e⁻`);
    return `${lhs.join(" + ")} → ${rhs.join(" + ")}`;
  }
  function solubility(metal, pH, E, o) {
    o = opt(o); const L = species(metal, o), solids = L.filter(s => s.phase === "s"), aqs = L.filter(s => s.phase === "aq");
    let best = null, bg = Infinity;
    for (const s of solids) { const g = energy(s, pH, E, 1, o, metal); if (g < bg) { bg = g; best = s; } }
    if (best && best.id === metal) return { solid: best, total: 0, parts: [] };
    const k = rtln10(o.T); let total = 0; const parts = [];
    for (const s of aqs) { const g1 = energy(s, pH, E, 1, o, metal); const logc = (bg - g1) / k; const cc = Math.pow(10, Math.min(logc, 3)); total += cc; parts.push({ s, logc }); }
    return { solid: best, total, parts };
  }
  const api = { SPECIES, WATER, MEANING, REF, F, R, rtln10, opt, species, gOf, gWater, tempHeld, coeffs, energy, stableIndex, stable, grid,
    boundary, fmtBoundary, solubility, G_CL, bisectE, immunityTop, waterO2, waterH2, envVerdict, passiveWindows, reactionText };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.Pourbaix = api;
})(this);
