const products = [
  { id:1, name:"Laptop", price:999, description:"Thin, powerful laptop.", image:"https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=900&q=60"},
  { id:2, name:"Smartphone", price:699, description:"Sleek smartphone.", image:"https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=900&q=60"},
  { id:3, name:"Headphones", price:199, description:"Comfortable over-ear headphones.", image:"https://images.unsplash.com/photo-1511367461989-f85a21fda167?auto=format&fit=crop&w=900&q=60"}
];

const STORAGE_KEY="shopping_cart_burgundy";
let cart = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");

const productListEl=document.getElementById('product-list');
const cartEl=document.getElementById('cart');
const subtotalEl=document.getElementById('subtotal');
const countEl=document.getElementById('count');
const searchInput=document.getElementById('search');
const toastEl=document.getElementById('toast');
const clearBtn=document.getElementById('clearBtn');
const checkoutBtn=document.getElementById('checkoutBtn');

const fmt=num=>Number(num).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
const save=()=>localStorage.setItem(STORAGE_KEY,JSON.stringify(cart));

const renderProducts=(list=products)=>{
  productListEl.innerHTML=list.map(p=>`
    <article class="product">
      <img src="${p.image}" alt="${p.name}" loading="lazy">
      <h3>${p.name}</h3>
      <div class="desc">${p.description}</div>
      <div class="price">$${fmt(p.price)}</div>
      <div class="controls">
        <button class="btn primary" data-add="${p.id}">➕ Add to Cart</button>
      </div>
    </article>
  `).join('');
  productListEl.querySelectorAll('[data-add]').forEach(btn=>btn.addEventListener('click',()=>addToCart(Number(btn.dataset.add))));
};

const renderCart=()=>{
  if(!cart.length){
    cartEl.innerHTML='<div class="empty">Your cart is empty.</div>';
  }else{
    cartEl.innerHTML=cart.map(item=>`
      <div class="cart-item">
        <div class="left">
          <img src="${item.image}" alt="${item.name}">
          <div>
            <div class="name">${item.name}</div>
            <div class="qty">x${item.qty} • $${fmt(item.price)}</div>
          </div>
        </div>
        <div class="right">
          <div style="font-weight:800;">$${fmt(item.price*item.qty)}</div>
          <div style="display:flex;flex-direction:column;align-items:flex-end;margin-left:8px;">
            <button class="icon-btn" data-plus="${item.id}">+</button>
            <button class="icon-btn" data-minus="${item.id}">−</button>
            <button class="icon-btn" data-remove="${item.id}">🗑</button>
          </div>
        </div>
      </div>
    `).join('');
    cartEl.querySelectorAll('[data-plus]').forEach(b=>b.addEventListener('click',()=>changeQty(Number(b.dataset.plus),1)));
    cartEl.querySelectorAll('[data-minus]').forEach(b=>b.addEventListener('click',()=>changeQty(Number(b.dataset.minus),-1)));
    cartEl.querySelectorAll('[data-remove]').forEach(b=>b.addEventListener('click',()=>removeItem(Number(b.dataset.remove))));
  }
  const total=cart.reduce((s,i)=>s+i.price*i.qty,0);
  const items=cart.reduce((s,i)=>s+i.qty,0);
  subtotalEl.textContent=`$${fmt(total)}`;
  countEl.textContent=`${items}`;
};

const addToCart=id=>{
  const existing=cart.find(i=>i.id===id);
  if(existing) existing.qty+=1;
  else{
    const p=products.find(x=>x.id===id);
    cart.push({...p, qty:1});
  }
  save(); renderCart(); showToast('✅ Product added to cart');
};

const changeQty=(id,delta)=>{
  const item=cart.find(i=>i.id===id);
  if(!item) return;
  item.qty+=delta;
  if(item.qty<=0) cart=cart.filter(i=>i.id!==id);
  save(); renderCart();
};

const removeItem=id=>{ cart=cart.filter(i=>i.id!==id); save(); renderCart(); };
const clearCart=()=>{ if(!cart.length){showToast('Cart is empty'); return;} if(confirm('Clear cart?')){cart=[];save();renderCart(); showToast('Cart cleared');} };
const checkout=()=>{ if(!cart.length){showToast('Cart is empty'); return;} const total=cart.reduce((s,i)=>s+i.price*i.qty,0); alert(`Checkout - Total: $${fmt(total)}\nThank you!`); cart=[]; save(); renderCart(); };

let toastTimer=null;
const showToast=(msg,ms=1400)=>{ clearTimeout(toastTimer); toastEl.textContent=msg; toastEl.classList.add('show'); toastTimer=setTimeout(()=>toastEl.classList.remove('show'),ms); };

searchInput.addEventListener('input', e=>{
  const term=e.target.value.trim().toLowerCase();
  if(!term) return renderProducts();
  const filtered=products.filter(p=>(p.name+p.description).toLowerCase().includes(term));
  renderProducts(filtered);
});

clearBtn.addEventListener('click', clearCart);
checkoutBtn.addEventListener('click', checkout);

renderProducts(); renderCart();
window.addEventListener('beforeunload', save);
