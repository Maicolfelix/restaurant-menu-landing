const menuItems = [
  {
    id: 1,
    name: "Coconut Shrimp Bowl",
    category: "mains",
    price: 13.5,
    description: "Crispy shrimp, coconut rice, mango salsa, and lime aioli.",
    image:
      "https://images.unsplash.com/photo-1559847844-5315695dadae?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 2,
    name: "Smash Burger",
    category: "mains",
    price: 11.25,
    description: "Double beef patty, cheddar, pickles, house sauce, and fries.",
    image:
      "https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 3,
    name: "Grilled Fish Tacos",
    category: "mains",
    price: 10.8,
    description: "Three corn tortillas with grilled fish, slaw, and cilantro.",
    image:
      "https://images.unsplash.com/photo-1551504734-5ee1c4a1479b?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 4,
    name: "Passion Fruit Soda",
    category: "drinks",
    price: 4.2,
    description: "Sparkling passion fruit, mint, and fresh lime.",
    image:
      "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 5,
    name: "Cold Brew Tonic",
    category: "drinks",
    price: 4.8,
    description: "Cold brew coffee, tonic water, orange peel, and ice.",
    image:
      "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 6,
    name: "Tres Leches Slice",
    category: "desserts",
    price: 5.4,
    description: "Soft sponge cake with vanilla cream and toasted coconut.",
    image:
      "https://images.unsplash.com/photo-1464349095431-e9a21285b5f3?auto=format&fit=crop&w=900&q=80",
  },
];

const cart = new Map();

const menuGrid = document.querySelector("#menuGrid");
const filterButtons = document.querySelectorAll("[data-filter]");
const orderItems = document.querySelector("#orderItems");
const orderTotal = document.querySelector("#orderTotal");
const cartCount = document.querySelector("#cartCount");
const clearCartButton = document.querySelector("#clearCart");
const whatsappLink = document.querySelector("#whatsappLink");
const scrollOrderButton = document.querySelector("[data-scroll-order]");

const moneyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

function formatMoney(value) {
  return moneyFormatter.format(value);
}

function renderMenu(category = "all") {
  const visibleItems =
    category === "all"
      ? menuItems
      : menuItems.filter((item) => item.category === category);

  menuGrid.innerHTML = visibleItems
    .map(
      (item) => `
        <article class="menu-card">
          <img src="${item.image}" alt="${item.name}" loading="lazy" />
          <div class="card-body">
            <div class="card-top">
              <div>
                <h3 class="card-title">${item.name}</h3>
                <p class="card-description">${item.description}</p>
              </div>
              <span class="price">${formatMoney(item.price)}</span>
            </div>
            <button class="card-button" type="button" data-add="${item.id}">
              Add to cart
            </button>
          </div>
        </article>
      `
    )
    .join("");
}

function addToCart(itemId) {
  const item = menuItems.find((menuItem) => menuItem.id === itemId);
  const currentQuantity = cart.get(itemId)?.quantity ?? 0;

  cart.set(itemId, {
    ...item,
    quantity: currentQuantity + 1,
  });

  renderCart();
}

function updateQuantity(itemId, change) {
  const currentItem = cart.get(itemId);

  if (!currentItem) {
    return;
  }

  const nextQuantity = currentItem.quantity + change;

  if (nextQuantity <= 0) {
    cart.delete(itemId);
  } else {
    cart.set(itemId, {
      ...currentItem,
      quantity: nextQuantity,
    });
  }

  renderCart();
}

function buildWhatsAppMessage() {
  const lines = Array.from(cart.values()).map(
    (item) => `${item.quantity} x ${item.name} - ${formatMoney(item.price)}`
  );
  const total = getCartTotal();

  return encodeURIComponent(
    `Hi Marea Bistro, I want to order:\n\n${lines.join(
      "\n"
    )}\n\nTotal: ${formatMoney(total)}`
  );
}

function getCartTotal() {
  return Array.from(cart.values()).reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );
}

function renderCart() {
  const cartItems = Array.from(cart.values());
  const totalQuantity = cartItems.reduce((total, item) => total + item.quantity, 0);

  cartCount.textContent = totalQuantity;
  orderTotal.textContent = formatMoney(getCartTotal());

  if (cartItems.length === 0) {
    orderItems.innerHTML = '<p class="empty-cart">Your selected dishes will appear here.</p>';
    whatsappLink.href = "#";
    whatsappLink.classList.add("disabled");
    return;
  }

  orderItems.innerHTML = cartItems
    .map(
      (item) => `
        <div class="order-item">
          <div>
            <p class="order-item-title">${item.name}</p>
            <p class="order-item-price">${formatMoney(item.price)} each</p>
          </div>
          <div class="quantity-controls" aria-label="${item.name} quantity">
            <button class="quantity-button" type="button" data-decrease="${item.id}">-</button>
            <span>${item.quantity}</span>
            <button class="quantity-button" type="button" data-increase="${item.id}">+</button>
          </div>
        </div>
      `
    )
    .join("");

  whatsappLink.href = `https://wa.me/?text=${buildWhatsAppMessage()}`;
  whatsappLink.classList.remove("disabled");
}

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    filterButtons.forEach((filterButton) => filterButton.classList.remove("active"));
    button.classList.add("active");
    renderMenu(button.dataset.filter);
  });
});

menuGrid.addEventListener("click", (event) => {
  const addButton = event.target.closest("[data-add]");

  if (addButton) {
    addToCart(Number(addButton.dataset.add));
  }
});

orderItems.addEventListener("click", (event) => {
  const decreaseButton = event.target.closest("[data-decrease]");
  const increaseButton = event.target.closest("[data-increase]");

  if (decreaseButton) {
    updateQuantity(Number(decreaseButton.dataset.decrease), -1);
  }

  if (increaseButton) {
    updateQuantity(Number(increaseButton.dataset.increase), 1);
  }
});

clearCartButton.addEventListener("click", () => {
  cart.clear();
  renderCart();
});

scrollOrderButton.addEventListener("click", () => {
  document.querySelector("#order").scrollIntoView({ behavior: "smooth" });
});

renderMenu();
renderCart();
