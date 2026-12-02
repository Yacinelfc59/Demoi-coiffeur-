# Salon Karim — site de démonstration Rapidbot

Site vitrine d'un salon de coiffure fictif à Dunkerque : tarifs, réservation en ligne simulée, galerie, avis, carte et chatbot.
HTML, CSS et JavaScript simples : aucun outil à installer.

- `index.html` : les textes de la page
- `styles.css` : les couleurs et polices (tout en haut du fichier)
- `script.js` : nom, téléphone, adresse, horaires et tarifs (bloc `CONFIG` tout en haut)

## Adapter à un vrai client

1. **Nom, téléphone, adresse, horaires, tarifs** : `script.js`, bloc `CONFIG`. Le site, la réservation et le chatbot se mettent à jour tout seuls.
2. **Couleurs** : `styles.css`, lignes `--noir`, `--blanc`, `--or`…
3. **Photos** : `index.html`, remplacer les adresses `https://images.unsplash.com/...`.
4. **Carte** : `index.html`, remplacer `Dunkerque%2C%20France` dans l'adresse de la carte par l'adresse du salon.
5. Retirer le bandeau « Démo Rapidbot » et la mention « Exemples d'avis » pour un vrai client.

## Mise en ligne

GitHub Pages, branche `main`, dossier `/ (root)`.
