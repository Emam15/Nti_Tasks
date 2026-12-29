const elements = {
  productGrid: document.getElementById("product-grid"),
  modalPreview: document.getElementById("modal-preview"),
  viewDetailsButtons: document.querySelectorAll(".view-details"),
  addToCartButtons: document.querySelectorAll(".add-to-cart"),
  cartSummary: document.getElementById("cart-summary"),
  categoryFilter: document.getElementById("category-filter"),
  searchInput: document.getElementById("search-input"),
  minPriceInput: document.getElementById("min-price"),
  maxPriceInput: document.getElementById("max-price"),
  applyFilter: document.getElementById("apply-filter"),
  sortSelect: document.getElementById("sort-price"),
  ascendingSortButton: document.getElementById("ascending-sort"),
  descendingSortButton: document.getElementById("descending-sort"),
  paginationContainer: document.getElementById("pagination"),
  btnPagination: document.querySelectorAll(".btn-pagination"),
  // closeModalButton: document.getElementById("close-modal"),
};

let products = [];
let cart = [];
let totalPrice = 0;
let totalItems = 0;
let categories = [];
let filtered = [];
let sortBy = null;
let currentPage = 1;
const PAGE_SIZE = 5;

function renderProducts(products) {
  if (!products || products.length === 0) {
    elements.productGrid.innerHTML = "<p>No products found.</p>";
    return;
  }
  elements.productGrid.innerHTML = products
    .map((product, index) => {
      return `
                <div class="product-card">
                    <img src="${product.thumbnail}" alt="${product.title}">
                    <h3>${product.title}</h3>
                    <p>Price: $${product.price.toFixed(2)}</p>
                    <div class="product-actions">
                        <button class="view-details" data-product-id="${product.id}">View Details</button>
                        <button class="add-to-cart" data-product-id="${product.id}">Add to Cart</button>
                    </div>
                </div>
            `;
    })
    .join("");
}

async function fetchProducts() {
  try {
    const response = await fetch("https://dummyjson.com/products");
    const data = await response.json();
     products = data.products;
    console.log("Done", products);
    categories = getCategories(products);
    console.log("Done", categories);

    renderCategories(categories);
    applyCurrentFiltersAndSort();
    renderPage();
  } catch (error) {
    console.error("Error fetching products:", error);
  }
}
fetchProducts();

function getCategories(productsList) {
  const cat = [...new Set(productsList.map((product) => product.category))];
  return cat;
}

function renderCategories(categoriesList) {
  const categoryFilter = elements.categoryFilter;
  categoryFilter.innerHTML = "<option value=''>All Categories</option>";
  categoriesList.forEach((category) => {
    const option = document.createElement("option");
    option.value = category;
    option.textContent = category;
    option.setAttribute("id", category);
    categoryFilter.appendChild(option);
  });
}

function updateCart(cart, total) {
  if (cart.length === 0)
    return (elements.cartSummary.innerHTML = `<h2>Cart Summary</h2><p>Total Items: 0 </p>
        <p>Total Price: $0.00</p>`);

  elements.cartSummary.innerHTML = `
        <h2>Cart Summary</h2>
          <ul>
            ${cart
              .map(
                (item) =>
                  `<li>${item.product.title} - $${item.product.price.toFixed(2)} | Qty: ${item.count} |  <button class="remove-from-cart" data-product-id="${item.product.id}">Remove</button></li>
                  
                `,
              )
              .join("")}

          </ul>
        <p>Total Items: ${totalItems}</p>
        <p>Total Price: $${total.toFixed(2)}</p>
    `;
}

