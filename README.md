# Cérénité Blablabla — BNN24 / Feuch Lab

Prototype minimal d'une interface vocale poético-allégorique mobile.

## Fonctionnalités
- Orbe central animé, avatar-bouton en bas de l'écran.
- Microphone activé **sur demande** (SpeechRecognition si disponible).
- Réponses locales préécrites par défaut ; le mode Mistral et l'essai Voxtral nécessitent une connexion privée explicite à Publisher. Aucun appel n'est effectué en mode local.
- Synthèse vocale native (SpeechSynthesis), bouton muet, texte intégral lorsque la voix est indisponible ou coupée. Le bouton Arrêter annule aussi les demandes vocales et textuelles en attente.
- Saisie texte de secours, arrêt immédiat.
- Aucun compte ni clé API dans l'interface. Le code d'accès privé éventuel et l'historique de session du mode distant restent en mémoire de l'interface ; les messages du mode distant sont transmis à Publisher à la demande.

## Démarrage
Ouvrir `index.html` dans un navigateur récent. Pour le microphone, utiliser de préférence un site HTTPS (par exemple GitHub Pages) et autoriser l'accès au micro. La reconnaissance vocale du navigateur peut être indisponible ou utiliser un service externe selon le navigateur.

## Vérification locale

`node --test tests/cerenite.test.cjs` valide les réponses locales et les annulations de voix et de chat avec des doubles de test, sans réseau ni requête payante. Le test ne remplace pas un essai du micro et des voix sur le téléphone.

## Déploiement
Dans GitHub : **Settings → Pages → Build and deployment → Deploy from a branch → main / (root)**. L'adresse attendue après activation est https://benoitlub.github.io/cerenite-blablabla/ .

## Limites
Le mode local est une démo scénarisée, **pas une IA conversationnelle** ; le mode distant reste facultatif et son fonctionnement dépend de Publisher. Pas de diagnostic, hypnothérapie, EMDR ou promesse de soin. L'intégration éventuelle d'un modèle sera étudiée séparément, via un backend protégeant les secrets.

## Prochaine étape
Remplacer l'avatar typographique par le portrait officiel de Cérénité, avec un fichier image autorisé dans `assets/`.