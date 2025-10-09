# 🛒 Marketplace Multi-Vendeurs avec Paiement Crypto – Cahier des Charges Complet

## 🎯 Objectif du projet
Le projet consiste à développer une **plateforme e-commerce multi-vendeurs**, permettant à plusieurs vendeurs de publier et vendre leurs produits sur un même site.  
Les clients pourront acheter via un portefeuille crypto (API Bitcoin Testnet fournie par un tiers).  

**Principes fondamentaux :**
- Sécurité et confiance : vérification KYC obligatoire pour les vendeurs, logs et suivi des appareils pour limiter les fraudes.  
- Modularité : chaque fonctionalité est exposée via une API REST (ou GraphQL) pour faciliter l’intégration mobile ou web.  
- Extensibilité : possibilité d’ajouter des fonctionnalités avancées (livraison, fidélité, multi-devise, recommandations).

---

## 🧩 Modules Principaux et Justifications

### 1. Gestion des utilisateurs
- **Pourquoi ?** Pour centraliser la gestion des comptes et définir les rôles (client, vendeur, admin).  
- **Structure :**
  - Modèle unique `User` (hérité de `AbstractUser` de Django).
  - Champs supplémentaires :
    - `is_vendor` : l’utilisateur peut publier des produits.
    - `is_verified_vendor` : indique si la vérification KYC est validée.
- **Rôles :**
  - **Client** : ne peut acheter que.
  - **Vendeur** : publie des produits après vérification.
  - **Admin** : supervise, valide KYC, modère produits et utilisateurs.
- **Endpoints API** :
  - `POST /api/register/` → inscription
  - `POST /api/login/` → connexion
  - `GET /api/users/{id}/` → informations utilisateur
  - `PATCH /api/users/{id}/` → mise à jour profil

  **Password reset**
  - `POST /api/password-reset-request/` → demande reset password
  - `POST /api/password-reset/confirm/` → confirmer reset password
  - `POST /api/password-reset-by-code/` → terminer reset password
- **Justification API** : Permet une gestion centralisée et sécurisée via REST, facilement accessible depuis web ou mobile.

---

### 2. Profil Vendeur
- **Pourquoi ?** Les vendeurs doivent être identifiés et vérifiés pour garantir la fiabilité de la marketplace.  
- **Champs obligatoires :**
  - Nom et description de la boutique.
  - Adresse officielle publique de la boutique.
  - Localisation GPS facultative mais utile pour recommandations et sécurité.
  - Coordonnées : téléphone, email.
  - Portefeuille crypto pour paiements.
- **Vérification KYC :**
  - Carte d’identité + selfie.
  - Justificatif d’adresse.
  - Validation manuelle ou via API KYC externe.
- **Endpoints API** :
  - `GET /api/vendor-profile/{id}/` → afficher profil
  - `POST /api/vendor-profile/` → créer ou modifier profil
  - `PATCH /api/vendor-profile/{id}/verify/` → validation KYC par admin
- **Justification** : Assurer la **traçabilité et la légitimité** des vendeurs, réduire la fraude.

---

### 3. Gestion des produits
- **Pourquoi ?** Pour permettre aux vendeurs de proposer leurs produits aux clients.  
- **Champs :**
  - Titre, description, prix, stock, photos.
- **Relation** : chaque produit est lié à un `VendorProfile`.  
- **Endpoints API** :
  - `GET /api/products/` → lister produits
  - `POST /api/products/` → publier produit
  - `PATCH /api/products/{id}/` → mise à jour
  - `DELETE /api/products/{id}/` → suppression
- **Justification** : Modularité et contrôle. Chaque action peut être validée ou vérifiée côté serveur.

---

### 4. Publication et Localisation / Sécurité
- **Problème à résoudre** : Comment s’assurer que le vendeur publie depuis un lieu réel et sûr ?  
- **Solution mise en place :**
  - Capture GPS via navigateur ou mobile (avec consentement).
  - IP + géolocalisation approximative.
  - Métadonnées EXIF des photos.
- **Stockage** : dans `PublicationLocationLog` (non visible publiquement).  
- **Validation automatique :**
  - Distance GPS >50 km par rapport à la boutique → flag admin.
  - Pays IP ≠ pays boutique → flag admin.
  - GPS imprécis → demande preuve complémentaire.
- **Endpoint API** :
  - `POST /api/publication-location/` → enregistrer la publication et logs
- **Justification** : Réduire le risque de fraude et maintenir la confiance dans la marketplace.

 Ce module est **désactivé dans la version 1.0** pour simplifier la mise en œuvre initiale.
