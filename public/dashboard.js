/* Lost Place Recordings – Admin Dashboard */

const API_BASE = "/api";

function getStoredKey() {
  return localStorage.getItem("lpr_admin_key") || "";
}

function setAuth(key) {
  localStorage.setItem("lpr_admin_key", key);
  document.cookie = "admin=" + encodeURIComponent(key) + "; path=/";
}

function clearAuth() {
  localStorage.removeItem("lpr_admin_key");
  document.cookie = "admin=; path=/; max-age=0";
}

async function fetchWithAuth(url, options = {}) {
  const key = getStoredKey();
  const headers = { ...(options.headers || {}) };
  if (key) headers["Authorization"] = "Bearer " + key;
  const res = await fetch(API_BASE + url, {
    credentials: "include",
    ...options,
    headers,
  });
  if (res.status === 401) {
    clearAuth();
    showLogin();
    throw new Error("Nicht autorisiert");
  }
  return res;
}

function showLogin() {
  document.getElementById("loginSection").classList.remove("hidden");
  document.getElementById("dashboardSection").classList.add("hidden");
  document.getElementById("adminKey").value = "";
  const errEl = document.getElementById("loginError");
  errEl.textContent = "";
  errEl.classList.add("hidden");
}

function showDashboard() {
  document.getElementById("loginSection").classList.add("hidden");
  document.getElementById("dashboardSection").classList.remove("hidden");
  loadProducts();
  loadOrders();
}

function escapeHtml(s) {
  const div = document.createElement("div");
  div.textContent = s;
  return div.innerHTML;
}

function getStatusClass(status) {
  if (status === "paid") return "status-paid";
  if (status === "shipped") return "status-shipped";
  return "status-pending";
}

document.getElementById("loginForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const key = document.getElementById("adminKey").value.trim();
  const errEl = document.getElementById("loginError");
  if (!key) {
    errEl.textContent = "Bitte Key eingeben.";
    errEl.classList.remove("hidden");
    return;
  }
  setAuth(key);
  try {
    const res = await fetchWithAuth("/orders");
    if (res.ok) {
      showDashboard();
    }
  } catch (_) {
    errEl.textContent = "Ungültiger Key oder Fehler.";
    errEl.classList.remove("hidden");
  }
});

document.getElementById("logoutBtn").addEventListener("click", () => {
  clearAuth();
  showLogin();
});

function openProductModal(mode, product) {
  const modal = document.getElementById("productModal");
  const title = document.getElementById("productModalTitle");
  const form = document.getElementById("productForm");
  const idInput = document.getElementById("productId");
  const nameInput = document.getElementById("productName");
  const descInput = document.getElementById("productDescription");
  const priceInput = document.getElementById("productPrice");
  const imageUrlInput = document.getElementById("productImageUrl");
  const imageFileInput = document.getElementById("productImageFile");
  const categoryInput = document.getElementById("productCategory");
  const quantityInput = document.getElementById("productQuantity");
  const previewEl = document.getElementById("productImagePreview");
  const errEl = document.getElementById("productFormError");

  errEl.classList.add("hidden");
  errEl.textContent = "";
  imageFileInput.value = "";
  previewEl.innerHTML = "";

  if (mode === "edit" && product) {
    title.textContent = "Produkt bearbeiten";
    idInput.value = String(product.id);
    nameInput.value = product.name || "";
    descInput.value = product.description || "";
    priceInput.value = product.price != null ? String(product.price) : "";
    imageUrlInput.value = product.imageUrl || "";
    categoryInput.value = product.category || "";
    quantityInput.value = product.quantity != null ? String(product.quantity) : "0";
    if (product.imageUrl) {
      previewEl.innerHTML = '<img src="' + escapeHtml(product.imageUrl) + '" alt="Vorschau" class="image-preview-img" />';
    }
  } else {
    title.textContent = "Neues Produkt";
    idInput.value = "";
    form.reset();
    quantityInput.value = "0";
  }
  modal.classList.remove("hidden");
  modal.setAttribute("aria-hidden", "false");
  nameInput.focus();
}

function closeProductModal() {
  const modal = document.getElementById("productModal");
  modal.classList.add("hidden");
  modal.setAttribute("aria-hidden", "true");
}

async function getImageUrlForForm() {
  const fileInput = document.getElementById("productImageFile");
  const urlInput = document.getElementById("productImageUrl");
  if (fileInput.files && fileInput.files[0]) {
    const formData = new FormData();
    formData.append("image", fileInput.files[0]);
    const key = getStoredKey();
    const headers = {};
    if (key) headers["Authorization"] = "Bearer " + key;
    const res = await fetch(API_BASE + "/upload", {
      method: "POST",
      credentials: "include",
      headers,
      body: formData,
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data.error || "Upload fehlgeschlagen");
    }
    const data = await res.json();
    return data.url || null;
  }
  const url = urlInput.value.trim();
  return url || null;
}

