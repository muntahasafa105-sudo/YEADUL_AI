// Small UI helpers
document.addEventListener("DOMContentLoaded",()=>{
  const name=Store.get("profileName","Yeadul");
  document.getElementById("sideName").textContent=name;
  document.getElementById("modelBadge").textContent=Store.get("model","Gemini").replace("gemini-","");
});
