const $ = (s) => document.querySelector(s);
const $$ = (s) => document.querySelectorAll(s);
const cart = JSON.parse(localStorage.getItem("nur_savat") || "[]");
const money = (n) => n.toLocaleString("ru-RU") + " so‘m";
const save = () => {
  localStorage.setItem("nur_savat", JSON.stringify(cart));
  render();
};
function render() {
  const count = cart.reduce((s, i) => s + i.qty, 0);
  $("#cartCount").textContent = $("#cartTitleCount").textContent = count;
  $("#cartTotal").textContent = money(
    cart.reduce((s, i) => s + i.price * i.qty, 0),
  );
  $("#cartEmpty").hidden = cart.length > 0;
  $("#checkout").disabled = !cart.length;
  $("#cartItems").innerHTML = cart
    .map(
      (i, k) =>
        `<li class="cart-item" style="--d:${k * 0.06}s"><img src="${i.img}" alt="${i.name}"><div><h3>${i.name}</h3><p>${money(i.price * i.qty)}</p><div class="qty"><button data-k="${k}" data-act="minus" aria-label="Kamaytirish">−</button><b>${i.qty}</b><button data-k="${k}" data-act="plus" aria-label="Ko‘paytirish">+</button></div></div><button class="remove" data-k="${k}" data-act="del">O‘CHIRISH</button></li>`,
    )
    .join("");
}
function toast(text) {
  const t = $("#toast");
  t.textContent = text;
  t.classList.add("show");
  clearTimeout(t.timer);
  t.timer = setTimeout(() => t.classList.remove("show"), 2600);
}
const openCart = (open) => {
  $("#cart").classList.toggle("open", open);
  $("#overlay").classList.toggle("open", open);
  document.body.classList.toggle("cart-open", open);
};
function burst(el) {
  const r = el.getBoundingClientRect();
  for (let i = 0; i < 16; i++) {
    const s = document.createElement("i"),
      a = (i / 16) * Math.PI * 2;
    s.className = "spark";
    s.style.left = r.left + r.width / 2 + "px";
    s.style.top = r.top + r.height / 2 + "px";
    s.style.setProperty("--sx", Math.cos(a) * (70 + Math.random() * 90) + "px");
    s.style.setProperty("--sy", Math.sin(a) * (70 + Math.random() * 90) + "px");
    document.body.append(s);
    setTimeout(() => s.remove(), 850);
  }
}
function addBook(data, button) {
  const item = cart.find((i) => i.id === data.id);
  item ? item.qty++ : cart.push({ ...data, qty: 1 });
  save();
  burst(button);
  toast(`${data.name} savatga qo‘shildi`);
  $("#cartBtn").classList.remove("bump");
  void $("#cartBtn").offsetWidth;
  $("#cartBtn").classList.add("bump");
}
$$(".book .add").forEach(
  (b) =>
    (b.onclick = () => {
      const d = b.closest(".book").dataset;
      addBook({ id: d.id, name: d.name, price: +d.price, img: d.img }, b);
    }),
);
$(".feature-add").onclick = (e) =>
  addBook(
    { id: "3", name: "Sarob", price: 79000, img: "img/osmon.jpg" },
    e.currentTarget,
  );
$("#cartItems").onclick = (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  const k = +b.dataset.k;
  if (b.dataset.act === "plus") cart[k].qty++;
  if (b.dataset.act === "minus") cart[k].qty--;
  if (b.dataset.act === "del" || cart[k].qty < 1) cart.splice(k, 1);
  save();
};
$("#cartBtn").onclick = () => openCart(true);
$("#cartClose").onclick = $("#overlay").onclick = () => openCart(false);
$("#clearCart").onclick = () => {
  cart.length = 0;
  save();
};
$("#checkout").onclick = () => {
  if (!cart.length) return;
  cart.length = 0;
  save();
  openCart(false);
  toast("Buyurtma qabul qilindi! Tez orada qo‘ng‘iroq qilamiz");
};
$("#newsletterForm").onsubmit = (e) => {
  e.preventDefault();
  e.target.reset();
  toast("Obuna faollashtirildi. Yangi kitoblarda ko‘rishamiz!");
};
$("#menuBtn").onclick = () => $("#nav").classList.toggle("open");
$$(".nav a").forEach(
  (a) => (a.onclick = () => $("#nav").classList.remove("open")),
);
let category = "all",
  query = "";
