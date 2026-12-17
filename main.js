/* MISKUN — public portfolio interactions; uses the existing /api/projects and /api/messages contracts. */
(function(){
 'use strict';
 var $=function(s,r){return (r||document).querySelector(s)};
 var grid=$('#projects-grid'), projects=[];
 function esc(s){return MK.esc(String(s||''))}
 function safe(s){return MK.safeUrl(s)}
 var artIndex=0;
 function projectArtwork(p){
  if(/miskun\s*electronics/i.test(String(p.name||""))){
   return '<img class="products-reference-image" src="products-showcase.png" alt="MISKUN project showcase with laptop, smartphone, earbuds and headphones" loading="lazy">';
  }
  var id='miskun-project-art-'+(++artIndex);
  return '<svg class="art" viewBox="0 0 900 520" role="img" aria-label="'+esc(p.name)+' project artwork" xmlns="http://www.w3.org/2000/svg">'+
   '<defs><linearGradient id="'+id+'bg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff5e9"/><stop offset=".55" stop-color="#dff2fb"/><stop offset="1" stop-color="#c9874e"/></linearGradient><linearGradient id="'+id+'metal" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff"/><stop offset=".28" stop-color="#b9ddec"/><stop offset=".58" stop-color="#f9e8d7"/><stop offset="1" stop-color="#8ed0f4"/></linearGradient><linearGradient id="'+id+'brown" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#9b6136"/><stop offset="1" stop-color="#482713"/></linearGradient><filter id="'+id+'shadow" x="-30%" y="-30%" width="160%" height="170%"><feGaussianBlur stdDeviation="18"/></filter></defs>'+
   '<rect width="900" height="520" fill="url(#'+id+'bg)"/><ellipse cx="470" cy="420" rx="350" ry="52" fill="#482713" opacity=".18" filter="url(#'+id+'shadow)"/>'+
   '<ellipse cx="490" cy="370" rx="355" ry="92" fill="none" stroke="#fff" stroke-width="30" opacity=".72"/><ellipse cx="490" cy="370" rx="355" ry="92" fill="none" stroke="#8ed0f4" stroke-width="13" opacity=".95"/><ellipse cx="490" cy="370" rx="315" ry="64" fill="none" stroke="#c9874e" stroke-width="8" opacity=".9"/>'+
   '<g transform="translate(170 125) rotate(-5 180 120)"><rect x="20" y="0" width="310" height="220" rx="18" fill="url(#'+id+'metal)" stroke="#fff" stroke-width="8"/><rect x="34" y="14" width="282" height="190" rx="9" fill="#482713"/><rect x="48" y="28" width="254" height="162" rx="5" fill="#dff2fb"/><path d="M48 158 130 78l52 47 53-62 67 64v63H48Z" fill="#8ed0f4"/><path d="m48 158 82-80 52 47 53-62 67 64v63H48Z" fill="#c9874e" opacity=".75"/><path d="M0 222h350l-30 22H32Z" fill="url(#'+id+'metal)" stroke="#fff" stroke-width="5"/></g>'+
   '<g transform="translate(500 80) rotate(5 90 160)"><rect x="0" y="0" width="165" height="300" rx="27" fill="url(#'+id+'metal)" stroke="#fff" stroke-width="8"/><rect x="11" y="14" width="143" height="272" rx="19" fill="url(#'+id+'brown)"/><circle cx="83" cy="150" r="58" fill="none" stroke="#8ed0f4" stroke-width="8"/><circle cx="83" cy="150" r="39" fill="none" stroke="#f6dfc7" stroke-width="5"/><circle cx="83" cy="150" r="12" fill="#c9874e"/></g>'+
   '<g transform="translate(690 180)"><path d="M10 110V72a78 78 0 0 1 156 0v38" fill="none" stroke="#482713" stroke-width="22" stroke-linecap="round"/><rect x="0" y="90" width="40" height="100" rx="18" fill="url(#'+id+'metal)" stroke="#482713" stroke-width="7"/><rect x="136" y="90" width="40" height="100" rx="18" fill="url(#'+id+'metal)" stroke="#482713" stroke-width="7"/></g>'+
   '<circle cx="130" cy="100" r="20" fill="#fff" opacity=".75"/><circle cx="760" cy="80" r="30" fill="url(#'+id+'metal)" stroke="#fff" stroke-width="5"/><text x="54" y="470" fill="#482713" font-family="Manrope,Arial,sans-serif" font-size="30" font-weight="800" letter-spacing="5">'+esc(p.name)+'</text></svg>';
 }
 function card(p){
  var status=p.status||'LIVE PRODUCTION', cls=status==='IN DEVELOPMENT'?'dev':status==='ARCHIVED'?'archived':'';
  var chips=(p.technologies||[]).slice(0,5).map(function(t){return '<span>'+esc(t)+'</span>'}).join('');
  var url=safe(p.liveUrl), title=esc(p.name);
  return '<article class="project-card"><div class="project-body"><div class="project-meta"><span>'+esc(p.category||'WEB PROJECT')+'</span><span class="status-pill '+cls+'">'+esc(status)+'</span></div><span class="project-overline">MY PROJECTS</span><h3>'+title+'</h3><p>'+esc(p.summary||p.description||'A MISKUN digital project.')+'</p><div class="tech-list">'+chips+'</div><div class="project-actions">'+(url!=='#'?'<a class="open-link" href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">View Projects <span>→</span></a>':'<a class="details-link" href="project.html?id='+encodeURIComponent(p.id)+'">View details →</a>')+(url!=='#'?'<a class="details-link" href="project.html?id='+encodeURIComponent(p.id)+'">Project details</a>':'')+'</div></div><div class="project-art"><div class="project-name-art">'+title+'</div>'+projectArtwork(p)+'</div></article>';
 }
 function renderProjects(){
  if(!grid)return;
  $('#project-count').textContent=String(projects.length).padStart(2,'0');
  if(!projects.length){grid.innerHTML='<div class="empty-state">No published projects are available right now.</div>';return;}
  grid.innerHTML=projects.map(card).join('');
 }
 function renderAnalysis(){
  var counts={'LIVE PRODUCTION':0,'IN DEVELOPMENT':0,'ARCHIVED':0};
  projects.forEach(function(p){var s=p.status||'LIVE PRODUCTION';if(counts[s]!==undefined)counts[s]++;});
  $('#metric-total').textContent=projects.length;$('#metric-live').textContent=counts['LIVE PRODUCTION'];$('#metric-dev').textContent=counts['IN DEVELOPMENT'];$('#metric-archived').textContent=counts.ARCHIVED;
  var bars=$('#status-bars'), total=projects.length;
  var rows=[['Live production',counts['LIVE PRODUCTION']],['In development',counts['IN DEVELOPMENT']],['Archived',counts.ARCHIVED]];
  bars.innerHTML=rows.map(function(r){var pct=total?Math.round(r[1]/total*100):0;return '<div class="bar-row"><span>'+r[0]+'</span><div class="bar-track"><div class="bar-fill" style="width:'+pct+'%"></div></div><b>'+r[1]+'</b></div>'}).join('');
  $('#analysis-updated').textContent='Updated '+new Date().toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'});
 }
 function initNavigation(){
  var toggle=$('#menu-toggle'),nav=$('#main-nav');
  if(toggle&&nav){toggle.addEventListener('click',function(){var open=nav.classList.toggle('open');toggle.setAttribute('aria-expanded',String(open));});
  nav.querySelectorAll('a').forEach(function(a){a.addEventListener('click',function(){nav.classList.remove('open');toggle.setAttribute('aria-expanded','false')})});}
  var links=[].slice.call(document.querySelectorAll('.nav-link,.rail-link[href^="#"],.orbit-node[href^="#"]'));
  if('IntersectionObserver' in window){var io=new IntersectionObserver(function(entries){entries.forEach(function(e){if(e.isIntersecting){links.forEach(function(a){a.classList.toggle('active',a.getAttribute('href')==='#'+e.target.id)})}})},{rootMargin:'-35% 0px -55% 0px'});['home','products','support','workshops','analysis','contact'].forEach(function(id){var el=document.getElementById(id);if(el)io.observe(el)})}
 }
 // The public Admin item is intentionally inert until the server verifies the owner's access code.
 function initAdminAccess(){
  var rail=$('.dashboard-rail'); if(!rail || rail.querySelector('[data-owner-admin]')) return;
  var link=document.createElement('a'); link.className='rail-link'; link.href='#admin'; link.textContent='Admin';
  link.setAttribute('data-owner-admin',''); link.setAttribute('aria-label','Owner admin access');
  rail.appendChild(link);
  link.addEventListener('click',async function(e){
   e.preventDefault();
   var code=window.prompt('Enter owner access code');
   if(code===null || !code.trim()) return;
   try{
    var response=await fetch('/api/owner/unlock',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({code:code.trim()})});
    var result=await response.json().catch(function(){return {};});
    if(!response.ok) throw new Error(result.error||'Access denied.');
    window.location.href='login.html';
   }catch(err){window.alert(err.message||'Access denied.');}
  });
 }
 function initContact(){
  var form=$('#contact-form');if(!form)return;
  form.addEventListener('submit',async function(e){e.preventDefault();var data=new FormData(form),status=$('#contact-status'),button=$('#contact-submit');
   if(String(data.get('website')||'').trim())return;
   if(!form.reportValidity())return;
   button.disabled=true;button.innerHTML='Sending…';status.textContent='';
   try{var res=await fetch('/api/messages',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:data.get('name'),email:data.get('email'),message:data.get('message')})});var json=await res.json().catch(function(){return {}});if(!res.ok)throw new Error(json.error||'Unable to send your message.');form.reset();status.textContent='Message sent successfully. Thank you!';}
   catch(err){status.textContent=err.message;status.style.color='#a13e2b';}
   finally{button.disabled=false;button.innerHTML='Send message <span>→</span>';}
  });
 }
 initNavigation();initAdminAccess();initContact();
 MK.init().then(function(){projects=MK.published();renderProjects();renderAnalysis();}).catch(function(){if(grid)grid.innerHTML='<div class="empty-state">Projects could not be loaded. Please refresh the page.</div>';renderAnalysis();});
})();
