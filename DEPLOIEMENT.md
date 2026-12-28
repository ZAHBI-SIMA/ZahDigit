# Déploiement sur Hostinger

## Variables d'environnement

À saisir dans le panneau Hostinger (section *Variables d'environnement* de
l'application Node.js). Aucune ne doit être placée dans un fichier du dépôt :
`.env.local` reste sur ta machine et n'est jamais envoyé.

| Variable | Valeur | Secret |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | `https://zahdigit.pro` | non |
| `ADMIN_EMAIL` | `admin@zahdigit.com` | non |
| `ADMIN_PASSWORD_HASH` | à copier depuis `.env.local` | **oui** |
| `ADMIN_SESSION_SECRET` | à générer, voir plus bas | **oui** |
| `SUPABASE_URL` | `https://miwouxwcyewqrsihoyqx.supabase.co` | non |
| `SUPABASE_SERVICE_ROLE_KEY` | console Supabase → Project Settings → API | **oui** |
| `CONTACT_FROM_EMAIL` | `contact@zahdigit.pro` | non |
| `CONTACT_NOTIFICATION_EMAIL` | `info@zahdigit.pro` | non |
| `RESEND_API_KEY` | facultative, pour les emails de confirmation | **oui** |

`DATABASE_URL` n'est pas nécessaire : l'application passe par l'API REST de
Supabase, en HTTPS. Voir le piège IPv6 plus bas.

## Six pièges à connaître

### 1. Le caractère `$` tronque silencieusement une valeur

Next.js fait passer les variables d'environnement par `dotenv-expand`, qui
interprète `$nom` comme une référence à une autre variable. Une valeur
contenant `$` est amputée **sans le moindre avertissement**.

C'est pour cette raison que `ADMIN_PASSWORD_HASH` utilise `:` comme
séparateur et non `$`. Si une clé que tu colles contient un `$`, entoure la
valeur de guillemets simples.

### 2. `NEXT_PUBLIC_SITE_URL` doit porter le vrai domaine

En développement, cette variable vaut `http://localhost:3000`. Si elle reste
ainsi en production, le `sitemap.xml`, les balises canoniques et les aperçus
partagés sur les réseaux sociaux pointeront tous vers `localhost`.

### 3. Les variables `NEXT_PUBLIC_` sont figées à la construction

Next.js ne lit pas `NEXT_PUBLIC_SITE_URL` au démarrage du serveur : il en
inscrit la valeur **dans le code compilé**, pendant `npm run build`.

Conséquence : la définir après la construction n'a aucun effet, et elle
gardera la valeur présente au moment du build. Si tu la corriges, il faut
reconstruire, pas seulement redémarrer. Les autres variables du tableau,
elles, sont bien lues à l'exécution.

### 4. `ADMIN_SESSION_SECRET` doit faire au moins 32 caractères

En dessous, le serveur lève une exception au lieu de se rabattre sur une
valeur par défaut : un secret faible signerait des cookies falsifiables.

Utilise un secret **différent** de celui de ta machine, pour qu'une fuite de
l'un ne compromette pas l'autre. Pour en générer un :

```
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

### 5. Envoyer depuis `@zahdigit.pro` demande de prouver le domaine

`CONTACT_FROM_EMAIL` vaut `contact@zahdigit.pro`. Un prestataire d'envoi
comme Resend refuse d'expédier au nom d'un domaine qu'on ne lui a pas
prouvé : il faut d'abord ajouter le domaine dans son tableau de bord, puis
publier les enregistrements DNS qu'il indique (SPF, DKIM).

Sans cette étape, les emails partent en erreur ou atterrissent en
indésirables. `contact@zahdigit.pro` doit par ailleurs exister réellement
pour recevoir les réponses de tes prospects.

Note : `ADMIN_EMAIL` reste volontairement `admin@zahdigit.com`. C'est
l'identifiant de connexion au back-office, lié au haché du mot de passe —
le modifier fermerait l'accès.

### 6. L'hôte direct de Supabase ne résout qu'en IPv6

`db.<ref>.supabase.co` n'a plus d'adresse IPv4. Si tu repasses un jour par
une connexion PostgreSQL directe, utilise la chaîne du **pooler**
(`aws-<n>-<région>.pooler.supabase.com`), seule à fournir une IPv4. Le piège
est qu'en développement, chez toi, l'IPv6 fonctionne : la panne n'apparaît
qu'une fois en ligne.

## Préparation de la base

Une seule fois, avant le premier déploiement : ouvrir la console Supabase →
**SQL Editor** → **New query**, coller le contenu de
[`scripts/supabase-schema.sql`](scripts/supabase-schema.sql) et exécuter.

Ce script active Row Level Security sans aucune policy sur `leads` et
`app_settings`. Sans cela, la clé publique permettrait de lire les
coordonnées de tous les prospects via l'API REST.

## Construction

```
npm ci
npm run build
npm start
```

Le script `build` force le compilateur webpack. Purger le cache CDN
d'Hostinger après chaque déploiement, sous peine de servir des pages
prérendues obsolètes.

## Vérifications après mise en ligne

- `https://zahdigit.pro/admin` redirige vers l'écran de connexion
- La connexion aboutit au tableau de bord
- Une demande envoyée depuis `/contact` apparaît dans l'admin
- `https://zahdigit.pro/sitemap.xml` ne contient aucun `localhost`