async function loadProducts() {
  const el = document.getElementById("productsContainer");
  try {
    const res = await fetchWithAuth("/products");
    const data = await res.json();
    if (Array.isArray(data) && data.length === 0) {
      el.innerHTML = '<p class="empty-state">Keine Produkte.</p>';
      return;
    }
    if (Array.isArray(data)) {
      el.innerHTML =
        '<div class="card"><div class="card-title">Produkte</div><div class="table-wrap"><table><thead><tr><th>ID</th><th>Bild</th><th>Name</th><th>Preis</th><th>Kategorie</th><th>Menge</th><th>Aktionen</th></tr></thead><tbody>' +
        data
          .map(
            (p) =>
              "<tr data-product-id=\"" + p.id + "\">" +
              "<td>" + p.id + "</td>" +
              "<td>" + (p.imageUrl ? '<img src="' + escapeHtml(p.imageUrl) + '" alt="" class="table-thumb" />' : "–") + "</td>" +
              "<td>" + escapeHtml(p.name) + "</td>" +
              "<td>" + p.price + " €</td>" +
              "<td>" + escapeHtml(p.category || "–") + "</td>" +
              "<td>" + (p.quantity ?? "–") + "</td>" +
              '<td class="actions-cell">' +
              '<button type="button" class="btn-table btn-edit" data-action="edit">Bearbeiten</button> ' +
              '<button type="button" class="btn-table btn-delete" data-action="delete">Löschen</button>' +
              "</td></tr>"
          )
          .join("") +
        "</tbody></table></div></div>";

      el.querySelectorAll(".btn-edit").forEach((btn) => {
        btn.addEventListener("click", function () {
          const row = this.closest("tr");
          const id = row && row.getAttribute("data-product-id");
          if (!id) return;
          fetchWithAuth("/products/" + id)
            .then((r) => r.json())
            .then((product) => openProductModal("edit", product))
            .catch(() => {});
        });
      });
      el.querySelectorAll(".btn-delete").forEach((btn) => {
        btn.addEventListener("click", function () {
          const row = this.closest("tr");
          const id = row && row.getAttribute("data-product-id");
          if (!id || !confirm("Produkt wirklich löschen?")) return;
          fetchWithAuth("/products/" + id, { method: "DELETE" })
            .then((r) => {
              if (r.ok) loadProducts();
            })
            .catch(() => {});
        });
      });
    } else {
      el.innerHTML = '<p class="error-state">Fehler beim Laden.</p>';
    }
  } catch (_) {
    el.innerHTML =
      '<p class="error-state">Fehler beim Laden der Produkte.</p>';
  }
}

function formatAddress(o) {
  const parts = [];
  if (o.shippingStreet) parts.push(escapeHtml(o.shippingStreet));
  const plzCity = [o.shippingPostalCode, o.shippingCity].filter(Boolean).join(" ");
  if (plzCity) parts.push(escapeHtml(plzCity));
  if (o.shippingCountry) parts.push(escapeHtml(o.shippingCountry));
  return parts.length ? parts.join(", ") : "–";
}

function getCustomerDisplay(o) {
  const u = o.user;
  if (u) return escapeHtml(u.email || (u.firstName || u.lastName ? [u.firstName, u.lastName].filter(Boolean).join(" ") : "User #" + u.id));
  return escapeHtml(o.email || "–");
}

async function markOrderShipped(orderId) {
  if (!confirm("Bestellung als versandt markieren? Es wird eine E-Mail an den Kunden gesendet.")) return;
  try {
    const res = await fetchWithAuth("/orders/" + orderId, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "shipped" }),
    });
    if (res.ok) loadOrders();
    else {
      const data = await res.json().catch(() => ({}));
      alert(data.error || "Fehler beim Aktualisieren.");
    }
  } catch (e) {
    alert(e.message || "Fehler beim Aktualisieren.");
  }
}

