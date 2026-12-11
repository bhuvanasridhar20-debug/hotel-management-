const rooms=[
 {id:"deluxe",name:"Deluxe Room",price:4500,img:"images/room1.jpg",desc:"King bed, garden view, free breakfast."},
 {id:"suite",name:"Luxury Suite",price:9000,img:"images/room2.jpg",desc:"Living area, city view, private lounge access."},
 {id:"standard",name:"Standard Room",price:2800,img:"images/room3.jpg",desc:"Twin beds, modern design, great value."}];
const $=id=>document.getElementById(id);
const money=n=>"₹"+n.toLocaleString("en-IN");
let bookings=JSON.parse(localStorage.getItem("bookings")||"[]");
const save=()=>localStorage.setItem("bookings",JSON.stringify(bookings));

// Rooms + booking select
$("roomCards").innerHTML=rooms.map(r=>`<div class="card reveal"><img src="${r.img}" alt="${r.name}"><div><h3>${r.name}</h3><p class="price">${money(r.price)} / night</p><p>${r.desc}</p><button class="btn" onclick="pick('${r.id}')">Book Now</button></div></div>`).join("");
$("room").innerHTML='<option value="">Select room</option>'+rooms.map(r=>`<option value="${r.id}">${r.name} - ${money(r.price)}</option>`).join("");
function pick(id){$("room").value=id;calc();$("booking").scrollIntoView()}

// Dates
const today=new Date().toISOString().split("T")[0];
$("checkin").min=today;$("checkout").min=today;
const nights=()=>{const a=new Date($("checkin").value),b=new Date($("checkout").value);return Math.round((b-a)/864e5)};
function calc(){const r=rooms.find(x=>x.id===$("room").value);const n=nights();$("total").textContent=r&&n>0?`Total: ${money(r.price*n)} (${n} night${n>1?"s":""})`:"Total: ₹0"}
["room","checkin","checkout"].forEach(i=>$(i).addEventListener("change",()=>{if(i==="checkin")$("checkout").min=$("checkin").value;calc()}));

$("bookingForm").addEventListener("submit",e=>{
 e.preventDefault();const err=$("formError");
 const name=$("name").value.trim(),email=$("email").value.trim(),phone=$("phone").value.trim();
 if(!name||!email||!phone||!$("room").value||!$("checkin").value||!$("checkout").value)return err.textContent="Please fill all fields.";
 if(!/^\S+@\S+\.\S+$/.test(email))return err.textContent="Please enter a valid email.";
 if(!/^[0-9+\s-]{10,}$/.test(phone))return err.textContent="Please enter a valid phone number.";
 if(nights()<=0)return err.textContent="Check-out must be after check-in.";
 err.textContent="";const r=rooms.find(x=>x.id===$("room").value);
 bookings.unshift({id:"BK"+Date.now().toString().slice(-5),name,email,phone,room:r.name,checkin:$("checkin").value,checkout:$("checkout").value,guests:$("guests").value,total:r.price*nights(),status:"Confirmed"});
 save();render();e.target.reset();calc();toast("Booking confirmed! 🎉");$("manage").scrollIntoView();
});

// Management table
const colors={Confirmed:"#e3f0ff;color:#1e5fa8","Checked-in":"#e2f6e9;color:#1d7a43","Checked-out":"#eee;color:#555",Cancelled:"#fde3e1;color:#b23a2c"};
function render(){
 const q=$("search").value.toLowerCase(),f=$("filter").value;
 const list=bookings.filter(b=>b.name.toLowerCase().includes(q)&&(f==="all"||b.status===f));
 $("empty").style.display=list.length?"none":"block";
 $("bookingRows").innerHTML=list.map(b=>`<tr><td>${b.id}</td><td>${esc(b.name)}<br><small>${esc(b.phone)}</small></td><td>${b.room}</td><td>${b.checkin} → ${b.checkout}</td><td>${money(b.total)}</td>
 <td><span class="badge" style="background:${colors[b.status]}">${b.status}</span></td>
 <td><select onchange="setStatus('${b.id}',this.value)">${Object.keys(colors).map(s=>`<option ${s===b.status?"selected":""}>${s}</option>`).join("")}</select> <button class="del" onclick="del('${b.id}')">Delete</button></td></tr>`).join("");
}
const esc=s=>s.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function setStatus(id,s){bookings.find(b=>b.id===id).status=s;save();render();toast("Status updated")}
function del(id){if(confirm("Delete this booking?")){bookings=bookings.filter(b=>b.id!==id);save();render();toast("Booking deleted")}}
$("search").addEventListener("input",render);$("filter").addEventListener("change",render);render();

// Contact
$("contactForm").addEventListener("submit",e=>{e.preventDefault();e.target.reset();toast("Thank you! We will contact you soon.")});

// UI extras
function toast(m){const t=$("toast");t.textContent=m;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2500)}
window.addEventListener("scroll",()=>$("nav").classList.toggle("scrolled",scrollY>60));
$("menuBtn").onclick=()=>$("menu").classList.toggle("open");
document.querySelectorAll("#menu a").forEach(a=>a.onclick=()=>$("menu").classList.remove("open"));
document.querySelectorAll(".gallery img").forEach(i=>i.onclick=()=>{$("lightImg").src=i.src;$("lightbox").classList.add("show")});
$("lightbox").onclick=()=>$("lightbox").classList.remove("show");
document.querySelectorAll(".section h2,.amenities div,.gallery img").forEach(el=>el.classList.add("reveal"));
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("visible");io.unobserve(e.target)}}),{threshold:.15});
document.querySelectorAll(".reveal").forEach(el=>io.observe(el));
const so=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;document.querySelectorAll("[data-count]").forEach(el=>{const end=+el.dataset.count;let n=0;const st=Math.ceil(end/60);const t=setInterval(()=>{n=Math.min(end,n+st);el.textContent=n.toLocaleString();if(n>=end)clearInterval(t)},25)});so.disconnect()}));
so.observe(document.querySelector(".stats"));
