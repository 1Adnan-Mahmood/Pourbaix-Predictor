"""Stage 1: Cu and Fe Pourbaix diagrams from standard Gibbs energies (25 C).
Writes data/clean/nernst_check.csv and figures/pourbaix_cu_fe.png.
Run from the repository root: python notebooks/stage1_pourbaix.py"""
from pathlib import Path
import numpy as np, pandas as pd, matplotlib.pyplot as plt
from matplotlib.colors import ListedColormap
from matplotlib.patches import Patch

ROOT = Path(__file__).resolve().parents[1]
thermo = pd.read_csv(ROOT / "data/clean/species_thermo.csv")
thermo = thermo[(thermo.solid_set != "hydroxide") & thermo.metal.isin(["Cu", "Fe"])]  # oxide (equilibrium) diagram, NBS data, 25 C
G_H2O, RTLN10, F = -237.13, 5.708, 96.485  # kJ/mol, kJ/mol per decade, kJ/(V mol)

def energy(t, pH, E, conc):
    n_e = t.charge + 2 * t.n_o - t.n_h
    act = RTLN10 * np.log10(conc) if t.phase == "aq" else 0.0
    return (t.dgf_kj_mol - t.n_o * G_H2O + act - (2 * t.n_o - t.n_h) * RTLN10 * pH - n_e * F * E) / t.n_metal

def stable_map(metal, conc, PH, EE):
    t = thermo[thermo.metal == metal].reset_index(drop=True)
    return t, np.stack([energy(r, PH, EE, conc) for r in t.itertuples()]).argmin(axis=0)

pHv, Ev = np.linspace(-1, 15, 801), np.linspace(-1.8, 1.8, 1201)
PH, EE = np.meshgrid(pHv, Ev)
maps = {(m, c): stable_map(m, c, PH, EE) for m in ("Cu", "Fe") for c in (1e-6, 1e-4)}

# Nernst hand check vs computed metal/ion boundary at pH 2
rows = []
for m, ion, g in (("Cu", "Cu2+", 65.49), ("Fe", "Fe2+", -78.90)):
    e0 = g / (2 * F)
    for c in (1e-6, 1e-4):
        e_calc = e0 + RTLN10 / (2 * F) * np.log10(c)
        t, idx = maps[(m, c)]
        col = np.argmin(abs(pHv - 2.0)); names = t.species.values[idx[:, col]]
        j = np.where(names == ion)[0][0]; e_soft = (Ev[j - 1] + Ev[j]) / 2
        rows.append((m, f"{ion}/{m}", round(e0, 4), 2, c, round(e_calc, 4), round(e_soft, 4), round(e_soft - e_calc, 4)))
pd.DataFrame(rows, columns=["metal", "couple", "e0_v", "n", "conc_m", "e_calc_v", "e_software_v", "difference_v"]) \
  .to_csv(ROOT / "data/clean/nernst_check.csv", index=False)

# Figure
col = {"immunity": "#C9D7E8", "passivity": "#CFE6C8", "corrosion": "#F6DDC0"}
fig, axes = plt.subplots(1, 2, figsize=(7.2, 3.4), sharey=True)
for ax, m in zip(axes, ("Cu", "Fe")):
    t, idx = maps[(m, 1e-6)]
    ax.pcolormesh(pHv, Ev, idx, cmap=ListedColormap([col[r] for r in t.region_type]), vmin=-0.5, vmax=len(t) - 0.5, shading="nearest")
    ax.contour(pHv, Ev, idx, levels=np.arange(len(t)) + 0.5, colors="#333", linewidths=0.8)
    for k, sp in enumerate(t.species):
        mask = (idx == k) & (PH >= 0) & (PH <= 14) & (abs(EE) <= 1.4)
        if mask.sum() > 3000: ax.text(np.median(PH[mask]), np.median(EE[mask]), sp, ha="center", va="center", fontsize=8)
    ax.plot(pHv, 1.229 - 0.0592 * pHv, "--", c="#555", lw=0.9); ax.plot(pHv, -0.0592 * pHv, "--", c="#555", lw=0.9)
    ax.set(xlim=(0, 14), ylim=(-1.4, 1.6), xlabel="pH", title=f"{m} in water, 25 °C, ions 1e-6 M")
axes[0].set_ylabel("Potential (V vs SHE)")
fig.legend(handles=[Patch(fc=col[k], ec="#333", label=k) for k in col], loc="lower center", ncol=3, frameon=False)
fig.subplots_adjust(bottom=0.22, wspace=0.1)
(ROOT / "figures").mkdir(exist_ok=True)
fig.savefig(ROOT / "figures/pourbaix_cu_fe.png", dpi=300, bbox_inches="tight")
print(pd.read_csv(ROOT / "data/clean/nernst_check.csv").to_string(index=False))