async function loadOrders() {
  const el = document.getElementById("ordersContainer");
  try {
    const res = await fetchWithAuth("/orders");
    const data = await res.json();
    if (Array.isArray(data) && data.length === 0) {
      el.innerHTML = '<p class="empty-state">Keine Bestellungen.</p>';
      return;
    }
    if (Array.isArray(data)) {
      el.innerHTML =
        '<div class="card"><div class="card-title">Bestellungen</div><div class="table-wrap"><table><thead><tr><th>ID</th><th>Status</th><th>Kunde / E-Mail</th><th>Lieferadresse</th><th>Betrag</th><th>Artikel</th><th>Aktionen</th></tr></thead><tbody>' +
        data
          .map((o) => {
            const itemsSummary = (o.orderItems || []).map((i) => (i.quantity || 0) + "× " + (i.productName || "?")).join(", ") || "–";
            const shipBtn =
              o.status !== "shipped"
                ? '<button type="button" class="btn-table btn-ship" data-order-id="' + o.id + '">Als versandt markieren</button>'
                : "";
            return (
              "<tr data-order-id=\"" + o.id + "\">" +
              "<td>" + o.id + "</td>" +
              "<td><span class=\"status-badge " + getStatusClass(o.status) + "\">" + escapeHtml(o.status) + "</span></td>" +
              "<td>" + getCustomerDisplay(o) + "</td>" +
              "<td class=\"address-cell\">" + formatAddress(o) + "</td>" +
              "<td>" + (o.totalCents / 100).toFixed(2) + " €</td>" +
              "<td class=\"items-cell\">" + escapeHtml(itemsSummary) + "</td>" +
              "<td class=\"actions-cell\">" + shipBtn + "</td>" +
              "</tr>"
            );
          })
          .join("") +
        "</tbody></table></div></div>";

      el.querySelectorAll(".btn-ship").forEach((btn) => {
        btn.addEventListener("click", function () {
          const id = this.getAttribute("data-order-id");
          if (id) markOrderShipped(id);
        });
      });
    } else {
      el.innerHTML = '<p class="error-state">Fehler beim Laden.</p>';
    }
  } catch (_) {
    el.innerHTML =
      '<p class="error-state">Fehler beim Laden der Bestellungen.</p>';
  }
}

document.getElementById("btnNewProduct").addEventListener("click", () => {
  openProductModal("create", null);
});

document.getElementById("productModalClose").addEventListener("click", closeProductModal);
document.querySelector("#productModal .modal-backdrop").addEventListener("click", closeProductModal);
document.getElementById("productFormCancel").addEventListener("click", closeProductModal);

document.getElementById("productImageFile").addEventListener("change", function () {
  const preview = document.getElementById("productImagePreview");
  preview.innerHTML = "";
  if (this.files && this.files[0]) {
    const url = URL.createObjectURL(this.files[0]);
    preview.innerHTML = '<img src="' + url + '" alt="Vorschau" class="image-preview-img" />';
  }
});
document.getElementById("productImageUrl").addEventListener("input", function () {
  const preview = document.getElementById("productImagePreview");
  const url = this.value.trim();
  preview.innerHTML = "";
  if (url) {
    preview.innerHTML = '<img src="' + escapeHtml(url) + '" alt="Vorschau" class="image-preview-img" onerror="this.parentElement.innerHTML=\'\'" />';
  }
});

document.getElementById("productForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const errEl = document.getElementById("productFormError");
  errEl.classList.add("hidden");
  const id = document.getElementById("productId").value.trim();
  const name = document.getElementById("productName").value.trim();
  const description = document.getElementById("productDescription").value.trim();
  const price = parseFloat(document.getElementById("productPrice").value, 10);
  const category = document.getElementById("productCategory").value.trim() || null;
  const quantity = parseInt(document.getElementById("productQuantity").value, 10) || 0;
  if (!name) {
    errEl.textContent = "Name ist Pflicht.";
    errEl.classList.remove("hidden");
    return;
  }
  if (Number.isNaN(price) || price < 0) {
    errEl.textContent = "Preis muss eine positive Zahl sein.";
    errEl.classList.remove("hidden");
    return;
  }
  let imageUrl = null;
  try {
    imageUrl = await getImageUrlForForm();
  } catch (err) {
    errEl.textContent = err.message || "Bild-Upload fehlgeschlagen.";
    errEl.classList.remove("hidden");
    return;
  }
  const body = { name, description: description || null, price, imageUrl, category, quantity };
  try {
    if (id) {
      const res = await fetchWithAuth("/products/" + id, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Speichern fehlgeschlagen");
      }
    } else {
      const res = await fetchWithAuth("/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Anlegen fehlgeschlagen");
      }
    }
    closeProductModal();
    loadProducts();
  } catch (err) {
    errEl.textContent = err.message || "Fehler beim Speichern.";
    errEl.classList.remove("hidden");
  }
});

(function init() {
  const key = getStoredKey();
  if (!key) {
    showLogin();
    return;
  }
  setAuth(key);
  fetchWithAuth("/orders")
    .then((res) => (res.ok ? showDashboard() : showLogin()))
    .catch(() => showLogin());
})();
