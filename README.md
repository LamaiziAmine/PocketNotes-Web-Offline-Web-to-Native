# 📱 PocketNotes — Démo *Offline-First* & *Web-to-Native*

> **Projet pratique** pour la présentation du module **Développement Mobile** — Thème : *Applications Web Offline & Web to Native*.

---

## 🎯 Objectif du projet

Démontrer concrètement comment une **application Web standard** peut :
1. **Fonctionner sans connexion Internet (*Offline-First*)** grâce aux technologies PWA (*Service Worker*, *Cache API*, *IndexedDB* et *Web App Manifest*).
2. **Être convertie en application mobile native Android (*Web to Native*)** grâce à **Capacitor**, afin d'être installée et lancée comme une vraie application Android (`.apk`).

---

## 💡 Concept de l'application : **PocketNotes**

Une application mobile simple, épurée et réactive de **prise de notes / gestion de tâches rapides**, conçue spécialement pour être claire lors d'une démonstration en direct de **4 à 5 minutes**.

### Fonctionnalités principales
- **Création, validation et suppression de notes** (interface mobile-first).
- **Indicateur d'état réseau en temps réel** : badge visuel `🟢 En ligne` / `🔴 Hors ligne`.
- **Persistance locale (*IndexedDB*)** : toutes les notes sont sauvegardées localement sur l'appareil, même après fermeture ou rechargement de l'application sans Internet.
- **Simulation de synchronisation (*Sync Queue*)** :
  - Hors ligne : les nouvelles notes affichent le statut `⏳ En attente de sync`.
  - Retour en ligne : synchronisation automatique (ou via bouton) vers le statut `✅ Synchronisé`.
- **Installation PWA** : installable directement depuis Chrome sur Android (*Ajouter à l'écran d'accueil*).
- **Build Native Android (Capacitor)** : empaquetage du même code web dans un projet Android natif avec accès aux API natives (ex. détection réseau, retour haptique / toast natif avec fallback Web).

---

## 🛠️ Stack technique

| Couche | Technologie | Rôle |
| :--- | :--- | :--- |
| **Frontend** | HTML5 / CSS3 / JavaScript (Vanilla) | Interface légère, rapide et facile à expliquer |
| **Offline (Ressources)** | Service Worker (`sw.js`) + Cache API | Mise en cache de l'App Shell (chargement sans réseau) |
| **Offline (Données)** | IndexedDB | Stockage local structuré des notes et de la file de sync |
| **Installabilité Web** | `manifest.json` + icônes | Transformation en Progressive Web App (PWA) |
| **Web to Native** | **Capacitor** (`@capacitor/android`) | Génération de l'application Android native (`.apk`) |

---

## 📂 Structure prévue du projet

```text
Applications Web Offline & Web to Native/
├── README.md                 # Documentation du projet (ce fichier)
├── package.json              # Dépendances et scripts (serveur local + Capacitor)
├── www/                      # Code source Web (servi en PWA et embarqué par Capacitor)
│   ├── index.html            # Page principale (App Shell)
│   ├── styles.css            # Design mobile-first (mode clair/sombre, badges)
│   ├── app.js                # Logique métier, gestion réseau & file de sync
│   ├── db.js                 # Wrapper simple autour d'IndexedDB
│   ├── sw.js                 # Service Worker (cache offline)
│   ├── manifest.json         # Manifeste PWA (nom, icônes, thème, display)
│   └── icons/                # Icônes de l'application (192x192, 512x512)
└── android/                  # Projet Android natif généré par Capacitor (étape Web-to-Native)
```

---

## 🎬 Scénario de démonstration (aligné sur la soutenance)

1. **Présentation rapide de l'app (30s)** : ouverture de *PocketNotes* en ligne, ajout d'une note → statut `✅ Synchronisé`.
2. **Démonstration Offline (1 min)** :
   - Coupure du réseau (Mode Avion ou DevTools → *Offline*).
   - Rechargement de l'application : elle s'ouvre instantanément grâce au **Service Worker**.
   - Ajout d'une nouvelle note hors ligne → sauvegardée dans **IndexedDB** avec le badge `⏳ En attente de sync`.
   - Rétablissement de la connexion → passage automatique à `✅ Synchronisé`.
3. **Installation & lancement sur Android (1 min)** :
   - Option PWA : installation depuis le navigateur mobile.
   - Option Web-to-Native : lancement de l'application Android compilée via **Capacitor** sur émulateur ou téléphone réel.
4. **Transition vers la comparaison (PWA / Hybride / Native)** et conclusion.

---

## 🚀 Lancement (prévu)

### 1. En local (Mode Web / PWA)
```bash
npx serve www
```
*(Un serveur HTTP local est requis pour activer le Service Worker.)*

### 2. Sur Android (Mode Web to Native avec Capacitor)
```bash
npm install
npx cap add android
npx cap sync android
npx cap open android
```
Puis cliquer sur **Run ▶** dans Android Studio pour lancer sur émulateur ou appareil physique.
