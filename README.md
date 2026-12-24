# Renfo — genou & dos

Appli de renforcement musculaire du genou et du dos (PWA), avec suivi kiné.

Aucune donnée personnelle ni médicale dans ce dépôt public : le profil, le prénom et le suivi sont dans le dépôt privé de données (`programme.json`, `seances.json`).
Matériel : élastique, tapis de marche, rameur. Suivi du poids intégré. Thème gothique, icône château (`castle.svg`).

- Appli : `index.html`, publiée par GitHub Pages depuis ce dépôt.
- Données : dépôt **privé** `Leveilleur-bit/Renfo-donees`.

## Fichiers du dépôt privé `Renfo-donees`

### `seances.json` (écrit par l'appli)
```json
{
  "seances": [{
    "id": "…", "date": "ISO", "prog": "genou|dos|complet|cardio", "programme": "Genou",
    "phase": 1, "duree_s": 1520, "douleur": 2, "interrompue": false, "note": "…",
    "exercices": [{"id": "slr", "nom": "Élévation jambe tendue", "series_prevues": 2,
                   "series_faites": 2, "valeur": 10, "unite": "reps", "par_cote": true, "douleur": true}]
  }],
  "suivi": [{"id": "j2026-11-14", "jour": "2026-11-14", "douleur": 2,
             "gonflement": "aucun|léger|net", "symptomes": ["blocage", "dérobement", "raideur matin"]}],
  "taille_cm": 178, "annee_naissance": 1980, "questions_kine": "…",
  "ajustements": {"pont": {"d": 2, "s": 0, "vu": "ISO"}},
  "cuisses": [{"id": "c2026-11-14", "jour": "2026-11-14", "droite_cm": 52, "gauche_cm": 54.5}],
  "quotidien": [{"id": "q2026-11-14", "jour": "2026-11-14", "score": 34, "reponses": {"escMontee": 1, "escDescente": 2, "chaiseBasse": 1, "marche30": 0, "pivot": 3, "sommeil": 1, "assis": 2, "ramasser": 1}}],
  "tests": [{"id": "t2026-11-14", "jour": "2026-11-14", "assis30": 11, "chaise_s": 45, "equi_d_s": 18, "equi_g_s": 40, "douleur": 1}],
  "poids": [{"id": "p2026-11-14", "jour": "2026-11-14", "kg": 83.2, "supprime": false}]
}
```

Chaque exercice d'une séance peut avoir `ressenti` (`facile|correct|dur`). `suivi[]` contient aussi `dos` (0–10), `dos_zone`, et le sommeil de la nuit précédente : `coucher`, `lever` (« HH:MM ») et `sommeil_q` (1–5). Les champs scalaires ont un `<champ>_maj` (horodatage) pour la fusion.

Séances saisies à la main (kiné, marche…) : `manuel: true`, `prog` = `kine|libre|marche|rameur|autre`, champs `contenu`, `consignes` (kiné), `note`. Toute entrée peut porter `supprime: true`.

### `programme.json` (facultatif, écrit par Claude ou selon les consignes du kiné)
Lu par l'appli à chaque synchro, il ajuste le programme sans toucher au code.
```json
{
  "message": "Pont fessier passé à 3×15.",
  "rdv_chirurgien": "AAAA-MM-JJ",
  "exercices": { "pont": { "m": "Nouvelle consigne…" } },
  "programmes": {
    "genou": { "items": [["tapis",[1,1],[300,300],0], ["pont",[3,3],[15,15],45]] },
    "cardio": null
  }
}
```
Champs personnels possibles (jamais dans le code public) : `prenom`, `profil_bilan` (ligne de profil en tête du bilan kiné), `nevralgie_txt`, `nevralgie`, `nevralgie_depuis`.

