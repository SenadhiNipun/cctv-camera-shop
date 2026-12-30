(() => {
const S = window.SHOP, $ = q => document.querySelector(q), main = $("#main");
const CATS = {kits:"Full kits",cameras:"Cameras",recorders:"DVR & NVR",storage:"Hard disks",accessories:"Cables & accessories"};
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
const rs = n => "Rs. " + Number(n).toLocaleString("en-LK");
let products = [], loadError = false, lastOrder = null;
let cart = {};
try { cart = JSON.parse(localStorage.getItem("cart")) || {}; } catch {}
const save = () => { try { localStorage.setItem("cart", JSON.stringify(cart)); } catch {} count(); };
const find = id => products.find(p => p.id === id);
const lines = () => Object.keys(cart).map(id => ({p: find(id), q: cart[id]})).filter(l => l.p);
const total = () => lines().reduce((t, l) => t + l.p.price * l.q, 0);
const count = () => { $("#count").textContent = lines().reduce((t, l) => t + l.q, 0); };
const wa = msg => S.whatsapp ? `https://wa.me/${S.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(msg)}` : "";
const toast = t => { const e = $("#toast"); e.textContent = t; e.classList.add("on"); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove("on"), 2500); };

const ART = {
 cameras:'<path fill="#fff" d="M18 28h82v38H18z"/><path fill="#161a18" d="M100 34h20v26h-20z"/><circle cx="121" cy="47" r="9" fill="#ffd21f"/><path d="M12 24h94M52 66v26H20M20 76v32"/>',
 recorders:'<path fill="#fff" d="M12 42h116v40H12z"/><path d="M26 82v8M114 82v8M26 62h42"/><circle cx="92" cy="62" r="4" fill="#ffd21f"/><circle cx="110" cy="62" r="4" fill="#161a18"/>',
 storage:'<path fill="#fff" d="M38 14h64v92H38z"/><circle cx="70" cy="48" r="23" fill="#ffd21f"/><circle cx="70" cy="48" r="5" fill="#161a18"/><path d="M50 90h40"/>',
 accessories:'<circle cx="66" cy="56" r="40" fill="#fff"/><circle cx="66" cy="56" r="28"/><circle cx="66" cy="56" r="14" fill="#ffd21f"/><path d="M66 96h48v12"/>',
 kits:'<path fill="#fff" d="M14 70h112v34H14z"/><path d="M28 87h40"/><circle cx="108" cy="87" r="4" fill="#ffd21f"/><path fill="#fff" d="M16 18h36v20H16zM80 18h36v20H80z"/><path fill="#161a18" d="M52 22h9v12h-9zM116 22h9v12h-9z"/><path d="M34 38v32M98 38v32"/>'
};
const art = c => `<svg viewBox="0 0 140 118" fill="none" stroke="#161a18" stroke-width="4" aria-hidden="true">${ART[c] || ART.accessories}</svg>`;
const pic = p => /^(https:\/\/|images\/)/.test(p.image || "") ? `<img src="${esc(p.image)}" alt="${esc(p.name)}" loading="lazy">` : art(p.category);
const stock = p => p.stock < 1 ? '<span class="out">Out of stock</span>' : p.stock <= 3 ? `<span>Only ${p.stock} left</span>` : '<span class="in">In stock</span>';
const card = p => `<article class="card"><a class="pic" href="#/p/${encodeURIComponent(p.id)}" tabindex="-1" aria-hidden="true">${pic(p)}</a><div class="body">
 <h3><a href="#/p/${encodeURIComponent(p.id)}">${esc(p.name)}</a></h3><p class="small">${esc(p.brand)}${p.megapixels ? " · " + p.megapixels + "MP" : ""}</p>
 <p class="price">${rs(p.price)}</p><p class="small">${stock(p)}</p>
 <button class="btn" data-add="${esc(p.id)}" aria-label="Add ${esc(p.name)} to cart" ${p.stock < 1 ? "disabled" : ""}>Add to cart</button></div></article>`;
const page = (title, html) => `<div class="wrap top"><h1>${title}</h1>${html}</div>`;
const failed = () => `<p style="margin-top:20px">Products could not be loaded. Please refresh the page${S.phone ? " or call us on " + esc(S.phone) : ""}.</p>`;

function home() {
 return `<section class="hero"><div class="wrap"><div><h1>See your home or shop from your phone</h1><p>Complete CCTV kits, cameras and recorders. Order online, or ask us to visit and tell you what you need.</p></div>
 <div class="pick"><h2>How many cameras do you need?</h2><div>${[[2,"Gate and back door"],[4,"House or small shop"],[8,"Office or large shop"],[16,"Warehouse or factory"]].map(([n,t]) => `<a href="#/shop?cat=kits&n=${n}"><b>${n}</b>${t}</a>`).join("")}</div><a href="#/visit">Not sure? Request a site visit</a></div></div></section>
 <div class="wrap"><section class="sec"><div class="sechead"><h2>Shop by type</h2></div><div class="cats">${Object.entries(CATS).map(([k,v]) => `<a href="#/shop?cat=${k}">${art(k)}${esc(v)}</a>`).join("")}</div></section>
 <section class="sec"><div class="sechead"><h2>Featured products</h2><a href="#/shop">See all products</a></div>${loadError ? failed() : `<div class="grid">${products.filter(p => p.featured).slice(0,8).map(card).join("")}</div>`}</section>
 <section class="band"><div><h2>Need installation?</h2><p>Tell us about your place and we will arrange a site visit.</p></div><a class="btn" href="#/visit">Request a site visit</a></section></div>`;
}
function shop(q) {
 const opts = (list, cur, all) => `<option value="">${all}</option>` + list.map(([v,t]) => `<option value="${esc(v)}" ${String(v) === cur ? "selected" : ""}>${esc(t)}</option>`).join("");
 const uniq = k => [...new Set(products.map(p => p[k]).filter(Boolean))].sort((a,b) => a > b ? 1 : -1), g = k => q.get(k) || "";
 return page("Shop", loadError ? failed() : `<form class="filters" id="filters"><label>Search<input type="search" name="q" value="${esc(g("q"))}"></label>
 <label>Type<select name="cat">${opts(Object.entries(CATS), g("cat"), "All types")}</select></label>
 <label>Brand<select name="brand">${opts(uniq("brand").map(b => [b,b]), g("brand"), "All brands")}</select></label>
 <label>Megapixels<select name="mp">${opts(uniq("megapixels").map(m => [m, m + "MP"]), g("mp"), "Any")}</select></label>
 <label>Sort by<select name="sort">${opts([["low","Lowest price"],["high","Highest price"]], g("sort"), "Recommended")}</select></label>
 <input type="hidden" name="n" value="${esc(g("n"))}"></form><div id="results" aria-live="polite">${results(q)}</div>`);
}
function results(q) {
 const g = k => q.get(k) || "", words = g("q").toLowerCase().split(/\s+/).filter(Boolean);
 let l = products.filter(p => (!g("cat") || p.category === g("cat")) && (!g("brand") || p.brand === g("brand")) && (!g("mp") || String(p.megapixels) === g("mp")) && (!g("n") || String(p.cameras) === g("n"))
  && words.every(w => [p.name,p.brand,p.description,p.specs,CATS[p.category]].join(" ").toLowerCase().includes(w)));
 if (g("sort")) l = [...l].sort((a,b) => (a.price - b.price) * (g("sort") === "low" ? 1 : -1));
 const clear = q.toString() ? ' · <a href="#/shop">Clear filters</a>' : "";
 return `<p class="small" style="margin-bottom:14px">${l.length} product${l.length === 1 ? "" : "s"}${g("n") ? ` with ${esc(g("n"))} cameras` : ""}${clear}</p>` + (l.length ? `<div class="grid">${l.map(card).join("")}</div>` : "<p>No products match. Try fewer filters.</p>");
}
function product(id) {
 const p = find(id);
 if (!p) return page("Product not found", loadError ? failed() : '<p style="margin-top:16px"><a href="#/shop">See all products</a></p>');
 const rows = String(p.specs || "").split("|").map(s => s.split(/:(.*)/)).filter(r => r[0].trim());
 if (p.warranty) rows.push(["Warranty", p.warranty]);
 const ask = wa(`Hello, I have a question about ${p.name} (${p.id}).`);
 return `<div class="wrap top"><a href="#/shop?cat=${esc(p.category)}">${esc(CATS[p.category] || "Shop")}</a><div class="product"><div class="pic">${pic(p)}</div><div class="stack"><h1>${esc(p.name)}</h1><p class="small">${esc(p.brand)} · Code ${esc(p.id)}</p><p class="price" style="font-size:34px">${rs(p.price)}</p><p>${stock(p)}</p><p>${esc(p.description)}</p>
 <button class="btn" data-add="${esc(p.id)}" ${p.stock < 1 ? "disabled" : ""}>Add to cart</button>${ask ? `<a class="btn alt" href="${esc(ask)}" target="_blank" rel="noopener">Ask on WhatsApp</a>` : ""}
 <table>${rows.map(r => `<tr><th scope="row">${esc(r[0].trim())}</th><td>${esc((r[1] || "").trim())}</td></tr>`).join("")}</table></div></div></div>`;
}
const summary = () => `<div class="sum"><b>Total</b><span class="price">${rs(total())}</span></div><p class="small">${esc(S.deliveryNote)}</p>`;
function cartPage() {
 const l = lines();
 if (loadError) return page("Your cart", failed());
 if (!l.length) return page("Your cart is empty", '<p style="margin-top:20px"><a class="btn" href="#/shop">See all products</a></p>');
 return page("Your cart", `<div class="two"><div class="panel">${l.map(({p,q}) => `<div class="item"><div><a href="#/p/${encodeURIComponent(p.id)}"><b>${esc(p.name)}</b></a><p class="small">${rs(p.price)} each</p><button class="link" data-qty="${esc(p.id)}" data-d="0" aria-label="Remove ${esc(p.name)}">Remove</button></div>
 <div class="qty"><button data-qty="${esc(p.id)}" data-d="-1" aria-label="One less ${esc(p.name)}">−</button><span>${q}</span><button data-qty="${esc(p.id)}" data-d="1" aria-label="One more ${esc(p.name)}" ${q >= p.stock ? "disabled" : ""}>+</button></div><span class="price">${rs(p.price * q)}</span></div>`).join("")}</div>
 <aside class="panel">${summary()}<a class="btn" style="margin-top:16px;width:100%" href="#/checkout">Checkout</a></aside></div>`);
}
const contactFields = `<label>Name<input name="name" required maxlength="80" autocomplete="name"></label><label>Phone number<input name="phone" type="tel" required maxlength="20" autocomplete="tel" placeholder="077 123 4567"></label>`;
function checkout() {
 if (!lines().length) return cartPage();
 return page("Checkout", `<div class="two"><form class="panel" id="order" data-id="${newId("ORD")}">${contactFields}<label>Delivery address<textarea name="address" rows="3" required maxlength="300" autocomplete="street-address"></textarea></label>
 <fieldset><legend>Payment</legend><label class="radio"><input type="radio" name="payment" value="Cash on delivery" checked>Cash on delivery</label><label class="radio"><input type="radio" name="payment" value="Bank transfer">Bank transfer</label></fieldset>
 <label>Note (optional)<textarea name="note" rows="2" maxlength="300"></textarea></label><p class="err" role="alert" hidden></p><button class="btn">Place order</button></form>
 <aside class="panel">${lines().map(l => `<div class="sum"><span>${esc(l.p.name)} × ${l.q}</span><span>${rs(l.p.price * l.q)}</span></div>`).join("")}<hr>${summary()}</aside></div>`);
}
function visit() {
 return page("Request a site visit", `<p style="margin-top:10px">We will contact you to agree a time and any visit charge.</p><div class="two"><form class="panel" id="visit" data-id="${newId("VISIT")}">${contactFields}<label>Address or town<input name="address" required maxlength="300"></label><label>Type of place<select name="place"><option>House</option><option>Shop</option><option>Office</option><option>Warehouse or factory</option><option>Other</option></select></label><label>What do you want to cover? (optional)<textarea name="note" rows="3" maxlength="300"></textarea></label><p class="err" role="alert" hidden></p><button class="btn">Send request</button></form></div>`);
}
const help = () => page("Delivery & warranty", `<div class="text"><h2>Delivery</h2><p>We contact you after each order to confirm stock, the delivery charge and the delivery date.</p><h2>Payment</h2><p>Pay by cash on delivery or bank transfer. Bank transfer orders are sent after the payment is received.</p><h2>Warranty</h2><p>The warranty period is shown on each product page. Keep your invoice, because it is needed for a warranty claim.</p><h2>Problem with an order?</h2><p><a href="#/contact">Contact us</a> with your order number.</p></div>`);
function contact() {
 const r = [["Phone",S.phone],["Address",S.address],["Opening hours",S.hours]].filter(x => x[1]), w = wa("Hello, I have a question.");
 return page("Contact", `<div class="text" style="margin-top:20px">${r.length ? `<table>${r.map(x => `<tr><th scope="row">${x[0]}</th><td>${esc(x[1])}</td></tr>`).join("")}</table>` : w ? "" : "<p>This is a demo shop. The phone number, address and opening hours will appear here.</p>"}${w ? `<p><a class="btn" href="${esc(w)}" target="_blank" rel="noopener">Message on WhatsApp</a></p>` : ""}</div>`);
}
function done() {
 const o = lastOrder; if (!o) return home();
 const visitReq = o.type === "visit", link = wa(o.message);
 return page(o.demo ? (visitReq ? "Demo request complete" : "Demo order complete") : o.saved ? (visitReq ? "Request received" : "Order received") : "One more step", `<div class="text" style="margin-top:18px"><p>Your number is <b>${esc(o.id)}</b>.</p>
 <p>${o.demo ? "This is a demo, so nothing was sent. In the live shop, the details go to the shop by WhatsApp." : o.saved ? "We will contact you to confirm." : "Send the message on WhatsApp so we receive it."}</p>${o.payment === "Bank transfer" ? `<h2>Bank details</h2><p class="pre">${esc(S.bankDetails || "We will send you the bank details.")}</p>` : ""}
 ${link ? `<p><a class="btn" id="wasend" href="${esc(link)}" target="_blank" rel="noopener">Send on WhatsApp</a></p>` : ""}</div>`);
}
function newId(prefix) { return prefix + "-" + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2,5).toUpperCase(); }

