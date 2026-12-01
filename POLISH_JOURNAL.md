# Journal de finition du CRM

## 30 novembre 2026 · Tableau de bord et parcours associés

**Point de départ.** Les trois captures fournies montrent une liste de rues avec données DVF, une rue sélectionnée sur la carte et la fiche d’un bien. La revue ergonomique initiale a obtenu 24/40. Le parcours commune → rue est compréhensible. La difficulté principale était de distinguer le prix observé dans une rue de la référence communale. Le score décrit la version initiale.

| Surface | Modification | Vérification |
| --- | --- | --- |
| Prospection | Rue en première colonne, valeurs numériques alignées, source et taille d’échantillon sur des lignes distinctes. Sur téléphone, le nom de rue ouvre la fiche de rue et libère la place du bouton redondant. | Recherche de ville et affichage des rues avec données synthétiques. Contrôle du débordement à 390, 820 et 1440 px sur la version de production. |
| Modes, filtres et vues | Mode actif annoncé, boutons Tableau et Carte nommés, champs géographiques associés à leur libellé. Première recherche guidée. | Saisie par le libellé Ville, sélection de suggestion et passage à Carte avec Espace. |
| Carte | Hauteurs cohérentes entre carte et panneau, panneau accessible sous la carte en vue étroite. | Mise en page revue dans le code. Le fond cartographique distant reste à vérifier en session connectée. |
| Favoris et rappels | Vues nommées, chargement et erreur distincts des listes vides, nouvelle tentative disponible. Calendrier accessible même sans rendez-vous. | Routes ouvertes à 390, 820 et 1440 px avec réponses synthétiques. Aucun débordement horizontal de page. |
| Navigation et connexion | Liens de navigation mobile, actions clavier pour le profil et le menu, titres et champs de connexion, prise en compte de la réduction des animations de navigation. Interface Element Plus et langue du document en français. | Formulaire de connexion affiché. Navigation et états vérifiés dans le code. |
| Page introuvable | Navigation de retour et prise en compte des préférences de mouvement. | Versions bureau et téléphone capturées pendant la revue. |

### Inventaire des fenêtres

Inventaire des déclarations Vue et des appels impératifs. Plusieurs écrans ouvrent le même formulaire. Les confirmations de modification de données ont été examinées dans le code.

| Fenêtre | Vérification et suivi |
| --- | --- |
| Fiche bien · PropertyDialog | En-tête resserré autour de l’adresse, suppression des identifiants de diagnostic, libellés du bouton de fermeture et du favori, onglets plus lisibles. Fiche synthétique ouverte à 390 et 820 px. |
| Création et édition d’unité · UnitDialog | Test clavier de création depuis la fiche et d’annulation dans la fenêtre imbriquée. La fiche parente reste visible. Protection pendant l’enregistrement. |
| Création de bien · CreateCustomPropertyDialog | À 390 et 820 px, l’action de création reste dans la fenêtre affichée. Le corps du formulaire défile indépendamment du pied de page. |
| Création et édition de rappel · ReminderFormDialog | Formulaire commun aux rappels, aux favoris et à la fiche bien. Ouverture et fermeture par Échap vérifiées aux trois largeurs. Fermeture bloquée pendant la sauvegarde. |
| Rattachement de vente · DvfHistoryTab | Formulaire et confirmations de rattachement, remplacement et retrait examinés dans le code. À rejouer avec un immeuble, une unité et une vente éligible. |
| Ancien formulaire de rappel · PropertyReminderForm | Aucun montage actif trouvé. Largeur mobile revue, style commun de dialogue appliqué. |
| Confirmation de suppression · DataTable | Composant exporté, aucun appel actif trouvé. Avant sa réutilisation, tester une suppression après tri, car le composant transmet l’index affiché. |
| Tiroir de filtres · DrawerFormFilter et fenêtre générique · Dialog | Aucun appel actif trouvé. Avant réactivation, vérifier les libellés, la fermeture visible sur téléphone, le confinement et la restitution du focus. |
| Confirmation contextuelle · ConfirmationDialog | Aucun appel actif trouvé. Avant réutilisation, fournir un bouton de déclenchement accessible au clavier. |
| Boîtes de message · ElMessageBox | Appels relevés dans Reminders, DvfHistoryTab, TabsBar et les utilitaires de notification. Style partagé borné à la hauteur de la fenêtre. Les actions de confirmation, d’annulation et la saisie sont à tester dans chaque parcours réactivé. |

### Contrôles à reprendre avec des données représentatives

- Vérifier la carte chargée, sa sélection sur téléphone et le retour à la rue avec le fournisseur cartographique configuré.
- Tester les droits agence, le rattachement DVF et les échecs de sauvegarde avec des enregistrements de test modifiables.
- Contrôler les annonces avec VoiceOver et la navigation dans les onglets sur Safari iOS. Les contrôles clavier dans Chromium couvrent une partie de ce parcours.

### Vérification complémentaire · Favoris et rappels avec données

- **Favoris.** Les états chargement, erreur et liste vide sont exclusifs. La ville affichée, recherchée et triée provient du bien, y compris lorsque seule la commune est fournie. Une surface absente est signalée dans les fiches et le tableau. Les boutons internes d’une fiche disposent de leur propre action clavier.
- **Rappels.** Les commandes de statut et de partage du tableau nomment le rappel concerné. Le calendrier annonce la vue choisie, ses flèches ont un libellé et le titre de chaque événement est rendu comme texte.
- **Parcours testés dans Chromium, sur le build de production.** À 390, 820 et 1440 px, affichage d’un favori en tableau puis en fiche, recherche de sa commune, affichage d’un rappel en tableau puis en fiche et ouverture de son éditeur depuis le calendrier. Toutes les réponses métier étaient simulées.
