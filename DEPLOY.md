# Mettre Quezada's en ligne (GitHub + Cloudflare Pages + D1)

Objectif : un site accessible partout, avec facturation protegee par mot de passe
et donnees partagees. **Tout est gratuit.** Compte ~20 minutes la premiere fois.

Tu auras besoin de : un compte **GitHub** et ton compte **Cloudflare** (le meme que
pour hostbysophie.com).

---

## Etape 1 - Mettre le code sur GitHub

1. Va sur https://github.com  ->  bouton vert **New** (nouveau depot).
2. Nom du depot : `quezadas-billing`  ->  laisse **Public** ou **Private** (au choix)
   ->  **Create repository**.
3. Sur la page du depot, clique **uploading an existing file** (lien bleu).
4. Ouvre le dossier `quezadas-cloud` sur ton PC, **selectionne tout** (les dossiers
   `public`, `functions` et les fichiers `schema.sql`, `wrangler.toml`, `.gitignore`)
   et **glisse-les** dans la page GitHub.
5. En bas, clique **Commit changes**.

> Astuce : garde la structure. GitHub doit montrer `public/`, `functions/`,
> `schema.sql`, `wrangler.toml`.

---

## Etape 2 - Creer la base de donnees D1

1. Va sur https://dash.cloudflare.com  ->  menu de gauche **Storage & Databases**
   ->  **D1 SQL Database**  ->  **Create**.
2. Nom : `quezadas`  ->  **Create**.
3. Ouvre la base `quezadas`  ->  onglet **Console**.
4. Ouvre le fichier `schema.sql` (dans le dossier), **copie tout** son contenu,
   **colle-le** dans la Console, puis **Execute**.
   (Ca cree la table et les donnees de depart.)

---

## Etape 3 - Creer le projet Cloudflare Pages (relie a GitHub)

1. Dans Cloudflare : menu **Workers & Pages**  ->  **Create**  ->  onglet **Pages**
   ->  **Connect to Git**.
2. Autorise GitHub si demande, puis choisis le depot **quezadas-billing**.
3. Reglages de build :
   - **Framework preset** : `None`
   - **Build command** : (laisse vide)
   - **Build output directory** : `public`
4. Clique **Save and Deploy**. Attends la fin (1-2 min).

---

## Etape 4 - Brancher la base + le mot de passe

Dans ton projet Pages  ->  **Settings**.

**A. Base de donnees (Functions -> D1 database bindings)**
- **Add binding**
- Variable name : `DB`  (exactement DB, en majuscules)
- D1 database : `quezadas`
- **Save**

**B. Variables et secrets (Settings -> Environment variables / Variables and Secrets)**
Ajoute deux variables (type **Secret** de preference) pour **Production** :
- `APP_PASSWORD`  =  le mot de passe de connexion que tu choisis (ex. `Quezada2026!`)
- `AUTH_SECRET`   =  une longue suite de caracteres au hasard (ex. tape 30-40 lettres
  et chiffres au clavier, peu importe lesquels)
- **Save**

**C. Re-deployer** pour prendre en compte les reglages :
- Onglet **Deployments**  ->  sur le dernier deploiement, menu `...`  ->  **Retry deployment**
  (ou pousse une petite modif sur GitHub).

---

## Etape 5 - Tester

1. Ouvre l'adresse de ton site : `https://quezadas-billing.pages.dev`
   (ou l'adresse exacte affichee dans Pages).
2. La page vitrine s'affiche. Clique **Login**  ->  entre ton `APP_PASSWORD`.
3. Tu arrives sur la facturation. Cree une facture : elle est **enregistree en ligne**
   et visible depuis n'importe quel autre poste connecte avec le mot de passe.

---

## Adresse personnalisee (optionnel, gratuit)

Pour utiliser un sous-domaine de ton site, ex. `billing.hostbysophie.com` :
Pages  ->  **Custom domains**  ->  **Set up a custom domain**  ->  tape le sous-domaine.
(Comme hostbysophie.com est deja sur Cloudflare, c'est automatique et gratuit.)

---

## Pour modifier le site plus tard

Change les fichiers, pousse-les sur GitHub (ou re-upload) : Cloudflare **redeploie
tout seul**. Comme pour hostbysophie.com.

## Changer le mot de passe

Settings -> Variables -> modifie `APP_PASSWORD` -> Save -> Retry deployment.