function filterBooks() {
  let visible = 0;
  $$(".book").forEach((b) => {
    const show =
      (category === "all" || b.dataset.cat === category) &&
      (b.dataset.name + b.dataset.author).toLowerCase().includes(query);
    b.classList.toggle("hidden", !show);
    if (show) visible++;
  });
  $("#noResults").hidden = visible > 0;
}
$$(".filter").forEach(
  (f) =>
    (f.onclick = () => {
      category = f.dataset.cat;
      $$(".filter").forEach((x) => x.classList.toggle("active", x === f));
      filterBooks();
    }),
);
$("#search").oninput = (e) => {
  query = e.target.value.trim().toLowerCase();
  filterBooks();
};
$$(".magnetic").forEach((el) => {
  el.onpointermove = (e) => {
    if (matchMedia("(pointer:coarse)").matches) return;
    const r = el.getBoundingClientRect(),
      x = (e.clientX - r.left) / r.width - 0.5,
      y = (e.clientY - r.top) / r.height - 0.5;
    el.style.setProperty(
      "--mx",
      x * (el.classList.contains("book") ? 9 : 16) + "px",
    );
    el.style.setProperty(
      "--my",
      y * (el.classList.contains("book") ? 9 : 16) + "px",
    );
    el.style.setProperty("--rx", -y * 9 + "deg");
    el.style.setProperty("--ry", x * 9 + "deg");
    el.style.setProperty("--gx", (x + 0.5) * 100 + "%");
    el.style.setProperty("--gy", (y + 0.5) * 100 + "%");
  };
  el.onpointerleave = () =>
    ["--mx", "--my", "--rx", "--ry"].forEach((p) => el.style.removeProperty(p));
});
const cursor = $("#cursor"),
  dots = [];
for (let i = 0; i < 9; i++) {
  const d = document.createElement("i");
  d.className = "trail-dot";
  d.style.opacity = (9 - i) / 12;
  document.body.append(d);
  dots.push({ el: d, x: innerWidth / 2, y: innerHeight / 2 });
}
let mouseX = innerWidth / 2,
  mouseY = innerHeight / 2;
addEventListener("pointermove", (e) => {
  mouseX = e.clientX;
  mouseY = e.clientY;
  cursor.style.left = mouseX + "px";
  cursor.style.top = mouseY + "px";
});
function trail() {
  let x = mouseX,
    y = mouseY;
  dots.forEach((d, i) => {
    d.x += (x - d.x) * 0.28;
    d.y += (y - d.y) * 0.28;
    d.el.style.left = d.x + "px";
    d.el.style.top = d.y + "px";
    d.el.style.width = d.el.style.height = Math.max(2, 8 - i * 0.6) + "px";
    x = d.x;
    y = d.y;
  });
  requestAnimationFrame(trail);
}
if (
  matchMedia("(pointer:fine)").matches &&
  !matchMedia("(prefers-reduced-motion: reduce)").matches
)
  trail();
$$("a,button,input,summary").forEach((el) => {
  el.onpointerenter = () => cursor.classList.add("active");
  el.onpointerleave = () => cursor.classList.remove("active");
});
function countUp(el) {
  const start = performance.now();
  const step = (now) => {
    const p = Math.min((now - start) / 1500, 1);
    el.textContent =
      Math.round(el.dataset.to * (1 - (1 - p) ** 3)).toLocaleString("ru-RU") +
      el.dataset.suffix;
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
const io = new IntersectionObserver(
  (entries) =>
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add("visible");
      if (e.target.classList.contains("count")) countUp(e.target);
      io.unobserve(e.target);
    }),
  { threshold: 0.12 },
);
$$(".reveal, .count").forEach((el) => io.observe(el));
addEventListener("scroll", () => {
  $("#header").classList.toggle("scrolled", scrollY > 35);
  $("#progress").style.width =
    (scrollY / (document.documentElement.scrollHeight - innerHeight)) * 100 +
    "%";
});
addEventListener("keydown", (e) => {
  if (e.key === "Escape") openCart(false);
});
addEventListener("load", () =>
  setTimeout(() => $("#intro").classList.add("hide"), 650),
);
render();
