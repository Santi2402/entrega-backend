const socket = io();

const listEl = document.getElementById("productsList");
const formEl = document.getElementById("createForm");

function renderProducts(products) {
  listEl.innerHTML = products
    .map(
      (p) => `
        <li data-id="${p.id}">
          <strong>${p.title}</strong> - $${p.price} - stock: ${p.stock}
          <button class="deleteBtn" data-id="${p.id}">Eliminar</button>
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