elements.productGrid.addEventListener("click", (event) => {
  if (event.target.classList.contains("view-details")) {
    const productId = event.target.getAttribute("data-product-id");
    const product = products.find((p) => p.id == productId);
    if (product) {
      elements.modalPreview.classList.remove("hidden");
      elements.modalPreview.innerHTML = `
                <div class="modal-content">
                    <span class="close" id="close-modal">&times;</span>
                    <img src="${product.thumbnail}" alt="${product.title}">
                    <h2>${product.title}</h2>
                    <p>${product.description}</p>
                    <p>Category: ${product.category}</p>
                    <p>Price: $${product.price.toFixed(2)}</p>
<p>Rating: ${product.rating} (${product.reviews.length} reviews)</p>
                </div>
            `;
    }
  }
});

elements.modalPreview.addEventListener("click", (event) => {
  if (event.target.id === "close-modal") {
    elements.modalPreview.classList.add("hidden");
  }
});

elements.productGrid.addEventListener("click", (event) => {
  let existingItem;
  if (event.target.classList.contains("add-to-cart")) {
    const productId = event.target.getAttribute("data-product-id");
    const newProduct = products.find((p) => p.id == productId);

    if (!cart.some((item) => item.product.id === newProduct.id)) {
      cart.push({ product: newProduct, count: 1 });
    } else {
      existingItem = cart.find((item) => item.product.id === newProduct.id);
      existingItem.count++;
    }
    totalPrice += newProduct.price;
    totalItems++;
    updateCart(cart, totalPrice);
  }
});

elements.cartSummary.addEventListener("click", (event) => {
  if (event.target.classList.contains("remove-from-cart")) {
    const productId = event.target.getAttribute("data-product-id");
    const itemIndex = cart.findIndex((item) => item.product.id == productId);
    const item = cart[itemIndex];

    totalPrice -= item.product.price;
    totalItems--;

    if (cart[itemIndex].count === 1) {
      cart.splice(itemIndex, 1);
    } else {
      cart[itemIndex].count--;
    }

    updateCart(cart, totalPrice);
  }
});

function applySort(productsList, sortBy) {
  if (sortBy === "ascending") {
    return [...productsList].sort((a, b) => a.price - b.price);
  } else if (sortBy === "descending") {
    return [...productsList].sort((a, b) => b.price - a.price);
  }
  return [...productsList];
}

function renderPaginationControls(totalCount) {
  elements.paginationContainer.innerHTML = "";
  const totalPages = Math.ceil(totalCount / PAGE_SIZE);
  for (let i = 1; i <= totalPages; i++) {
    const button = document.createElement("button");
    button.textContent = i;
    button.classList.add("btn-pagination");
    button.setAttribute("data-page", i);
    elements.paginationContainer.appendChild(button);
  }
}

function renderPage() {
  renderProducts(getPageItems());
  renderPaginationControls(filtered.length);
}

function applyCurrentFiltersAndSort() {
  let filteredProducts = [...products].filter((product) => {
    return (
      (!elements.searchInput.value ||
        product.title.toLowerCase() ===
          elements.searchInput.value.toLowerCase()) &&
      (!elements.categoryFilter.value ||
        product.category === elements.categoryFilter.value) &&
      (!elements.minPriceInput.value ||
        product.price >= parseFloat(elements.minPriceInput.value)) &&
      (!elements.maxPriceInput.value ||
        product.price <= parseFloat(elements.maxPriceInput.value))
    );
  });

  filteredProducts = applySort(filteredProducts, elements.sortSelect.value);
  filtered = [...filteredProducts];
  currentPage = 1;
  renderPage();
}

elements.applyFilter.addEventListener("click", () => {
  applyCurrentFiltersAndSort();
});

elements.sortSelect.addEventListener("change", () => {
  sortBy = elements.sortSelect.value;
  applyCurrentFiltersAndSort();
});

function getPageItems() {
  const start = (currentPage - 1) * PAGE_SIZE;
  const end = currentPage * PAGE_SIZE;
  return filtered.slice(start, end);
}

elements.paginationContainer.addEventListener("click", (event) => {
  if (event.target.classList.contains("btn-pagination")) {
    currentPage = Number(event.target.getAttribute("data-page"));
    renderPage();
  }
});