- Il sera **activé dans une version ultérieure (v2)** lorsque les mécanismes de vérification et de sécurité seront déployés.

---

### 5. Commandes et Paiements
- **Pourquoi ?** Pour gérer l’achat sécurisé des produits.  
- **Structure :**
  - Table `Order` : client, produits, montant total, statut.
  - Table `Payment` : lié à `Order`, adresse BTC unique, tx_hash, statut.
- **Endpoints API** :
  - `POST /api/orders/` → créer commande
  - `GET /api/orders/{id}/` → statut commande
  - `POST /api/payment/` → créer paiement crypto
  - Callback webhook pour confirmer paiement
- **Justification** : Permet un workflow complet pour achats et paiements, sécurisés via la blockchain testnet.

---

### 6. Gestion des appareils (DeviceRecord)
- **Pourquoi ?** Pour limiter les fraudes, multi-comptes et assurer la sécurité des publications et paiements.  
- **Fonctionnalités :**
  - `device_uuid` généré côté client et stocké localement.
  - `fingerprint_hash` calculé via attributs navigateur ou mobile.
  - IP et logs serveur.
  - Attestation device (Play Integrity / App Attest si mobile).
- **Endpoints API** :
  - `POST /api/device/register/` → enregistrer device/fingerprint
  - `GET /api/device/{id}/` → consulter device
- **Justification** : Permet un suivi robuste des appareils utilisés pour publication ou paiement.


 Ce module est **désactivé dans la version 1.0** pour simplifier la mise en œuvre initiale.
- Il sera **activé dans une version ultérieure (v2)** lorsque les mécanismes de vérification et de sécurité seront déployés.

---

### 7. Administration
- **Pourquoi ?** Supervision complète des utilisateurs, vendeurs, produits et appareils.  
- **Fonctions :**
  - Gestion utilisateurs et vendeurs
  - Validation KYC
  - Modération produits
  - Suivi devices et logs
- **Endpoints API** :
  - `GET /api/admin/vendors/` → lister vendeurs
  - `PATCH /api/admin/vendors/{id}/verify/` → validation KYC
  - `GET /api/admin/products/` → modération produits
  - `GET /api/admin/devices/` → suivi appareils
- **Justification** : Centraliser le contrôle et faciliter l’audit de la plateforme.

---

## 📂 Schéma des Tables Principales

User
├── is_vendor : BooleanField
├── is_verified_vendor : BooleanField
├── vendor_profile : OneToOne → VendorProfile
└── cart : OneToOne → Cart

Cart
├── user : OneToOne → User
├── created_at : DateTimeField
└── items : OneToMany → CartItem

CartItem
├── cart : ForeignKey → Cart
├── product : ForeignKey → Product
└── quantity : PositiveIntegerField

VendorProfile
├── shop_name : CharField
├── shop_address : CharField (publique)
├── shop_lat : FloatField (optionnel)
├── shop_lng : FloatField (optionnel)
└── products : OneToMany → Product

Product
├── title : CharField
├── description : TextField
├── price : DecimalField
├── vendor : ForeignKey → VendorProfile
└── publication_log : OneToOne → PublicationLocationLog

PublicationLocationLog
├── lat : FloatField
├── lng : FloatField
├── ip_address : GenericIPAddressField
├── ip_geolocation : CharField
├── device_fingerprint : CharField
└── product : OneToOne → Product

Order
├── user : ForeignKey → User
├── products : ManyToMany → Product (through OrderItem)
├── total_price : DecimalField
├── status : CharField (ex: pending, paid, shipped)
├── created_at : DateTimeField
└── payment : OneToOne → Payment

OrderItem
├── order : ForeignKey → Order
├── product : ForeignKey → Product
├── quantity : PositiveIntegerField
└── price : DecimalField

Payment
├── order : OneToOne → Order
├── btc_address : CharField
├── tx_hash : CharField
├── status : CharField
├── confirmations : IntegerField
└── created_at : DateTimeField

DeviceRecord
├── user : ForeignKey → User
├── device_uuid : CharField
├── fingerprint_hash : CharField
├── attestation_valid : BooleanField
└── ip_logs : JSONField or ManyToMany → IPLog (si modélisé séparément)

---

## 🔒 Sécurité & Anti-Fraude
- Vérification KYC obligatoire pour tous les vendeurs.
- Logs de publication : GPS/IP/EXIF.
- DeviceRecord + fingerprint pour détecter multi-comptes et appareils suspects.
- Règles automatiques :
  - Nouveaux devices/IPs → review
  - Publications incohérentes → flag admin
