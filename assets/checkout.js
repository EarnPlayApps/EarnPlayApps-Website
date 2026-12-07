(() => {
  const appSelect=document.getElementById("app-select"), planSelect=document.getElementById("plan-select");
  const total=document.getElementById("invoice-total"), status=document.getElementById("checkout-status");
  const submit=document.getElementById("create-order");
  if(!appSelect||!planSelect)return;
  let catalog=[];
  const money=value=>{if(value==null)return null;const n=Number(String(value).replace(/[^0-9.]/g,""));return Number.isFinite(n)?n:null;};
  const plansFor=app=>(app.plans||[]).map(plan=>{
    const fields=[["monthly",plan.monthly],["yearly",plan.yearly],["lifetime",plan.lifetime]];
    const item=fields.find(([,v])=>v!=null&&money(v)!==null&&money(v)>0);
    return item?{name:plan.name,price:money(item[1]),label:plan.name+" · RM"+money(item[1]).toFixed(2)}:null;
  }).filter(Boolean);
  function updatePlans(){
    const app=catalog.find(x=>x.id===appSelect.value);
    planSelect.innerHTML='<option value="">Pilih pelan</option>';
    if(!app){planSelect.disabled=true;total.textContent="—";return;}
    plansFor(app).forEach((p,i)=>{const o=document.createElement("option");o.value=String(i);o.textContent=p.label;o.dataset.price=p.price;planSelect.appendChild(o);});
    planSelect.disabled=false;updateTotal();
  }
  function updateTotal(){
    const option=planSelect.selectedOptions[0],price=option&&option.dataset.price;
    total.textContent=price?"RM"+Number(price).toFixed(2):"—";
    const app=catalog.find(x=>x.id===appSelect.value);
    status.textContent=app?"Butiran pesanan sedia. Pembayaran menunggu sambungan API TNG Merchant.":"Pilih aplikasi untuk melihat pelan yang tersedia.";
  }
  fetch("apps.json",{cache:"no-store"}).then(r=>{if(!r.ok)throw Error("catalog");return r.json();}).then(data=>{
    catalog=Array.isArray(data)?data:[];
    appSelect.innerHTML='<option value="">Pilih aplikasi</option>';
    catalog.filter(a=>a.status==="Available").forEach(app=>{const o=document.createElement("option");o.value=app.id;o.textContent=app.name;appSelect.appendChild(o);});
    const requested=new URLSearchParams(location.search).get("app");
    if(requested&&catalog.some(a=>a.id===requested&&a.status==="Available"))appSelect.value=requested;
    updatePlans();status.textContent="Katalog dimuatkan. Checkout automatik menunggu sambungan TNG Merchant.";
  }).catch(()=>{appSelect.innerHTML='<option value="">Katalog tidak tersedia</option>';status.textContent="Katalog tidak dapat dimuatkan. Sila cuba semula.";});
  appSelect.addEventListener("change",updatePlans);planSelect.addEventListener("change",updateTotal);
  submit.addEventListener("click",()=>{status.textContent="Pembayaran belum dibuka kerana API TNG Merchant dan webhook belum dikonfigurasikan.";});
})();