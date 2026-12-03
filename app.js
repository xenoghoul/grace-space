const $ = (s, root=document) => root.querySelector(s);
const icons = {
 pin:'<path d="m15 3 6 6-3 1-4 4v4l-3-3-6 6 6-6-3-3h4l4-4z"/>',
 members:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M22 21v-2a4 4 0 0 0-3-3.87"/><circle cx="9" cy="7" r="4"/><path d="M16 3a4 4 0 0 1 0 8"/>',
 search:'<circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/>',
 trophy:'<path d="M8 3h8v6a4 4 0 0 1-8 0zM8 5H4v3a4 4 0 0 0 4 4m8-7h4v3a4 4 0 0 1-4 4M12 13v7m-5 1h10"/>',
 signal:'<path d="M3 20v-3m5 3v-7m5 7V9m5 11V4"/>',
 settings:'<path d="m10 3-1 3-3 1-3 3 2 2-1 4 3 3 3-1 3 3 4-2v-4l3-2-1-4-4-1-2-5z"/><circle cx="11.5" cy="12" r="3"/>',
 smile:'<circle cx="12" cy="12" r="9"/><path d="M8 14s1 3 4 3 4-3 4-3M8 9h.01M16 9h.01"/>',
 voice:'<path d="m11 4-6 5H2v6h3l6 5zM15 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
 menu:'<path d="M4 6h16M4 12h16M4 18h16"/>'
};
const icon = name => `<svg viewBox="0 0 24 24" aria-hidden="true">${icons[name]||''}</svg>`;
const escapeHtml = s => String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let photo = PROFILE.photo;
try { photo = localStorage.getItem('grace-profile-photo') || photo; } catch {}
const reactions = new Set();
let current;
function avatar(person){const jesus=person==='jesus',src=jesus?'assets/jesus.jpg':photo;return `<span class="avatar ${jesus?'jesus':''}">${src?`<img src="${escapeHtml(src)}" alt="${jesus?'Portrait of Jesus Christ':escapeHtml(PROFILE.shortName)}">`:escapeHtml(PROFILE.shortName[0])}<span class="status-dot"></span></span>`;}
function hydrate(root=document){root.querySelectorAll('[data-avatar]').forEach(el=>el.innerHTML=avatar(el.dataset.avatar));root.querySelectorAll('[data-full-name]').forEach(el=>el.textContent=PROFILE.fullName);root.querySelectorAll('[data-short-name]').forEach(el=>el.textContent=PROFILE.shortName);root.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));}
function buildNav(){
 const groups=['About','Faith in action'];
 $('#channelNav').innerHTML=groups.map((group,i)=>`<section class="category"><button class="category-toggle" aria-expanded="true" aria-controls="group-${i}"><span>⌄</span>${group}</button><div id="group-${i}">${REFLECTIONS.filter(c=>c.group===group).map(c=>`<button class="channel-link" data-channel="${c.id}" title="${c.name}"><span class="hash">#</span><span class="channel-label">${c.name}</span></button>`).join('')}</div></section>`).join('')+`<section class="category"><button class="category-toggle" aria-expanded="true" aria-controls="voiceChannels"><span>⌄</span>Call to God</button><div id="voiceChannels"><button class="channel-link voice-link" data-channel="quiet-time">${icon('voice')}<span>quiet-time-with-god</span></button><div class="voice-person"><span data-avatar="jesus"></span>Jesus Christ<span class="voice-wave">⌁</span></div><div class="voice-person"><span data-avatar="michael"></span><span data-short-name></span><span class="voice-wave">⌁</span></div></div></section>`;
 $('#channelNav').addEventListener('click',e=>{const c=e.target.closest('[data-channel]');if(c){location.hash=c.dataset.channel;$('#channelSidebar').classList.remove('mobile-open');$('#menuButton').setAttribute('aria-expanded','false');}const toggle=e.target.closest('.category-toggle');if(toggle){const open=toggle.getAttribute('aria-expanded')==='true';toggle.setAttribute('aria-expanded',String(!open));document.getElementById(toggle.getAttribute('aria-controls')).hidden=open;}});
}
const hero = c => `<section class="channel-hero"><div class="hero-symbol">${c.id==='quiet-time'?'🙏':'#'}</div><div class="eyebrow">${c.eyebrow}</div><h1>${c.title}</h1><p>${c.intro}</p><div class="hero-tags"><span>✦ ${c.tag}</span><span>Personal reflection</span></div></section><div class="section-divider">A moment to reflect</div>`;
function message(m,i,id){return `<article class="message" style="animation-delay:${Math.min(i*.07,.21)}s">${avatar('michael')}<div class="message-content"><div class="message-meta"><span class="message-author">${escapeHtml(PROFILE.shortName)}</span><span class="role-pill">Saved</span><span class="message-time">Reflection · ${String(i+1).padStart(2,'0')}</span></div><h2>${m.heading}</h2>${m.body}${m.card?`<blockquote class="quote-card"><span>${m.card.label}</span><p>${m.card.text}</p></blockquote>`:''}${m.reaction?`<button class="reaction" data-reaction="${id}-${i}" data-count="${m.count}" aria-pressed="${reactions.has(id+'-'+i)}" aria-label="React ${m.reaction}">${m.reaction}<span>${m.count+(reactions.has(id+'-'+i)?1:0)}</span></button>`:''}</div></article>`;}
function showChannel(){
 const id=decodeURIComponent(location.hash.slice(1))||'about-me';
 const isVoice=id==='quiet-time';
 current=REFLECTIONS.find(c=>c.id===id)||REFLECTIONS[0];
 if(isVoice)current={id,name:'quiet-time-with-god',topic:'A symbolic space for prayer and reflection',eyebrow:'CALL TO GOD',title:'A quiet moment, together.',intro:'A reminder to pause, listen, and make room for God.',tag:'Connected in prayer',pin:'Prayer is where I bring my gratitude, my questions, and my willingness to change.'};
 $('#channelTitle').textContent=current.name;$('#channelTopic').textContent=current.topic;
 document.title=`${current.name} · Grace Space`;
 document.querySelectorAll('[data-channel]').forEach(el=>{const selected=el.dataset.channel===current.id;el.classList.toggle('selected',selected);if(selected)el.setAttribute('aria-current','page');else el.removeAttribute('aria-current');});
 let html=hero(current);
 if(isVoice){html+=`<div class="channel-hero"><div class="voice-room"><div class="voice-tile">${avatar('jesus')}<strong>Jesus Christ</strong><small>Savior · Always present</small></div><div class="voice-tile">${avatar('michael')}<strong>${escapeHtml(PROFILE.shortName)}</strong><small>Saved · Taking time to listen</small></div></div></div>`;html+=message({heading:'Here, I can be honest.',body:'<p>God, thank you for the good I sometimes overlook. I bring you my worries, my responsibilities, and the things I cannot yet understand. Help me listen with patience and leave this quiet moment ready to care for someone.</p><p>This room is a creative symbol of prayer, rather than a live audio call. The weekly activity is part of this reflection, a reminder to make time for God consistently.</p>',card:{label:'PAUSE FOR A MOMENT',text:'Take a breath. Name one gratitude. Bring one concern. Choose one loving action.'}},0,id);}
 else{html+=current.messages.map((m,i)=>message(m,i,current.id)).join('');const next=REFLECTIONS[(REFLECTIONS.indexOf(current)+1)%REFLECTIONS.length];html+=`<div class="next-channel"><span>${REFLECTIONS.indexOf(current)+1} of ${REFLECTIONS.length} reflection channels</span><button data-next="${next.id}">Continue in #${next.name}</button></div>`;}
 $('#messages').innerHTML=html;$('#messages').scrollTop=0;
 $('#composerText').textContent=`Reflection in #${current.name} · read only`;
 $('#pinContent').innerHTML=`<span class="pin-by">${escapeHtml(PROFILE.shortName)} · Saved</span><p>${current.pin}</p>`;
 $('#pinsPanel').hidden=true;$('#pinsButton').setAttribute('aria-expanded','false');
}
buildNav();hydrate();showChannel();
window.addEventListener('hashchange',showChannel);
$('#messages').addEventListener('click',e=>{const next=e.target.closest('[data-next]');if(next)location.hash=next.dataset.next;const r=e.target.closest('[data-reaction]');if(r){const id=r.dataset.reaction;if(reactions.has(id))reactions.delete(id);else reactions.add(id);r.setAttribute('aria-pressed',String(reactions.has(id)));$('span',r).textContent=Number(r.dataset.count)+(reactions.has(id)?1:0);}});
function setMembers(show){$('#members').classList.toggle('collapsed',!show);$('#membersButton').classList.toggle('active',show);$('#membersButton').setAttribute('aria-expanded',String(show));}
setMembers(window.innerWidth>950);
$('#membersButton').addEventListener('click',()=>setMembers($('#members').classList.contains('collapsed')));
$('#pinsButton').addEventListener('click',()=>{const show=$('#pinsPanel').hidden;$('#pinsPanel').hidden=!show;$('#pinsButton').setAttribute('aria-expanded',String(show));});
$('#closePins').addEventListener('click',()=>{$('#pinsPanel').hidden=true;$('#pinsButton').setAttribute('aria-expanded','false');$('#pinsButton').focus();});
$('#menuButton').addEventListener('click',()=>{const show=$('#channelSidebar').classList.toggle('mobile-open');$('#menuButton').setAttribute('aria-expanded',String(show));});
document.addEventListener('click',e=>{if(!e.target.closest('.channels')&&!e.target.closest('#menuButton')){$('#channelSidebar').classList.remove('mobile-open');$('#menuButton').setAttribute('aria-expanded','false');}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){$('#pinsPanel').hidden=true;$('#pinsButton').setAttribute('aria-expanded','false');$('#channelSidebar').classList.remove('mobile-open');$('#menuButton').setAttribute('aria-expanded','false');}});
function openProfile(){$('#profileDialog').showModal();}
$('#profileButton').addEventListener('click',openProfile);$('#memberProfile').addEventListener('click',openProfile);
$('#profileDialog').addEventListener('click',e=>{if(e.target===$('#profileDialog'))$('#profileDialog').close();});
$('#choosePhoto').addEventListener('click',()=>$('#photoInput').click());
$('#photoInput').addEventListener('change',e=>{const file=e.target.files[0];if(!file)return;if(!file.type.startsWith('image/')){$('#photoStatus').textContent='Please choose an image file.';return;}if(file.size>4*1024*1024){$('#photoStatus').textContent='Please choose a photo smaller than 4 MB.';return;}const reader=new FileReader();reader.onload=()=>{photo=reader.result;let saved=true;try{localStorage.setItem('grace-profile-photo',photo);}catch{saved=false;}hydrate();showChannel();$('#photoStatus').textContent=saved?'Photo updated everywhere and saved in this browser.':'Photo updated for this visit. Browser storage is unavailable.';};reader.onerror=()=>{$('#photoStatus').textContent='This photo could not be read. Please try another.';};reader.readAsDataURL(file);});
$('#resetPhoto').addEventListener('click',()=>{photo=PROFILE.photo;try{localStorage.removeItem('grace-profile-photo');}catch{}hydrate();showChannel();$('#photoInput').value='';$('#photoStatus').textContent='Profile photo reset.';});