async function send(form) {
 const err = form.querySelector(".err"), btn = form.querySelector(".btn"), f = Object.fromEntries(new FormData(form));
 const fail = t => { err.textContent = t; err.hidden = false; btn.disabled = false; };
 err.hidden = true;
 if (!/^(\+?94|0)\d{9}$/.test(f.phone.replace(/[\s-]/g, ""))) return fail("Enter a phone number like 077 123 4567.");
 const demo = S.sampleMode && !S.sheetUrl && !S.whatsapp;
 if (!demo && !S.sheetUrl && !S.whatsapp) return fail("This shop is not taking orders yet. Nothing was sent.");
 btn.disabled = true;
 const type = form.id, o = {type, id: form.dataset.id, ...f, items: type === "order" ? lines().map(l => ({id: l.p.id, qty: l.q})) : []};
 let saved = false;
 if (S.sheetUrl) try {
  const r = await (await fetch(S.sheetUrl, {method: "POST", body: JSON.stringify(o)})).json();
  if (r.error) return fail(r.error);
  saved = r.ok === true;
 } catch {}
 if (!demo && !saved && !S.whatsapp) return fail("We could not send this. Check your connection and try again.");
 const rows = type === "order" ? lines().map(l => `- ${l.p.name} (${l.p.id}) x ${l.q} = ${rs(l.p.price * l.q)}`).concat("Total: " + rs(total()) + " + delivery", "Payment: " + f.payment) : ["Place: " + f.place];
 o.message = [`${type === "order" ? "New order" : "Site visit request"} ${o.id}`, ...rows, "", "Name: " + f.name, "Phone: " + f.phone, "Address: " + f.address, f.note && "Note: " + f.note].filter(x => x !== "" && x).join("\n");
 lastOrder = {...o, saved, demo};
 if ((saved || demo) && type === "order") { cart = {}; save(); }
 location.hash = "#/done";
}

