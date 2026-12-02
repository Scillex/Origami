// Choix du style : Studio (vitrine, par défaut), Kawaii, Day & Night (suit le réglage clair/sombre de l'appareil). Mémorisé dans le navigateur.
(()=>{
const THEMES=[["studio","Studio"],["kawaii","Kawaii"],["daynight","Day & Night"]],root=document.documentElement;
const read=()=>{try{return localStorage.getItem("style")}catch(e){return null}};
const apply=t=>{if(t==="light"||t==="dark")t="daynight";root.dataset.theme=THEMES.some(x=>x[0]===t)?t:"studio"};
apply(read());
document.addEventListener("DOMContentLoaded",()=>{
  const box=document.createElement("div");box.className="themes";box.setAttribute("role","group");box.setAttribute("aria-label","Site style");
  const mark=()=>box.querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.t===root.dataset.theme));
  THEMES.forEach(([id,label])=>{
    const b=document.createElement("button");b.type="button";b.dataset.t=id;b.title=label+" style";b.setAttribute("aria-label",label+" style");
    b.onclick=()=>{apply(id);try{localStorage.setItem("style",id)}catch(e){}mark()};box.append(b)});
  document.body.append(box);mark();
  // Petit visage sur les pliages, visible seulement en style kawaii.
  document.querySelectorAll("svg.fold").forEach(s=>s.insertAdjacentHTML("beforeend",
    '<g class="kface"><circle cx="46" cy="47" r="3.2" fill="#14213d"/><circle cx="66" cy="47" r="3.2" fill="#14213d"/><path d="M51 53q5 6 10 0" fill="none" stroke="#14213d" stroke-width="2" stroke-linecap="round"/><ellipse cx="40" cy="55" rx="4.5" ry="2.8" fill="#ef4f6b" opacity=".55"/><ellipse cx="72" cy="55" rx="4.5" ry="2.8" fill="#ef4f6b" opacity=".55"/></g>'));
});
window.addEventListener("pageshow",()=>{apply(read());document.querySelectorAll(".themes button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.t===root.dataset.theme))});
})();
