# Clarté — Minuteur de Deep Work Adaptatif

**Clarté** est une application web minimaliste et lumineuse conçue pour le travail profond (*Deep Work*). Elle ajuste automatiquement la durée de tes sessions selon ton niveau de concentration déclaré, synthétise des ambiances sonores naturelles directement dans le navigateur et suit tes heures **réellement productives** sur la semaine.

## Fonctionnalités

- **Chronomètre de Deep Work adaptatif**
  - 4 états de concentration déclarés en un clic, chacun associé à une durée calibrée et une palette claire harmonieuse :
    - **Dispersé** (`20 min` / pause `5 min`) — *Aube Abricot*
    - **Stable** (`35 min` / pause `7 min`) — *Matin Azur*
    - **Concentré** (`50 min` / pause `10 min`) — *Sauge Émeraude*
    - **En Flow** (`75 min` / pause `15 min`) — *Cobalt Solaire*
  - **Bilan rapide de fin de session** : évalue la qualité réelle de ta concentration (*Hachée*, *Solide*, *Flow total*) pour pondérer tes minutes réellement productives et adapter automatiquement le bloc suivant (`-10`, `±0` ou `+10 min`).
  - **Prolongation `+10 min (Flow)`** : prolonge ton élan sans couper ton état de flow.

- **Générateur de bruits ambiants 100 % Web Audio API**
  - Aucun fichier audio externe requis : synthèse temps réel fluide et mixable de **Pluie fine**, **Bruit brun**, **Café feutré** et **Brise claire**.
  - Préréglages rapides (*Café pluvieux*, *Cocon brun*, *Matin clair*, *Silence*) et carillon harmonique doux en fin de session.

- **Suivi hebdomadaire des heures réellement productives**
  - Graphique interactif (`Lun` → `Dim`) distinguant le temps brut et le temps réellement focalisé, avec objectif quotidien personnalisable.
  - Indicateurs essentiels : total productif de la semaine, qualité de focus et pic d'énergie (*Matin*, *Après-midi*, *Soir*).
  - Sauvegarde locale automatique (`localStorage`) et copie du bilan hebdomadaire en un clic.

- **Outils cognitifs intégrés**
  - **Intention unique** pour ancrer la tâche en cours.
  - **Sas à pensées parasites** pour noter une idée sans quitter sa session et la retrouver tranquillement pendant la pause.
  - **Respiration guidée** (cycle 4-3-6) durant les pauses.
  - **Mode Zen** pour masquer tout le reste et ne garder que le chronomètre.

## Raccourcis clavier

| Touche | Action |
| :--- | :--- |
| `Espace` | Démarrer / Mettre en pause |
| `R` | Réinitialiser la session |
| `M` | Activer / Couper le paysage sonore |
| `F` | Activer / Quitter le Mode Zen |

## Utilisation locale ou GitHub Pages

Le projet est 100 % statique et sans étape de build :
- **En local** : ouvre simplement [`index.html`](index.html) dans ton navigateur.
- **Sur GitHub Pages** : active GitHub Pages sur la branche `main` (dossier racine `/`).

## Licence

Distribué sous licence [MIT](LICENSE).
