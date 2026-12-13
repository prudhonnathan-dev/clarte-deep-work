# Clarté — Application PWA de Deep Work Adaptatif

**Clarté** est une application web installable (**PWA 100 % hors-ligne**) aux couleurs claires et lumineuses, conçue pour le travail profond (*Deep Work*). Elle calibre dynamiquement tes sessions selon ta concentration déclarée et ton rythme ultradien, synthétise un paysage sonore naturel sans aucun fichier audio externe et mesure tes heures **réellement productives** semaine après semaine.

🔗 **Utiliser ou installer l'application en ligne** : https://prudhonnathan-dev.github.io/clarte-deep-work/

---

## Installer Clarté comme application

Clarté ne dépend d'aucun CDN externe : une fois chargée, elle fonctionne **intégralement hors-ligne** (mode avion, train, bibliothèque).

- **Sur ordinateur (Chrome, Edge, Brave, Safari macOS)** : clique sur **« Installer l'app »** en haut à droite (ou sur l'icône d'installation de la barre d'adresse).
- **Sur Android (Chrome / Firefox / Samsung Internet)** : appuie sur **« Installer l'app »** ou sur le menu `⋮` → **Installer l'application**.
- **Sur iPhone / iPad (Safari)** : appuie sur **Partager** (`⎋`) → **Sur l’écran d’accueil**.

Les **raccourcis applicatifs** (appui long sur l'icône / clic droit dans le dock) permettent de démarrer instantanément un bloc **20 min**, **50 min** ou **75 min**.

---

## Fonctionnalités approfondies

### 1. Minuteur adaptatif & Rythme ultradien
- **4 états de concentration déclarés** avec palettes lumineuses adaptées :
  - **Dispersé** (`20 min` / pause `5 min`) — *Aube Abricot*
  - **Stable** (`35 min` / pause `7 min`) — *Matin Azur*
  - **Concentré** (`50 min` / pause `10 min`) — *Sauge Émeraude*
  - **En Flow** (`75 min` / pause `15 min`) — *Cobalt Solaire*
- **Calibrage continu** : le bilan rapide de fin de session pondère les minutes *réellement* productives (*65 %*, *90 %* ou *100 %*) et adapte automatiquement la durée du bloc suivant (`-10`, `±0` ou `+10 min`).
- **Rythme ultradien** : compteur visuel des blocs du jour et proposition automatique d'une grande pause réparatrice (15 min+) après deux blocs profonds consécutifs.
- **Protection du Flow** : bouton **`+10 min (Flow)`** pour prolonger un élan sans rupture, verrouillage d'écran actif (**Wake Lock API**) et **notifications système** optionnelles.

### 2. Clarté cognitive pendant la session
- **Intention unique & Domaine** (*Création*, *Code*, *Étude*, *Écriture*, *Stratégie*).
- **Plan de session (1 à 3 jalons)** : découpe ton bloc en micro-étapes cochables en direct, visibles même en **Mode Zen**.
- **Sas à pensées parasites** : dépose toute idée intrusive sans quitter ta session et traite-la tranquillement pendant la pause.
- **Pause régénératrice guidée** : respiration animée au choix (**Cohérence 4-3-6** ou **Respiration carrée 4-4-4-4**) et micro-rituels loin des écrans.

### 3. Paysage sonore mixable (100 % Web Audio API)
- **5 pistes synthétisées en temps réel** : **Pluie fine**, **Bruit brun**, **Café feutré**, **Brise claire** et **Onde focus binaurale** (*Gamma 40 Hz* analytique ou *Alpha 10 Hz* créatif).
- Volume global, **enregistrement de ton propre mix favori** (*Mon mix*), **pause automatique du son** pendant les pauses et carillon de fin au choix (*Bol cristallin*, *Harpe douce* ou *Muet*).

### 4. Analytique réelle & Portabilité des données
- **Navigation multi-semaines** (`‹` / `›`) avec comparaison directe par rapport à la semaine précédente.
- **Indicateurs clés** : temps productif net, qualité de focus réelle, série de jours actifs et pic d'énergie circadien (*Matin*, *Après-midi*, *Soir*).
- **Répartition par domaine** sur la semaine et ajout manuel de **sessions hors-écran** (lecture papier, tableau blanc, révisions).
- **100 % local-first** : export/import de sauvegarde complète (`.json`) et copie du bilan hebdomadaire en Markdown.

---

## Raccourcis clavier

| Touche | Action |
| :--- | :--- |
| `Espace` | Démarrer / Mettre en pause |
| `R` | Réinitialiser la session |
| `M` | Activer / Couper le paysage sonore |
| `F` | Activer / Quitter le Mode Zen |
| `Échap` | Fermer une fenêtre ouverte |

## Licence

Distribué sous licence [MIT](LICENSE).
