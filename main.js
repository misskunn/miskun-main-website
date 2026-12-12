/* MISKUN — public portfolio interactions; uses the existing /api/projects and /api/messages contracts. */
(function(){
 'use strict';
 var $=function(s,r){return (r||document).querySelector(s)};
 var grid=$('#projects-grid'), projects=[];
 function esc(s){return MK.esc(String(s||''))}
 function safe(s){return MK.safeUrl(s)}
 function card(p){
  var status=p.status||'LIVE PRODUCTION', cls=status==='IN DEVELOPMENT'?'dev':status==='ARCHIVED'?'archived':'';
  var chips=(p.technologies||[]).slice(0,5).map(function(t){return '<span>'+esc(t)+'</span>'}).join('');
  var url=safe(p.liveUrl), title=esc(p.name);
  return '<article class="project-card"><div class="project-art"><div class="project-name-art">'+title+'</div>'+MK.artwork(p)+'</div><div class="project-body"><div class="project-meta"><span>'+esc(p.category||'WEB PROJECT')+'</span><span class="status-pill '+cls+'">'+esc(status)+'</span></div><h3>'+title+'</h3><p>'+esc(p.summary||p.description||'A MISKUN digital project.')+'</p><div class="tech-list">'+chips+'</div><div class="project-actions">'+(url!=='#'?'<a class="open-link" href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">Open live project ↗</a>':'<a class="details-link" href="project.html?id='+encodeURIComponent(p.id)+'">View details →</a>')+(url!=='#'?'<a class="details-link" href="project.html?id='+encodeURIComponent(p.id)+'">Project details</a>':'')+'</div></div></article>';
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
  toggle.addEventListener('click',function(){var open=nav.classList.toggle('open');toggle.setAttribute('aria-expanded',String(open));});
  nav.querySelectorAll('a').forEach(function(a){a.addEventListener('click',function(){nav.classList.remove('open');toggle.setAttribute('aria-expanded','false')})});
  var links=[].slice.call(document.querySelectorAll('.nav-link,.dash-item[href^="#"]'));
  if('IntersectionObserver' in window){var io=new IntersectionObserver(function(entries){entries.forEach(function(e){if(e.isIntersecting){links.forEach(function(a){a.classList.toggle('active',a.getAttribute('href')==='#'+e.target.id)})}})},{rootMargin:'-35% 0px -55% 0px'});['home','products','support','workshops','analysis','contact'].forEach(function(id){var el=document.getElementById(id);if(el)io.observe(el)})}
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
 initNavigation();initContact();
 MK.init().then(function(){projects=MK.published();renderProjects();renderAnalysis();}).catch(function(){grid.innerHTML='<div class="empty-state">Projects could not be loaded. Please refresh the page.</div>';renderAnalysis();});
})();
