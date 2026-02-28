# Lost Place Recordings – E-Commerce Backend

Dieses Projekt enthält das **Backend** und das **Admin-Dashboard** für den Lost-Place-Recordings-Merch-Shop.

- **Backend:** REST-API unter **`/api`** (Produkte, Warenkorb, Checkout, Auth, Bestellungen).
- **Admin-Dashboard:** Web-Oberfläche unter **`/`** und **`/dashboard`** (Produkte anlegen/bearbeiten, Bestellungen einsehen, Status „versandt“ setzen). Gehört zu diesem Repo, wird von derselben App ausgeliefert.

Das **Shop-Frontend** (Kunden-Website, z. B. Next.js) wird in einem **eigenen Projekt** gebaut und spricht ausschließlich mit dieser API. Alle API-Zugriffe laufen über die Basis-URL **`/api`** (z. B. `https://eure-domain.at/api/products`).

---

## Setup

### 1. Abhängigkeiten

```bash
npm install
```

### 2. Umgebungsvariablen

`.env` im Projektroot anlegen (Beispiel):

```env
# Server
PORT=3000
HOST=localhost
NODE_ENV=development

# Datenbank (PostgreSQL)
DB_HOST=localhost
DB_PORT=5432
DB_NAME=your_db_name
DB_USER=your_db_user
DB_PASSWORD=your_db_password

# Admin (Dashboard-Login)
ADMIN_SECRET=your_secure_random_string

# JWT (Shop-Kunden Login)
JWT_SECRET=your_jwt_secret_min_32_chars

# Stripe
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...

# Resend (E-Mails)
RESEND_API_KEY=re_...
RESEND_FROM=Lost Place Recordings <noreply@deine-domain.at>
```

### 3. Datenbank

PostgreSQL-Datenbank anlegen. Die App erstellt/aktualisiert Tabellen beim Start per Sequelize `sync({ alter: true })`.

### 4. Server starten

```bash
npm run dev
```

- API (fürs Shop-Frontend): **`http://localhost:3000/api`**
- Admin-Dashboard: **`http://localhost:3000/`** bzw. **`http://localhost:3000/dashboard`** (Login mit `ADMIN_SECRET`)

---

## Dokumentation fürs Shop-Frontend

**Wie ihr das Frontend für diese Applikation baut:**  
→ **[docs/API.md](docs/API.md)**

Dort steht:

- dass **alle** Endpunkte unter **`/api`** erreichbar sind (Basis-URL + Pfad),
- welche Endpunkte das **Shop-Frontend** braucht (Produkte, Warenkorb, Checkout, Auth, „Meine Bestellungen“),
- Request/Response, Auth (Cookie/Bearer, Gast-Cart mit `X-Guest-Session-Id`), Fehlerformat und Datenmodelle.

Die Admin-/Dashboard-Endpunkte (Produkte anlegen, Upload, Bestellungen verwalten) sind in der Doku als „Backend-intern“ beschrieben – sie dienen dem mitgelieferten Admin-Dashboard, nicht eurem Shop-Frontend.

---

## Tech-Stack

- Node.js, Express  
- PostgreSQL, Sequelize  
- Stripe (Zahlung), Resend (E-Mails)
