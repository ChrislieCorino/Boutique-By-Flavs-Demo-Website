const PRODUCTS = [
  {id:"flav-01",name:"Amethyst Sculpted Gown",category:"Eveningwear",price:2899,tag:"Statement piece",image:"assets/amethyst-sculpted-gown.png",description:"Luminous purple satin, sculptural volume and gathered detailing create a striking floor-length silhouette.",colour:"Amethyst"},
  {id:"flav-02",name:"Saffron Wrap Set",category:"Contemporary",price:2199,tag:"Effortless elegance",image:"assets/saffron-wrap-set.png",description:"A textured saffron wrap silhouette paired with deep emerald tones for a confident, modern look.",colour:"Saffron"},
  {id:"flav-03",name:"Azure One-Shoulder Gown",category:"Eveningwear",price:2599,tag:"Best dressed",image:"assets/azure-one-shoulder-gown.png",description:"A vibrant blue satin gown with an asymmetric neckline and soft feather-inspired finish.",colour:"Azure blue"},
  {id:"flav-04",name:"Solstice Sheer Cape Set",category:"Resortwear",price:2399,tag:"New season",image:"assets/solstice-cape-set.png",description:"A flowing champagne cape layered over a softly shimmering gold ensemble.",colour:"Champagne"},
  {id:"flav-05",name:"Heritage Mosaic Kimono",category:"Resortwear",price:1999,tag:"Artful detail",image:"assets/heritage-mosaic-kimono.png",description:"A richly patterned kimono-inspired look with vivid blue accents and statement texture.",colour:"Multi"},
  {id:"flav-06",name:"Amethyst Satin Kaftan",category:"Resortwear",price:2299,tag:"Soft glamour",image:"assets/amethyst-satin-kaftan.png",description:"A relaxed satin kaftan with dramatic sleeves and a deep amethyst sheen.",colour:"Deep amethyst"},
  {id:"flav-07",name:"Scarlet & Saffron Duo",category:"Contemporary",price:2799,tag:"Colour story",image:"assets/scarlet-and-saffron-duo.png",description:"A bold two-look styling moment in rich scarlet and golden saffron tones.",colour:"Scarlet & saffron"},
  {id:"flav-08",name:"Heritage Mosaic Statement",category:"Resortwear",price:2099,tag:"Heritage edit",image:"assets/heritage-mosaic-look.png",description:"An expressive printed ensemble with blue borders, intricate pattern and a beautiful flowing shape.",colour:"Blue & rose"},
  {id:"flav-09",name:"Fuchsia Feather Gown",category:"Eveningwear",price:2699,tag:"Party edit",image:"assets/fuchsia-feather-gown.png",description:"A vivid fuchsia one-shoulder gown finished with playful feather-inspired detailing.",colour:"Fuchsia"},
  {id:"flav-10",name:"Scarlet Evening Cape",category:"Eveningwear",price:2499,tag:"Showstopper",image:"assets/scarlet-evening-cape.png",description:"A dramatic scarlet satin look with a fluid cape silhouette for unforgettable entrances.",colour:"Scarlet"}
];

const $ = (selector, root=document) => root.querySelector(selector);
const $$ = (selector, root=document) => [...root.querySelectorAll(selector)];
const money = amount => new Intl.NumberFormat("en-ZA",{style:"currency",currency:"ZAR"}).format(amount);
const safeRead = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };
let cart = safeRead("flavs-cart", []);
let wishlist = safeRead("flavs-wishlist", []);
let activeFilter = "All";
let searchTerm = "";
let selectedProduct = null;
let selectedSize = "M";
let toastTimer;

