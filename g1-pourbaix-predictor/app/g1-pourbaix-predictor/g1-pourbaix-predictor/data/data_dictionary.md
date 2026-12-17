# Data dictionary

## data/clean/species_thermo.csv
| Column | Meaning | Unit | Type |
|---|---|---|---|
| metal | Element the species belongs to (Cu or Fe) | – | text |
| species | Species name (e.g. Cu2+, Fe3O4) | – | text |
| phase | s = solid, aq = dissolved | – | text |
| n_metal | Metal atoms per formula unit | – | integer |
| n_o | Oxygen atoms per formula unit | – | integer |
| n_h | Hydrogen atoms per formula unit | – | integer |
| charge | Ionic charge | – | integer |
| dgf_kj_mol | Standard Gibbs energy of formation at 25 °C, NBS data | kJ/mol | number |
| dgf_atlas_kj_mol | Same, Pourbaix Atlas data | kJ/mol | number |
| ds_kj_mol_k | Entropy of formation (from NBS ΔH°f and S°); blank = not available, ΔG held at 25 °C | kJ/(mol·K) | number |
| region_type | immunity, passivity or corrosion | – | text |
| solid_set | both, oxide or hydroxide: which solid-phase model includes the species | – | text |
| source | Literature source of dgf_kj_mol | – | text |

## data/clean/nernst_check.csv
| Column | Meaning | Unit | Type |
|---|---|---|---|
| metal | Cu or Fe | – | text |
| couple | Redox couple checked | – | text |
| e0_v | Standard potential from the Gibbs energies | V vs SHE | number |
| n | Electrons transferred | – | integer |
| conc_m | Ion concentration used | mol/L | number |
| e_calc_v | Nernst hand calculation | V vs SHE | number |
| e_software_v | Boundary found by the computed diagram (pH 2) | V vs SHE | number |
| difference_v | e_software_v − e_calc_v | V | number |

## data/raw/ocp_exp7.csv (to be added)
meas_id, metal, solution, ph, temp_c, e_mv_sce, observed, source. Same columns are accepted by the app's upload box.
