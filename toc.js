// Sommaire des pages de lecture : met en évidence la section en cours.
(()=>{
const links=[...document.querySelectorAll("aside a[href^='#']")],secs=links.map(a=>document.getElementById(a.hash.slice(1)));
if(!links.length)return;
let pinned=links.findIndex(a=>a.hash===location.hash);
function update(){
  let i=pinned;
  if(i<0){
    // Ligne de lecture : en haut de l'écran, puis elle descend en fin de page pour atteindre les dernières sections.
    const base=Math.min(innerHeight*.35,260),rest=document.documentElement.scrollHeight-innerHeight-scrollY;
    const line=base+Math.max(0,innerHeight-base-rest);
    i=0;secs.forEach((s,k)=>{if(s.getBoundingClientRect().top<=line)i=k});
  }
  links.forEach((a,k)=>{a.classList.toggle("on",k===i);k===i?a.setAttribute("aria-current","location"):a.removeAttribute("aria-current")});
}
// Après un clic dans le sommaire, la section choisie reste allumée jusqu'au prochain défilement manuel.
["wheel","touchstart","keydown","mousedown"].forEach(e=>addEventListener(e,()=>{pinned=-1},{passive:true}));
links.forEach((a,k)=>a.addEventListener("click",()=>{pinned=k;update()}));
addEventListener("scroll",update,{passive:true});addEventListener("resize",update);update();
})();