- Chiffrement des données sensibles (documents, logs, IP)
- Consentement explicite pour géolocalisation et device_id

---

## 🚀 Fonctionnalités Futures
- Recommandations géographiques (vendeurs proches du client)
- Livraison locale intégrée
- Multi-devise (fiat + crypto)
- Programme de fidélité (points, cashback)
- Notation et avis sur vendeurs et produits
- Support multi-régions (langues et devises)

---

## ✅ Résumé
Cette plateforme permettra :
- Gestion multi-vendeurs avec KYC et vérification forte
- Publication et suivi des produits avec sécurité anti-fraude
- Paiements via API Bitcoin Testnet
- Contrôle automatique et manuel des comportements suspects
- Extension future vers recommandations, livraison locale, multi-devise et fidélité
- API complète pour toutes les actions (CRUD, publication, paiement, device, admin)

---

## 🔗 APIs Disponibles

### Authentification JWT
L'API utilise l'authentification JWT (JSON Web Token) pour sécuriser les requêtes.

- POST /api/token/ : Obtenir un token d'accès (connexion avec username/password)
- POST /api/token/refresh/ : Rafraîchir le token d'accès

Utilisez l'en-tête Authorization: Bearer <access_token> pour les requêtes authentifiées.

### Utilisateurs
- POST /api/register/ : Inscription utilisateur
- POST /api/login/ : Connexion utilisateur
- GET /api/users/{id}/ : Détails utilisateur
- PATCH /api/users/{id}/ : Mise à jour utilisateur
- GET /api/activate/{uidb64}/{token}/ : Activation compte
- GET /api/activate-by-code/{code}/ : Activation compte par code

### Profils Vendeurs
- GET /api/vendor-profile/{id}/ : Détails profil vendeur
- POST /api/vendor-profile/ : Création profil vendeur
- PATCH /api/vendor-profile/{id}/ : Mise à jour profil vendeur
- PATCH /api/vendor-profile/{id}/verify/ : Vérification KYC par admin

### Produits
- GET /api/products/ : Liste produits
- POST /api/products/ : Création produit (vendeur)
- GET /api/products/{id}/ : Détails produit
- PATCH /api/products/{id}/ : Mise à jour produit
- DELETE /api/products/{id}/ : Suppression produit
- POST /api/products/{id}/approve/ : Approbation produit (admin)
- POST /api/products/{id}/flag/ : Marquage produit suspect (admin)

### Catégories
- GET /api/categories/ : Liste catégories
- POST /api/categories/ : Création catégorie
- GET /api/categories/{id}/ : Détails catégorie
- PATCH /api/categories/{id}/ : Mise à jour catégorie
- DELETE /api/categories/{id}/ : Suppression catégorie

### Publications
- POST /api/publication-location/ : Enregistrement publication avec logs GPS/IP

### Panier
- GET /api/cart/ : Afficher panier utilisateur
- POST /api/cart/add_item/ : Ajouter produit au panier
- PATCH /api/cart/{item_id}/update_item/ : Mettre à jour quantité dans panier
- DELETE /api/cart/{item_id}/remove_item/ : Supprimer produit du panier

### Commandes
- GET /api/orders/ : Liste commandes utilisateur
- POST /api/orders/create_from_cart/ : Créer commande depuis panier
- GET /api/orders/{id}/ : Détails commande

### Paiements
- GET /api/payments/ : Liste paiements utilisateur
- POST /api/payments/ : Créer paiement crypto pour commande
- Webhook : Confirmation paiement via callback

### Appareils
- POST /api/device/register/ : Enregistrement device/fingerprint
- GET /api/device/{id}/ : Consultation device

### Administration
- GET /api/admin/vendors/ : Liste vendeurs pour modération
- PATCH /api/admin/vendors/{id}/verify/ : Validation KYC
- GET /api/admin/products/ : Modération produits
- GET /api/admin/devices/ : Suivi appareils et logs

### Documentation
- GET /api/schema/ : Schéma OpenAPI pour documentation interactive

---

## 💡 Notes Techniques
- Consentement et confidentialité : informer l’utilisateur et prévoir suppression device/empreinte.
- Stockage sécurisé : logs, documents et fingerprints chiffrés.
- Extensible : chaque module peut être intégré côté web ou mobile via API REST.
- Anti-fraude combiné : GPS, IP, fingerprint, attestation et KYC pour un niveau de confiance élevé.
