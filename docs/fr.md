# Duolingo

Suivez votre série Duolingo, l'objectif du jour et l'XP dans Gladys.

## Installation

Dans Gladys, ouvrez **Intégrations**, puis la boutique des intégrations externes, cherchez **Duolingo** et cliquez sur **Installer**.

## Configuration

Ouvrez l'onglet **Configuration** et saisissez votre **nom d'utilisateur Duolingo**. Seul le profil public est lu (ni mot de passe, ni jeton) : le profil doit être public. Réglez au besoin le **fuseau horaire** (il fixe le début de la journée pour l'objectif du jour) et l'**intervalle de rafraîchissement** (5 minutes minimum). Le bouton **Tester la connexion** vérifie le tout. L'intégration est cloud uniquement : Duolingo n'a pas d'API locale.

## Appareils

L'intégration crée un appareil, _Duolingo (nom d'utilisateur)_, avec trois capteurs : **Série** (jours), **Objectif du jour atteint** (1 dès que la série a été prolongée aujourd'hui) et **XP total**.

## Scènes et tableaux de bord

**Déclencheurs** : _Objectif du jour atteint_ (variables `streak`, `total_xp`) et _Série perdue_ (variable `previous_streak`). **Action** : _Actualiser Duolingo_ lit le profil tout de suite et renvoie `streak`, `goal_reached` et `total_xp`. **Widget** : _Progression Duolingo_ affiche la série, l'XP, l'objectif du jour, le cours et un bouton d'actualisation.

## Aide

Une question ou un problème ? Demandez sur le [forum de la communauté Gladys](https://community.gladysassistant.com) ou ouvrez une issue sur le [dépôt GitHub](https://github.com/gboulvin/gladys-duolingo/issues).
