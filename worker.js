const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{"content-type":"application/json; charset=utf-8","cache-control":"no-store"}});
const id=()=>crypto.randomUUID();
const money=(n)=>Number(n).toFixed(2);
const PRODUCT={ "e-calculator":{name:"Smart Calculator Pro Lifetime",amount:9.90,currency:"MYR"} };
async function rateLimited(req,env,scope,limit,windowSeconds){
 const ip=req.headers.get("CF-Connecting-IP")||"unknown";
 const digest=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(scope+":"+ip));
 const key=Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,"0")).join("");
 const now=Math.floor(Date.now()/1000),start=Math.floor(now/windowSeconds)*windowSeconds;
 await env.DB.prepare("INSERT INTO rate_limits (key,window_start,hits) VALUES (?,?,1) ON CONFLICT(key) DO UPDATE SET hits=CASE WHEN window_start=excluded.window_start THEN hits+1 ELSE 1 END,window_start=excluded.window_start").bind(key,start).run();
 const row=await env.DB.prepare("SELECT hits FROM rate_limits WHERE key=?").bind(key).first();
 return Number(row?.hits||0)>limit;
}

async function admin(request,env){
  const token=request.headers.get("CF-Access-Jwt-Assertion"); if(!token||!env.ACCESS_TEAM_DOMAIN||!env.ACCESS_AUD) return false;
  try{
    const [h,p,s]=token.split("."); const header=JSON.parse(atob(h.replace(/-/g,"+").replace(/_/g,"/"))); const payload=JSON.parse(atob(p.replace(/-/g,"+").replace(/_/g,"/")));
    const issuer="https://"+env.ACCESS_TEAM_DOMAIN;
    if(header.alg!=="RS256"||payload.iss!==issuer||!Array.isArray(payload.aud)||!payload.aud.includes(env.ACCESS_AUD)||payload.exp<Date.now()/1000) return false;
    const jwks=await fetch(issuer+"/cdn-cgi/access/certs").then(r=>r.json());
    const jwk=jwks.keys.find(k=>k.kid===header.kid); if(!jwk) return false;
    const key=await crypto.subtle.importKey("jwk",jwk,{name:"RSASSA-PKCS1-v1_5",hash:"SHA-256"},false,["verify"]);
    const sig=Uint8Array.from(atob(s.replace(/-/g,"+").replace(/_/g,"/")),c=>c.charCodeAt(0));
    return crypto.subtle.verify("RSASSA-PKCS1-v1_5",key,sig,new TextEncoder().encode(h+"."+p));
  }catch{return false}
}
async function requireAdmin(req,env){return await admin(req,env)}
async function handle(req,env){
 const u=new URL(req.url), path=u.pathname;
 if(["POST","PUT","DELETE"].includes(req.method)){const origin=req.headers.get("Origin");if(origin&&origin!==u.origin)return json({error:"Permintaan silang domain tidak dibenarkan."},403);}
 if(path==="/api/health") return json({ok:true,service:"EarnPlayApps Pay",mode:"DuitNow QR · manual admin verification"});
 if(path==="/api/payment/qr"&&(req.method==="GET"||req.method==="HEAD")){const obj=await env.FILES.get("payment/duitnow-qr");if(!obj)return json({error:"QR pembayaran belum dimuat naik oleh admin."},404);return new Response(req.method==="HEAD"?null:obj.body,{headers:{"content-type":obj.httpMetadata?.contentType||"image/png","cache-control":"public, max-age=60"}})}
 if(path==="/api/orders"&&req.method==="POST"){
   if(await rateLimited(req,env,"create-order",5,3600))return json({error:"Terlalu banyak pesanan daripada rangkaian ini. Cuba lagi selepas sejam."},429);
   const length=Number(req.headers.get("content-length")||0);if(length>16*1024)return json({error:"Maklumat pesanan terlalu besar."},413);
   if(!req.headers.get("content-type")?.includes("application/json"))return json({error:"Format permintaan tidak sah."},415);
   const qr=await env.FILES.head("payment/duitnow-qr"); if(!qr)return json({error:"Checkout belum tersedia. QR DuitNow rasmi belum dikonfigurasi."},503);
   let b;try{b=await req.json()}catch{return json({error:"Maklumat pesanan tidak sah."},400)}
   const product=PRODUCT[b.productId]; if(!product)return json({error:"Produk ini belum dibuka untuk pembelian website."},400);
   const email=String(b.email||"").trim().slice(0,180); if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return json({error:"Masukkan e-mel yang sah untuk penerimaan kod Pro."},400);
   const orderId="EPA-"+crypto.randomUUID().replace(/-/g,"").toUpperCase();
   await env.DB.prepare("INSERT INTO orders (id,product_id,product_name,amount,currency,customer_email,status,created_at) VALUES (?,?,?,?,?,?,?,?)").bind(orderId,b.productId,product.name,product.amount,product.currency,email,"PENDING",new Date().toISOString()).run();
   return json({orderId,product:product.name,amount:money(product.amount),currency:"MYR",status:"PENDING",instructions:"Imbas QR DuitNow dan bayar jumlah tepat. Kemudian muat naik resit bersama nombor rujukan transaksi."},201)
 }
 const receiptMatch=path.match(/^\/api\/orders\/([A-Z0-9-]+)\/receipt$/);
 if(receiptMatch&&req.method==="POST"){
   if(await rateLimited(req,env,"upload-receipt",5,600))return json({error:"Terlalu banyak percubaan muat naik resit. Cuba lagi sebentar lagi."},429);
   if(!req.headers.get("content-type")?.toLowerCase().startsWith("multipart/form-data;"))return json({error:"Format muat naik resit tidak sah."},415);
   const length=Number(req.headers.get("content-length")||0); if(length>6*1024*1024)return json({error:"Saiz permintaan terlalu besar."},413);
   const order=await env.DB.prepare("SELECT id,status FROM orders WHERE id=?").bind(receiptMatch[1]).first(); if(!order)return json({error:"Pesanan tidak ditemui."},404); if(order.status!=="PENDING")return json({error:"Pesanan ini tidak menerima resit baharu."},409);
   const form=await req.formData(), file=form.get("receipt"), ref=String(form.get("transactionRef")||"").trim().slice(0,100);
   if(!ref||!(file instanceof File)||file.size<1||file.size>5*1024*1024)return json({error:"Resit mesti JPG, PNG, WebP atau PDF (maksimum 5 MB) dan nombor rujukan wajib diisi."},400);
   const bytes=await file.arrayBuffer(), b=new Uint8Array(bytes), type=file.type;
   const isJpeg=b.length>3&&b[0]===0xff&&b[1]===0xd8&&b[2]===0xff;
   const isPng=b.length>8&&b[0]===0x89&&b[1]===0x50&&b[2]===0x4e&&b[3]===0x47&&b[4]===0x0d&&b[5]===0x0a&&b[6]===0x1a&&b[7]===0x0a;
   const isWebp=b.length>12&&String.fromCharCode(...b.slice(0,4))==="RIFF"&&String.fromCharCode(...b.slice(8,12))==="WEBP";
   const isPdf=b.length>5&&String.fromCharCode(...b.slice(0,5))==="%PDF-";
   const actual=isJpeg?"image/jpeg":isPng?"image/png":isWebp?"image/webp":isPdf?"application/pdf":"";
   if(!actual||type!==actual)return json({error:"Kandungan fail tidak sepadan dengan format resit yang dibenarkan."},400);
   const key="receipts/"+order.id+"/"+id(); await env.FILES.put(key,bytes,{httpMetadata:{contentType:actual}});
   const saved=await env.DB.prepare("UPDATE orders SET receipt_key=?,transaction_ref=?,status='REVIEW',updated_at=? WHERE id=? AND status='PENDING'").bind(key,ref,new Date().toISOString(),order.id).run();
   if(!saved.meta?.changes){await env.FILES.delete(key);return json({error:"Pesanan telah dikemas kini. Muat semula status pesanan."},409)}
   return json({ok:true,status:"REVIEW",message:"Resit diterima untuk semakan. Ini belum bermaksud bayaran disahkan."})
 }
 const orderMatch=path.match(/^\/api\/orders\/([A-Z0-9-]+)$/);
 if(orderMatch&&req.method==="GET"){if(await rateLimited(req,env,"order-status",30,60))return json({error:"Terlalu banyak semakan status. Cuba lagi sebentar lagi."},429);const o=await env.DB.prepare("SELECT id,product_name,amount,currency,status,created_at,updated_at FROM orders WHERE id=?").bind(orderMatch[1]).first();return o?json(o):json({error:"Pesanan tidak ditemui."},404)}
 if(path==="/api/redeem"&&req.method==="POST"){
   if(await rateLimited(req,env,"redeem-code",5,600))return json({error:"Terlalu banyak percubaan kod. Cuba lagi kemudian."},429);
   const length=Number(req.headers.get("content-length")||0);if(length>4096)return json({error:"Permintaan terlalu besar."},413);
   if(!req.headers.get("content-type")?.includes("application/json"))return json({error:"Format permintaan tidak sah."},415);
   let b;try{b=await req.json()}catch{return json({error:"Maklumat kod tidak sah."},400)}
   const code=String(b.code||"").trim().toUpperCase(),device=String(b.deviceId||"").trim();
   if(!/^EPA-PRO-[A-F0-9]{16}$/.test(code)||!/^[0-9a-fA-F-]{36}$/.test(device))return json({error:"Kod atau peranti tidak sah."},400);
   const digest=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(device));
   const deviceHash=Array.from(new Uint8Array(digest),x=>x.toString(16).padStart(2,"0")).join("");
   const order=await env.DB.prepare("SELECT id,status,redeemed_device_hash FROM orders WHERE activation_code=?").bind(code).first();
   if(!order||order.status!=="PAID")return json({error:"Kod tidak sah atau belum diluluskan."},404);
   if(order.redeemed_device_hash&&order.redeemed_device_hash!==deviceHash)return json({error:"Kod ini telah digunakan pada peranti lain. Hubungi sokongan EarnPlayApps."},409);
   const now=new Date().toISOString();
   const saved=await env.DB.prepare("UPDATE orders SET redeemed_device_hash=COALESCE(redeemed_device_hash,?),redeemed_at=COALESCE(redeemed_at,?),updated_at=? WHERE id=? AND status='PAID' AND (redeemed_device_hash IS NULL OR redeemed_device_hash=?)").bind(deviceHash,now,now,order.id,deviceHash).run();
   if(!saved.meta?.changes)return json({error:"Kod telah ditebus pada peranti lain."},409);
   return json({ok:true,status:"ACTIVE",message:"Smart Calculator Pro Lifetime berjaya diaktifkan pada peranti ini."});
 }
 if(path.startsWith("/api/admin/")){
   if(!await requireAdmin(req,env))return json({error:"Akses admin tidak dibenarkan. Log masuk melalui Cloudflare Access."},401);
   if(path==="/api/admin/orders"&&req.method==="GET"){const {results}=await env.DB.prepare("SELECT id,product_id,product_name,amount,currency,customer_email,status,transaction_ref,receipt_key,activation_code,created_at FROM orders ORDER BY created_at DESC LIMIT 200").all();return json({orders:results})}
   const act=path.match(/^\/api\/admin\/orders\/([A-Z0-9-]+)\/(approve|reject)$/);
   if(act&&req.method==="POST"){
     const [_,oid,decision]=act; const o=await env.DB.prepare("SELECT * FROM orders WHERE id=?").bind(oid).first(); if(!o)return json({error:"Pesanan tidak ditemui."},404); if(!["PENDING","REVIEW"].includes(o.status))return json({error:"Status pesanan tidak boleh diubah."},409);
     if(decision==="approve"){if(o.status!=="REVIEW"||!o.receipt_key||!o.transaction_ref)return json({error:"Luluskan hanya selepas resit dan rujukan transaksi diterima serta duit disahkan dalam akaun penerima."},409);const code="EPA-PRO-"+crypto.randomUUID().replace(/-/g,"").slice(0,16).toUpperCase();const result=await env.DB.prepare("UPDATE orders SET status='PAID',activation_code=?,updated_at=? WHERE id=? AND status='REVIEW' AND receipt_key IS NOT NULL AND transaction_ref IS NOT NULL").bind(code,new Date().toISOString(),oid).run();if(!result.meta?.changes)return json({error:"Pesanan telah berubah. Muat semula senarai sebelum membuat tindakan."},409);return json({ok:true,status:"PAID",activationCode:code,notice:"Bayaran telah disahkan oleh admin. Hantar kod Lifetime ini kepada pelanggan untuk ditebus dalam versi Smart Calculator yang menyokong kod website."})}
     const result=await env.DB.prepare("UPDATE orders SET status='REJECTED',updated_at=? WHERE id=? AND status IN ('PENDING','REVIEW')").bind(new Date().toISOString(),oid).run();if(!result.meta?.changes)return json({error:"Pesanan telah berubah. Muat semula senarai sebelum membuat tindakan."},409);return json({ok:true,status:"REJECTED"})
   }
   if(path==="/api/admin/qr"&&req.method==="PUT"){const f=await req.formData(),file=f.get("qr");if(!(file instanceof File)||file.size<1||file.size>3*1024*1024||!["image/png","image/jpeg","image/webp"].includes(file.type))return json({error:"Muat naik QR PNG/JPG/WebP, maksimum 3 MB."},400);const bytes=new Uint8Array(await file.arrayBuffer());const jpeg=bytes.length>3&&bytes[0]===0xff&&bytes[1]===0xd8&&bytes[2]===0xff;const png=bytes.length>8&&bytes[0]===0x89&&bytes[1]===0x50&&bytes[2]===0x4e&&bytes[3]===0x47&&bytes[4]===0x0d&&bytes[5]===0x0a&&bytes[6]===0x1a&&bytes[7]===0x0a;const webp=bytes.length>12&&String.fromCharCode(...bytes.slice(0,4))==="RIFF"&&String.fromCharCode(...bytes.slice(8,12))==="WEBP";const actual=jpeg?"image/jpeg":png?"image/png":webp?"image/webp":"";if(!actual||actual!==file.type)return json({error:"Kandungan fail QR tidak sepadan dengan format imej yang dibenarkan."},400);await env.FILES.put("payment/duitnow-qr",bytes,{httpMetadata:{contentType:actual}});return json({ok:true,message:"QR DuitNow disimpan."})}
   if(path.startsWith("/api/admin/receipt/")&&req.method==="GET"){const key=decodeURIComponent(path.slice("/api/admin/receipt/".length));if(!key.startsWith("receipts/"))return json({error:"Not found"},404);const obj=await env.FILES.get(key);return obj?new Response(obj.body,{headers:{"content-type":obj.httpMetadata?.contentType||"application/octet-stream","cache-control":"no-store"}}):json({error:"Resit tidak ditemui."},404)}
 }
 return env.ASSETS.fetch(req);
}
export default {async fetch(request,env){try{return await handle(request,env)}catch(e){return json({error:"Ralat sistem. Sila cuba semula."},500)}}};