function route() {
 const [path, qs] = (location.hash.slice(1) || "/").split("?"), q = new URLSearchParams(qs), [, a, b] = path.split("/");
 let id = b || ""; try { id = decodeURIComponent(id); } catch {}
 main.innerHTML = ({shop: () => shop(q), p: () => product(id), cart: cartPage, checkout, visit, help, contact, done}[a] || home)();
 document.querySelectorAll("nav a").forEach(e => e.getAttribute("href") === "#/" + a ? e.setAttribute("aria-current", "page") : e.removeAttribute("aria-current"));
 document.title = a && main.querySelector("h1") ? main.querySelector("h1").textContent + " | " + S.name : S.name;
}
addEventListener("hashchange", () => { if (!location.hash.startsWith("#/") && location.hash) return; route(); scrollTo(0,0); main.focus({preventScroll: true}); });
document.addEventListener("click", e => {
 const add = e.target.closest("[data-add]"), qty = e.target.closest("[data-qty]");
 if (e.target.closest(".skip")) { e.preventDefault(); main.focus(); }
 if (add) { const p = find(add.dataset.add), n = cart[p.id] || 0; if (n >= p.stock) return toast("No more in stock"); cart[p.id] = n + 1; save(); toast("Added to cart"); }
 if (qty) { const id = qty.dataset.qty, d = +qty.dataset.d, n = d ? cart[id] + d : 0; if (n < 1) delete cart[id]; else cart[id] = Math.min(n, find(id).stock); save(); route(); ([...document.querySelectorAll("[data-qty]")].find(x => x.dataset.qty === id && x.dataset.d === String(d) && !x.disabled) || main).focus(); }
 if (e.target.id === "wasend" && lastOrder.type === "order") { cart = {}; save(); }
});
document.addEventListener("submit", e => { e.preventDefault(); if (e.target.id !== "filters") send(e.target); });
document.addEventListener("input", e => {
 const f = e.target.closest("#filters"); if (!f) return;
 if (e.target.name === "cat") f.n.value = "";
 const q = new URLSearchParams([...new FormData(f)].filter(x => x[1]));
 history.replaceState(null, "", "#/shop" + (q.toString() ? "?" + q : "")); $("#results").innerHTML = results(q);
});

(async () => {
 $("#brand").textContent = S.name; $("#sample").hidden = !S.sampleMode;
 $("#foot").innerHTML = `<b>${esc(S.name)}</b>${S.phone ? `<span>${esc(S.phone)}</span>` : ""}<a href="#/help">Delivery &amp; warranty</a><a href="#/contact">Contact</a>`;
 let raw = window.PRODUCTS;
 if (S.sheetUrl) { main.innerHTML = '<p class="wrap top">Loading products…</p>'; try { raw = (await (await fetch(S.sheetUrl)).json()).products; if (!Array.isArray(raw)) throw 0; } catch { raw = []; loadError = true; } }
 products = raw.map(p => ({...p, id: String(p.id).trim(), category: String(p.category).trim().toLowerCase(), price: Number(p.price), stock: Math.floor(Number(p.stock)) || 0, featured: p.featured === true || /^(yes|true)$/i.test(p.featured)})).filter(p => p.id && p.name && p.price > 0);
 if (!loadError) for (const id in cart) { const p = find(id), n = Math.min(Math.floor(cart[id]) || 0, p ? p.stock : 0); if (n < 1) delete cart[id]; else cart[id] = n; }
 count(); route();
})();
})();
