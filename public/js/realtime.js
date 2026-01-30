const socket = io();

const listEl = document.getElementById("productsList");
const formEl = document.getElementById("createForm");

function renderProducts(products) {
  listEl.innerHTML = products
    .map(
      (p) => `
        <li class="item" data-id="${p.id}">
          <div class="item-left">
            <div class="item-title">${p.title}</div>
            <div class="item-meta">
              <span class="pill">$${p.price}</span>
              <span class="pill">stock ${p.stock}</span>
              <span class="pill">${p.category ?? ""}</span>
              <span class="pill">ID ${p.id}</span>
            </div>
          </div>
          <button class="btn btn-danger deleteBtn" data-id="${p.id}">Eliminar</button>
        </li>
      `
    )
    .join("");
}


socket.on("products:list", (products) => {
    renderProducts(products);
});

formEl.addEventListener("submit", (e) => {
    e.preventDefault();

    const formData = new FormData(formEl);
    const payload = Object.fromEntries(formData.entries());

    payload.price = Number(payload.price);
    payload.stock = Number(payload.stock);
    payload.status = true;

    // tu ProductManager usa thumbnails (array) en Entrega 1
    payload.thumbnails = payload.thumbnail ? [payload.thumbnail] : [];
    delete payload.thumbnail;

    socket.emit("product:create", payload);
    formEl.reset();
});

listEl.addEventListener("click", (e) => {
    if (e.target.classList.contains("deleteBtn")) {
        socket.emit("product:delete", e.target.dataset.id);
    }
});

const toastEl = document.getElementById("toast");

function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.style.display = "block";
    clearTimeout(window.__t);
    window.__t = setTimeout(() => (toastEl.style.display = "none"), 2600);
}

socket.on("products:error", (msg) => {
    toast(msg);
});

