# Lost Place Recordings – E-Commerce Backend

Dieses Projekt enthält das **Backend** und das **Admin-Dashboard** für den Lost-Place-Recordings-Merch-Shop.

- **Backend:** REST-API unter **`/api`** (Produkte, Warenkorb, Checkout, Auth, Bestellungen).
- **Admin-Dashboard:** Web-Oberfläche unter **`/`** und **`/dashboard`** (Produkte anlegen/bearbeiten, Bestellungen einsehen, Status „versandt“ setzen). Gehört zu diesem Repo, wird von derselben App ausgeliefert.

Das **Shop-Frontend** (Kunden-Website, z. B. Next.js) wird in einem **eigenen Projekt** gebaut und spricht ausschließlich mit dieser API. Alle API-Zugriffe laufen über die Basis-URL **`/api`** (z. B. `https://eure-domain.at/api/products`).

---

