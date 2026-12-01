const THEMES = [
  ["neon-blue","Neon Blue","#28a9ff"],["cyber-purple","Cyber Purple","#b66cff"],
  ["neon-green","Neon Green","#39f58a"],["laser-pink","Laser Pink","#ff55bd"],
  ["electric-cyan","Electric Cyan","#00eaff"],["neon-red","Neon Red","#ff475f"],
  ["cyber-orange","Cyber Orange","#ff9d35"],["galaxy-violet","Galaxy Violet","#8d72ff"],
  ["toxic-lime","Toxic Lime","#c9ff3d"],["neon-rainbow","Neon Rainbow","#52e6ff"]
];
const Store = {
  get(k, fallback=null){try{const v=localStorage.getItem("yeadul_"+k);return v===null?fallback:JSON.parse(v)}catch{return fallback}},
  set(k,v){try{localStorage.setItem("yeadul_"+k,JSON.stringify(v))}catch(e){console.warn(e)}}
};
function applyTheme(name){const safe=THEMES.some(t=>t[0]===name)?name:"neon-blue";document.body.dataset.theme=safe;Store.set("theme",safe);renderThemes()}
function renderThemes(){
  const grid=document.getElementById("themeGrid");if(!grid)return;
  const current=document.body.dataset.theme;
  grid.innerHTML=THEMES.map(t=>`<button class="theme-option ${current===t[0]?"selected":""}" data-theme="${t[0]}"><span class="theme-swatch" style="background:${t[2]};color:${t[2]}"></span><span>${t[1]}</span>${current===t[0]?'<span class="check">✓</span>':""}</button>`).join("");
  grid.querySelectorAll("[data-theme]").forEach(b=>b.addEventListener("click",()=>applyTheme(b.dataset.theme)));
}
function toast(msg){const el=document.getElementById("toast");el.textContent=msg;el.classList.add("show");clearTimeout(window._toastTimer);window._toastTimer=setTimeout(()=>el.classList.remove("show"),2300)}
function openSettings(){document.getElementById("settingsPanel").classList.add("open");document.getElementById("overlay").classList.add("show");document.getElementById("settingsPanel").setAttribute("aria-hidden","false")}
function closeSettings(){document.getElementById("settingsPanel").classList.remove("open");document.getElementById("overlay").classList.remove("show");document.getElementById("settingsPanel").setAttribute("aria-hidden","true")}
function initSettings(){
  applyTheme(Store.get("theme","neon-blue"));renderThemes();
  document.getElementById("nameInput").value=Store.get("profileName","Yeadul");
  document.getElementById("serverUrl").value=Store.get("serverUrl","http://localhost:3000");
  document.getElementById("languageSelect").value=Store.get("language","auto");
  document.getElementById("modelSelect").value=Store.get("model","gemini-2.5-flash");
  const avatar=Store.get("avatar","");setAvatar(avatar);
  document.getElementById("openSettings").onclick=openSettings;document.getElementById("topSettings").onclick=openSettings;
  document.getElementById("closeSettings").onclick=closeSettings;document.getElementById("overlay").onclick=closeSettings;
  document.getElementById("saveProfile").onclick=()=>{const n=document.getElementById("nameInput").value.trim()||"Yeadul";Store.set("profileName",n);document.getElementById("sideName").textContent=n;toast("প্রোফাইল সেভ হয়েছে")};
  document.getElementById("avatarInput").onchange=e=>{const f=e.target.files[0];if(!f)return;if(f.size>2*1024*1024){toast("ছবির সাইজ ২ MB-এর কম রাখুন");return}const r=new FileReader();r.onload=()=>{Store.set("avatar",r.result);setAvatar(r.result);toast("প্রোফাইল ছবি আপডেট হয়েছে")};r.readAsDataURL(f)};
  document.getElementById("saveApiSettings").onclick=()=>{Store.set("serverUrl",document.getElementById("serverUrl").value.trim().replace(/\/$/,""));Store.set("model",document.getElementById("modelSelect").value);Store.set("language",document.getElementById("languageSelect").value);toast("API Settings সেভ হয়েছে")};
  document.getElementById("loadModels").onclick=loadModels;
  document.getElementById("clearHistory").onclick=()=>{if(confirm("সব Chat History মুছে ফেলতে চাও?")){Store.set("chats",[]);if(window.refreshHistory)window.refreshHistory();toast("সব History মুছে ফেলা হয়েছে")}};
  document.getElementById("openProfile").onclick=openSettings;
}
function setAvatar(src){const fallback='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"><rect width="100" height="100" rx="50" fill="#14243a"/><text x="50" y="63" text-anchor="middle" font-size="43" fill="#55baff">Y</text></svg>');document.getElementById("sideAvatar").src=src||fallback;document.getElementById("profilePreview").src=src||fallback}
async function loadModels(){
  const url=(document.getElementById("serverUrl").value.trim()||"http://localhost:3000").replace(/\/$/,"");
  const status=document.getElementById("modelStatus");
  status.textContent="সার্ভার থেকে মডেল খোঁজা হচ্ছে...";
  try{
    const r=await fetch(url+"/api/models");
    const d=await r.json();
    if(!r.ok)throw new Error(d.error||"মডেল পাওয়া যায়নি");
    const sel=document.getElementById("modelSelect");
    sel.innerHTML=d.models.map(m=>`<option value="${m}">${m}</option>`).join("");
    const saved=Store.get("model","gemini-2.5-flash");
    if(d.models.includes(saved))sel.value=saved;
    status.textContent=`${d.models.length}টি মডেল পাওয়া গেছে।`;
    toast("মডেল লোড হয়েছে");
  }catch(e){status.textContent="মডেল লোড হয়নি: "+e.message;toast("Backend চালু আছে কি না পরীক্ষা করুন")}
}

document.addEventListener("DOMContentLoaded",initSettings);