Format d'un item : `[id_exercice, [séries phase1, phase2], [reps ou secondes phase1, phase2], repos_s]`.
Zones : `knee|back|cardio|stretch`. Programmes d'étirements : `etirJambes`, `etirDos` (`etir: true`) ; les séances Genou, Dos, Complète et Cardio se terminent par un retour au calme.
Un exercice nouveau peut être défini dans `exercices` avec `n` (nom), `z` (`knee|back|cardio`), `eq`, `t` (`reps|time`), `d`, `c` (consignes), `m` (note d'adaptation), `w` (alerte), `side` (par côté).

## Token
Token GitHub *fine-grained* : dépôt `Renfo-donees` uniquement, permission **Contents : Read and write**. À coller dans Réglages. Il reste stocké sur le téléphone.

## Repas du midi (`repas.js`)
8 recettes de 4 portions (`RECETTES`), 4 menus en rotation à partir du lundi 4 janvier 2027 (`MENUS` A à D : un plat pour lun-mar-mer au réfrigérateur, un pour jeu-ven au congélateur). Données synchronisées : `repas[]` (`id` = `r` + date du lundi, `menu`, `plats`, `date` de préparation) et `reserve_congel` (portions d'avance au congélateur).

## Coach global
Trois circuits de ≈ 30 min (`globalA` Poussée, `globalB` Tirage, `globalC` Équilibre), 2 tours, proposés à tour de rôle comme « séance du jour », objectif 3 par semaine. Format d'item : `[id, séries, valeurs, repos entre séries, repos après l'exercice, remplaçant en mode névralgie]`. Nouveaux exercices du haut du corps (zone `upper`, élastique ou table, jamais à genoux) : `pompesInc`, `devEpaules`, `curl`, `triceps`, `facePull`, `pressePec` ; et `stepUp` (marche basse ≤ 20 cm).

## Exercices du kiné, reprise du haut du corps, lendemain

- `exos_kine` (+ `exos_kine_maj`) : exercices saisis dans l'appli à partir des consignes du kiné : `[{id, n (nom), t: "reps"|"time", s (séries), v (reps ou secondes), side, c (consignes, une par ligne)}]`. Ils forment la séance `kineMaison` (« Kiné à la maison »), non filtrée par le mode névralgie. Les exercices ont l'identifiant `k_<id>` dans `seances[].exercices`.
- `reprise_haut` (+ `_maj`) : `{on, palier (1–3), depuis, accord}`. Séance `repriseHaut` : palier 1 mobilité sans charge, palier 2 élastique léger, palier 3 renforcement. Ne s'active qu'après la case « accord du kiné ou du médecin ».
- `suivi[].lendemain` : `pire` | `pareil` | `mieux`, état du genou le lendemain d'une séance. `pire` fait proposer la séance « Genou irritable » sur l'accueil.
- `tour_taille[]` : `{id: "w<jour>", jour, cm}` (Mesures → Tours), repère de perte de gras.
- `tests[].pont_s` : pont fessier tenu (secondes, max 120), test de force-endurance du dos et des fessiers.

## Mobilité & détente
Bibliothèque complémentaire (onglet Exercices → Mobilité & détente), 7 zones (`MOB`) : hanches, chevilles, bassin, thoracique, épaules, étirements doux, respiration et relaxation. Chaque exercice a un schéma, une dose, des consignes (`c`) et des précautions (`p`). Chaque zone se lance en série guidée : programmes `mob_hanche`, `mob_cheville`, `mob_bassin`, `mob_thorax`, `mob_epaule`, `mob_doux`, `mob_respi` (`etir: true`, ne comptent pas dans les 3 séances de la semaine). En mode névralgie, les zones thoracique et épaules sont en pause.

## Séance express, « Comme hier », bilan guidé
- Programme `mini` : séance express d'environ 10 min (genou et dos), compte dans l'objectif de la semaine.
- « Comme hier » : préremplit le point du jour avec la dernière saisie (7 jours max), hors nuit et lendemain. Rien n'est enregistré avant « Enregistrer ».
- Bilan guidé : écrit dans `poids[]`, `tour_taille[]` et `tests[]`, étape par étape. Tests de force retirés si le genou est irritable ce jour-là.
