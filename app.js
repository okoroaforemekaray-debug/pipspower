const pages = ["home","news","markets","learn","community","profile"];
const labels = {home:"Home",news:"Financial News",markets:"Markets",learn:"Learn",community:"Community",profile:"Profile"};
function showPage(name){
  if(!pages.includes(name)) name="home";
  document.querySelectorAll(".page").forEach(p=>p.classList.toggle("active",p.id==="page-"+name));
  document.querySelectorAll(".nav-item").forEach(b=>b.classList.toggle("active",b.dataset.page===name));
  document.getElementById("breadcrumb").innerHTML = labels[name] + ' <span>/</span> Overview';
  window.scrollTo({top:0,behavior:"smooth"});
}
document.addEventListener("click",e=>{
  const pageBtn=e.target.closest("[data-page]");
  if(pageBtn){showPage(pageBtn.dataset.page);return;}
  const course=e.target.closest("[data-course]");
  if(course){toast(course.dataset.course+" lessons will be added in the next build.");}
  const filter=e.target.closest(".filter");
  if(filter){document.querySelectorAll(".filter").forEach(x=>x.classList.remove("active"));filter.classList.add("active");toast("News categories will connect to live sources in a later update.");}
});
function toast(message){
  const el=document.getElementById("toast");el.textContent=message;el.classList.add("show");
  clearTimeout(window.toastTimer);window.toastTimer=setTimeout(()=>el.classList.remove("show"),2600);
}
if("serviceWorker" in navigator && location.protocol.startsWith("http")){window.addEventListener("load",()=>navigator.serviceWorker.register("sw.js").catch(()=>{}));}