function persist(){ localStorage.setItem("flavs-cart",JSON.stringify(cart)); localStorage.setItem("flavs-wishlist",JSON.stringify(wishlist)); }
function showToast(message){
  const toast=$("#toast"); toast.textContent=message; toast.classList.add("show");
  clearTimeout(toastTimer); toastTimer=setTimeout(()=>toast.classList.remove("show"),2300);
}
function findProduct(id){return PRODUCTS.find(product=>product.id===id);}
function openOverlayPanel(panel){
  closePanels(false);
  $("#overlay").classList.add("open"); panel.classList.add("open");
  panel.setAttribute("aria-hidden","false"); document.body.classList.add("locked");
}
function closePanels(clearOverlay=true){
  $$(".drawer").forEach(panel=>{panel.classList.remove("open");panel.setAttribute("aria-hidden","true");});
  if(clearOverlay){$("#overlay").classList.remove("open");document.body.classList.remove("locked");}
}
function openModal(id){
  closePanels(false);
  $("#overlay").classList.remove("open");
  const modal=$(id); modal.classList.add("open");modal.setAttribute("aria-hidden","false");document.body.classList.add("locked");
}
function closeModals(){
  $$(".modal").forEach(modal=>{modal.classList.remove("open");modal.setAttribute("aria-hidden","true");});
  document.body.classList.remove("locked");
}
function updateCounts(){
  $("#cartCount").textContent=cart.reduce((sum,item)=>sum+item.qty,0);
  $("#wishCount").textContent=wishlist.length;
}
function renderProducts(){
  let list=PRODUCTS.filter(p=>(activeFilter==="All"||p.category===activeFilter) && (p.name+" "+p.category+" "+p.colour).toLowerCase().includes(searchTerm));
  const sort=$("#sortSelect").value;
  if(sort==="low")list.sort((a,b)=>a.price-b.price);
  if(sort==="high")list.sort((a,b)=>b.price-a.price);
  if(sort==="az")list.sort((a,b)=>a.name.localeCompare(b.name));
  $("#resultCount").textContent=`${list.length} ${list.length===1?"piece":"pieces"} to discover`;
  $("#noResults").hidden=list.length!==0;
  $("#productGrid").innerHTML=list.map(p=>`
    <article class="product-card">
      <div class="product-image">
        <img src="${p.image}" alt="${p.name}" loading="lazy">
        <span class="product-tag">${p.tag}</span>
        <button class="wish ${wishlist.includes(p.id)?"active":""}" data-wish="${p.id}" aria-label="${wishlist.includes(p.id)?"Remove from":"Add to"} wishlist">${wishlist.includes(p.id)?"♥":"♡"}</button>
        <div class="quick-add"><button class="btn" data-view="${p.id}">Discover this piece ↗</button></div>
      </div>
      <div class="product-meta"><div><h3>${p.name}</h3><p>${p.category} · ${p.colour}</p></div><div class="price">${money(p.price)}</div></div>
    </article>`).join("");
}
function toggleWish(id){
  if(wishlist.includes(id)){wishlist=wishlist.filter(item=>item!==id);showToast("Removed from your wishlist");}
  else{wishlist.push(id);showToast("Saved to your wishlist ♡");}
  persist();updateCounts();renderProducts();renderWishlist();
}
function addToCart(id,size="M"){
  const existing=cart.find(item=>item.id===id&&item.size===size);
  if(existing)existing.qty++;
  else cart.push({id,size,qty:1});
  persist();updateCounts();renderCart();showToast("Added to your shopping bag");
}
function changeQty(id,size,delta){
  const item=cart.find(row=>row.id===id&&row.size===size);if(!item)return;
  item.qty+=delta;if(item.qty<=0)cart=cart.filter(row=>row!==item);
  persist();updateCounts();renderCart();renderCheckoutSummary();
}
function removeCartItem(id,size){
  cart=cart.filter(item=>!(item.id===id&&item.size===size));persist();updateCounts();renderCart();renderCheckoutSummary();
}
function cartTotal(){return cart.reduce((sum,item)=>sum+findProduct(item.id).price*item.qty,0);}
function renderCart(){
  const root=$("#cartItems");
  if(!cart.length){root.innerHTML='<div class="empty"><span>✿</span>Your bag is waiting for a little something lovely.<br><br><a class="text-link" href="#shop" id="emptyShop">Explore the collection →</a></div>';}
  else root.innerHTML=cart.map(item=>{const p=findProduct(item.id);return `<div class="cart-item"><img src="${p.image}" alt=""><div><h4>${p.name}</h4><small>Size: ${item.size}</small><div class="item-price">${money(p.price*item.qty)}</div><div class="qty"><button data-qty="-1" data-id="${p.id}" data-size="${item.size}" aria-label="Decrease quantity">−</button><span>${item.qty}</span><button data-qty="1" data-id="${p.id}" data-size="${item.size}" aria-label="Increase quantity">+</button></div><button class="remove" data-remove="${p.id}" data-size="${item.size}">Remove</button></div></div>`;}).join("");
  $("#cartSubtotal").textContent=money(cartTotal());$("#checkoutOpen").disabled=!cart.length;
}
function renderWishlist(){
  const root=$("#wishlistItems");
  if(!wishlist.length){root.innerHTML='<div class="empty"><span>♡</span>Your wishlist is a little garden waiting to grow.<br><br><a class="text-link" href="#shop">Find something lovely →</a></div>';return;}
  root.innerHTML=wishlist.map(id=>{const p=findProduct(id);return `<div class="wishlist-row"><img src="${p.image}" alt=""><div><h4>${p.name}</h4><p>${money(p.price)}</p><button class="small-action" data-wish-add="${id}">Add to bag</button><button class="small-action" data-wish-remove="${id}">Remove</button></div></div>`;}).join("");
}
function showProduct(id){
  selectedProduct=findProduct(id);selectedSize="M";const p=selectedProduct;
  $("#productModalContent").innerHTML=`<div class="product-detail"><img src="${p.image}" alt="${p.name}"><div><div class="eyebrow">${p.category} · ${p.tag}</div><h2>${p.name}</h2><div class="detail-price">${money(p.price)}</div><p>${p.description}</p><div class="detail-colour">Colour story: ${p.colour}</div><span class="size-label">Select a size</span><div class="sizes">${["XS","S","M","L","XL"].map(size=>`<button class="size-btn ${size===selectedSize?"selected":""}" data-size-select="${size}">${size}</button>`).join("")}</div><div class="detail-actions"><button class="btn" id="detailAdd">Add to bag ↗</button><button class="outline-btn" id="detailWish" aria-label="Add to wishlist">♡</button></div><p class="detail-note">A considered piece for your next beautiful moment.</p></div></div>`;
  openModal("#productModal");
}
function renderCheckoutSummary(){
  $("#checkoutLines").innerHTML=cart.map(item=>{const p=findProduct(item.id);return `<div class="summary-product"><span>${p.name} · ${item.size} × ${item.qty}</span><strong>${money(p.price*item.qty)}</strong></div>`;}).join("");
  const delivery=cartTotal()>=3500?0:120;
  $("#deliveryCost").textContent=delivery===0?"Complimentary":money(delivery);
  $("#checkoutTotal").textContent=money(cartTotal()+delivery);
}
function openCheckout(){
  if(!cart.length)return;
  renderCheckoutSummary();closePanels();openModal("#checkoutModal");
}
function showSuccess(name){
  $("#successMessage").textContent=`Thank you, ${name}. Your demo order reference is BF-${Math.floor(100000+Math.random()*900000)}.`;
  openModal("#successModal");
}
function init(){
  $("#year").textContent=new Date().getFullYear();
  renderProducts();renderCart();renderWishlist();updateCounts();
  $("#filters").addEventListener("click",event=>{
    const button=event.target.closest("[data-filter]");if(!button)return;
    activeFilter=button.dataset.filter;$$(".filter").forEach(b=>b.classList.toggle("active",b===button));renderProducts();
  });
  $("#productGrid").addEventListener("click",event=>{
    const wish=event.target.closest("[data-wish]");if(wish){toggleWish(wish.dataset.wish);return;}
    const view=event.target.closest("[data-view]");if(view)showProduct(view.dataset.view);
  });
  $("#productModalContent").addEventListener("click",event=>{
    const size=event.target.closest("[data-size-select]");
    if(size){selectedSize=size.dataset.sizeSelect;$$(".size-btn").forEach(b=>b.classList.toggle("selected",b===size));}
    if(event.target.id==="detailAdd"){addToCart(selectedProduct.id,selectedSize);closeModals();}
    if(event.target.id==="detailWish"){toggleWish(selectedProduct.id);}
  });
  $("#cartOpen").addEventListener("click",()=>{renderCart();openOverlayPanel($("#cartDrawer"));});
  $("#wishlistOpen").addEventListener("click",()=>{renderWishlist();openOverlayPanel($("#wishlistDrawer"));});
  $("#overlay").addEventListener("click",()=>closePanels());
  $$("[data-close]").forEach(button=>button.addEventListener("click",()=>{closePanels();closeModals();}));
  $("#cartItems").addEventListener("click",event=>{
    const qty=event.target.closest("[data-qty]");if(qty){changeQty(qty.dataset.id,qty.dataset.size,Number(qty.dataset.qty));return;}
    const remove=event.target.closest("[data-remove]");if(remove)removeCartItem(remove.dataset.remove,remove.dataset.size);
  });
  $("#wishlistItems").addEventListener("click",event=>{
    const add=event.target.closest("[data-wish-add]");if(add){addToCart(add.dataset.wishAdd);return;}
    const remove=event.target.closest("[data-wish-remove]");if(remove)toggleWish(remove.dataset.wishRemove);
  });
  $("#checkoutOpen").addEventListener("click",openCheckout);
  $("#checkoutForm").addEventListener("submit",event=>{
    event.preventDefault();if(!cart.length)return;
    const form=new FormData(event.currentTarget);const name=(form.get("name")||"").trim();
    if(!name){showToast("Please enter your name");return;}
    const order={name,email:form.get("email"),address:form.get("address"),city:form.get("city"),postal:form.get("postal"),payment:form.get("payment"),items:cart,total:cartTotal()+(cartTotal()>=3500?0:120),createdAt:new Date().toISOString()};
    const history=safeRead("flavs-demo-orders",[]);history.push(order);localStorage.setItem("flavs-demo-orders",JSON.stringify(history));
    cart=[];persist();updateCounts();renderCart();renderCheckoutSummary();event.currentTarget.reset();closeModals();showSuccess(name.split(" ")[0]);
  });
  $("#continueShopping").addEventListener("click",()=>{closeModals();window.location.hash="#shop";});
  $("#searchToggle").addEventListener("click",()=>{$("#searchBar").classList.toggle("show");if($("#searchBar").classList.contains("show"))$("#searchInput").focus();});
  $("#searchInput").addEventListener("input",event=>{searchTerm=event.target.value.toLowerCase().trim();renderProducts();});
  $("#clearSearch").addEventListener("click",()=>{$("#searchInput").value="";searchTerm="";renderProducts();});
  $("#sortSelect").addEventListener("change",renderProducts);
  $("#mobileMenu").addEventListener("click",()=>$("#navLinks").classList.toggle("show"));
  $$("#navLinks a").forEach(a=>a.addEventListener("click",()=>$("#navLinks").classList.remove("show")));
  $("#newsletterForm").addEventListener("submit",event=>{event.preventDefault();const email=$("#newsletterEmail").value.trim();$("#newsletterMessage").textContent=`You're on the list — lovely to have you, ${email}.`;event.currentTarget.reset();});
  $$(".modal").forEach(modal=>modal.addEventListener("click",event=>{if(event.target===modal)closeModals();}));
  document.addEventListener("keydown",event=>{if(event.key==="Escape"){closePanels();closeModals();}});
}
document.addEventListener("DOMContentLoaded",init);
