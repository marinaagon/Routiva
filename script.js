// Catálogo local: define as cidades disponíveis e serve de reserva se o Google Maps falhar.
const catalog={Lisboa:[['Castelo de São Jorge',38.7139,-9.1335,90,9,18],['Praça do Comércio',38.7078,-9.1367,45,0,24],['Mosteiro dos Jerónimos',38.6979,-9.2066,90,10,17],['Torre de Belém',38.6916,-9.216,60,10,17],['Miradouro da Senhora do Monte',38.7191,-9.1328,30,0,24],['Museu do Azulejo',38.725,-9.1138,90,10,18],['Oceanário',38.7635,-9.0937,120,10,19],['Elevador de Santa Justa',38.712,-9.139,45,9,19],["Padrão dos Descobrimentos",38.6936,-9.2057,45,10,18],["Pastéis de Belém",38.6975,-9.2032,30,8,21],["Palácio Nacional da Ajuda",38.7078,-9.1975,90,10,18],["Miradouro de Santa Luzia",38.7115,-9.1301,30,0,24],["Miradouro de São Pedro de Alcântara",38.7151,-9.1441,30,0,24],["Miradouro Portas do Sol",38.7122,-9.13,30,0,24],["Praça de Luís de Camões",38.7108,-9.1431,20,0,24],["Avenida da Liberdade",38.7202,-9.1455,45,0,24],["MAAT",38.6958,-9.1948,90,10,19],["Gulbenkian",38.7376,-9.1548,120,10,18],["Chiado",38.7108,-9.1411,60,0,24],["Baixa de Lisboa",38.712,-9.138,60,0,24],["Rua Augusta",38.7098,-9.1376,30,0,24],["Bairro Alto",38.7135,-9.145,60,0,24],["Príncipe Real",38.7167,-9.1495,45,0,24],["Cais do Sodré",38.7069,-9.1456,45,0,24],["Largo do Carmo",38.712,-9.1405,30,0,24],["Lx Factory",38.7035,-9.1783,90,10,19],["Ribeira das Naus",38.7068,-9.1407,30,0,24],["Manteigaria",38.7107,-9.1428,20,8,20],["Alfama",38.7118,-9.1285,90,0,24],["Praça da Figueira",38.7137,-9.1382,20,0,24],["Feira da Ladra",38.7155,-9.1249,60,9,17],["Sé Catedral de Lisboa",38.7098,-9.1327,45,10,18]],Paris:[['Torre Eiffel',48.8584,2.2945,90,9,22],['Louvre',48.8606,2.3376,120,9,18],['Notre-Dame',48.853,2.3499,60,8,18],['Arco do Triunfo',48.8738,2.295,60,10,22],['Sacré-Cœur',48.8867,2.3431,60,8,20],['Jardim do Luxemburgo',48.8462,2.3372,45,8,18]],Roma:[['Coliseu',41.8902,12.4922,90,9,17],['Panteão',41.8986,12.4769,60,9,18],['Fontana di Trevi',41.9009,12.4833,30,0,24],['Museus do Vaticano',41.9065,12.4536,120,9,18],['Piazza Navona',41.8992,12.4731,45,0,24],['Fórum Romano',41.8925,12.4853,90,9,17]]};
const app=document.querySelector('#app'),nav=document.querySelector('#nav');let trips=[],session=false;try{trips=JSON.parse(localStorage.getItem('routivaTrips')||'[]');session=localStorage.getItem('routivaSession')==='yes'}catch(e){}let trip,day=0;const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));const $=id=>document.getElementById(id);const fmt=m=>`${String(Math.floor(m/60)).padStart(2,'0')}:${String(m%60).padStart(2,'0')}`;const dates=()=>Array.from({length:trip.days},(_,i)=>new Date(Date.parse(trip.start+'T00:00:00Z')+i*86400000).toISOString().slice(0,10));const dateLabel=d=>new Date(d+'T12:00:00').toLocaleDateString('pt-PT',{day:'numeric',month:'short'});function save(nextTrips){
 try{localStorage.setItem('routivaTrips',JSON.stringify(nextTrips));return true}
 catch{return false}
}
function persist(){
 const snapshot=JSON.stringify(trip);
 const nextTrips=[...trips],index=nextTrips.findIndex(t=>t.id===trip.id);
 nextTrips[index<0?nextTrips.length:index]=JSON.parse(snapshot);
 if(!save(nextTrips))return false;
 trips=nextTrips;
 confirmedTripSnapshot=snapshot;
 return true;
}
function screen(html){
 app.innerHTML=html;
 const view=app.firstElementChild;
 if(view?.classList.contains('login-layout')){
  nav.innerHTML='<span class="tag">Modo demonstração</span>';
 }else if(!view?.classList.contains('home-page')){
  renderWorkspaceAccount();
 }
 window.scrollTo(0,0);
}
function renderWorkspaceAccount(){
 nav.innerHTML=`<div class="row">
  <button class="secondary small" onclick="home('roteiros-guardados')">Os meus roteiros</button>
  ${!session&&$('itinerary-save-btn')?'<button class="secondary small" onclick="logout()">Sair</button>':''}
  ${accountControl()}
 </div>`;
}
// Ilustração vetorial original, integrada no próprio HTML.
const art=`<svg viewBox="0 0 360 260" aria-hidden="true"><circle cx="275" cy="65" r="47" fill="#ffc2a8"/><path d="M0 205 Q80 100 180 190 T360 150 V260 H0Z" fill="#77c9e9"/><rect x="55" y="48" width="230" height="165" rx="22" fill="white" transform="rotate(-8 170 130)"/><path d="M82 160 L125 95 190 150 245 75 M95 75 L250 180" stroke="#c2e6f4" stroke-width="18" fill="none"/><path d="M100 160 Q140 205 180 140 T250 95" stroke="#007bb9" stroke-width="5" stroke-dasharray="8 7" fill="none"/><g fill="#007bb9"><path d="M100 110a23 23 0 0 1 23 23q0 17-23 42-23-25-23-42a23 23 0 0 1 23-23"/><path d="M250 45a23 23 0 0 1 23 23q0 17-23 42-23-25-23-42a23 23 0 0 1 23-23"/></g><g fill="white"><circle cx="100" cy="133" r="8"/><circle cx="250" cy="68" r="8"/></g><circle cx="180" cy="140" r="10" fill="#e38a55"/></svg>`;
const demoCredentials={email:'demo@routiva.example',password:'RoutivaDemo123'};
const pendingTripKey='routivaPendingTrip';
let pendingTrip=null;
try{pendingTrip=JSON.parse(sessionStorage.getItem(pendingTripKey))}catch{}

function login(saveOnReturn=false){
 if($('itinerary-save-btn')){
  pendingTrip={trip,day,confirmedTripSnapshot,saveOnReturn};
  try{sessionStorage.setItem(pendingTripKey,JSON.stringify(pendingTrip))}catch{}
 }
 history.replaceState(null,'',location.pathname+location.search+'#login');
 screen(`<section class="login-layout">
  <div class="login-form"><div class="login-content">
   <h1>Iniciar sessão</h1>
   <p>Entra na tua conta e acede aos teus roteiros.</p>
   <form onsubmit="enter(event)" oninput="clearLoginError()">
    <label for="login-email">Email</label>
    <input id="login-email" type="email" autocomplete="username" required>
    <label for="login-password">Palavra-passe</label>
    <div class="login-password">
     <input id="login-password" type="password" autocomplete="current-password" required>
     <button id="login-password-toggle" class="secondary small" type="button" aria-controls="login-password" onclick="toggleLoginPassword()">Mostrar</button>
    </div>
    <p id="login-error" class="warn" role="alert" hidden></p>
    <button type="submit">Entrar</button>
    <button class="secondary" type="button" onclick="fillDemoCredentials()">Preencher com dados de teste</button>
   </form>
   <p class="muted">Não é necessário ter uma conta real.</p>
   <button class="secondary login-back" onclick="cancelLogin()">Voltar à homepage</button>
  </div></div>
  <div class="login-visual">${art}</div>
 </section>`);
}
function toggleLoginPassword(){
 const input=$('login-password');
 const show=input.type==='password';
 input.type=show?'text':'password';
 $('login-password-toggle').textContent=show?'Ocultar':'Mostrar';
}
function clearLoginError(){
 $('login-error').hidden=true;
 $('login-error').textContent='';
}
function fillDemoCredentials(){
 $('login-email').value=demoCredentials.email;
 $('login-password').value=demoCredentials.password;
 clearLoginError();
}
function clearPendingTrip(){
 pendingTrip=null;
 try{sessionStorage.removeItem(pendingTripKey)}catch{}
}
function cancelLogin(){
 clearPendingTrip();
 home();
}
function enter(event){
 event.preventDefault();
 if($('login-email').value.trim().toLowerCase()!==demoCredentials.email||$('login-password').value!==demoCredentials.password){
  const error=$('login-error');
  error.hidden=false;
  error.textContent='Credenciais de demonstração incorretas. Usa os dados de teste e tenta novamente.';
  return;
 }
 session=true;
 try{localStorage.setItem('routivaSession','yes')}catch{}
 if(pendingTrip)resumePendingTrip();
 else home();
}
function resumePendingTrip(){
 const draft=pendingTrip;
 ({trip,day,confirmedTripSnapshot}=draft);
 planView();
 if(draft.saveOnReturn){
  saveItinerary();
  return;
 }
 clearPendingTrip();
 history.replaceState(null,'',location.pathname+location.search);
}
function accountControl(){
 return `<div class="home-account">
  ${session?`<details>
   <summary class="home-outline home-profile account-avatar" aria-label="Conta de demonstração, AC">AC</summary>
   <div class="account-dropdown">
    <button class="secondary small" onclick="home('roteiros-guardados')">Os meus roteiros</button>
    <button class="secondary small" onclick="logout()">Terminar sessão</button>
   </div>
  </details>`:`<button class="home-outline home-profile" aria-label="Iniciar sessão" onclick="login()">${homeIcon('user')}</button>`}
 </div>`;
}
function logout(){
 const dialog=$('itinerary-exit-dialog');
 if(dialog&&hasUnsavedTrip()){
  $('itinerary-exit-error').textContent='';
  if(!dialog.open)dialog.showModal();
  return;
 }
 finishLogout();
}

function finishLogout(saved=false){
 clearPendingTrip();
 trip=null;
 confirmedTripSnapshot=null;
 session=false;
 try{localStorage.removeItem('routivaSession')}catch(e){}
 home(saved?'roteiros-guardados':'inicio',saved);
}
function home(section='inicio',saved=false) {
 const features = [
  ['pin', 'Escolhe os locais', 'Reúne os teus pontos de interesse num só lugar.'],
  ['calendar', 'Cria o teu roteiro', 'Organiza os locais por dia, com base na proximidade.'],
  ['sliders', 'Personaliza a viagem', 'Ajusta ao teu ritmo, preferências e reservas.'],
  ['route', 'Aproveita melhor cada dia', 'Otimiza as deslocações e explora com mais tempo.']
 ];
 const examples = [
  ['Lisboa', 'lisboa.jpg', 5, 12, 'Praça do Comércio, Castelo de São Jorge e Mosteiro dos Jerónimos.'],
  ['Londres', 'londres_1.jpg', 3, 9, 'Palácio de Westminster, National Gallery e Tower Bridge.'],
  ['Roma', 'roma_1.jpg', 4, 11, 'Coliseu, Fórum Romano e Fontana di Trevi.']
 ];
 screen(`<div class="home-page" id="inicio">
  <section class="home-hero" aria-labelledby="home-title">
   <div>
    <h1 id="home-title">Menos tempo a planear.<br>Mais tempo a explorar.</h1>
    <p>Transforma os locais que queres visitar<br class="home-desktop-break"> num roteiro otimizado, organizado e adaptado à tua viagem.</p>
    <button class="home-cta" onclick="newTrip()">Criar um roteiro ${homeIcon('arrow')}</button>
   </div>
   <div class="home-art">${art}</div>
  </section>
  <section class="home-features" aria-label="Funcionalidades">
   ${features.map(([icon, title, description]) => `<article>
    <span class="home-feature-icon">${homeIcon(icon)}</span>
    <div><h2>${title}</h2><p>${description}</p></div>
   </article>`).join('')}
  </section>
  <section class="home-inspiration" id="explorar" aria-labelledby="inspiration-title">
   <div class="home-section-heading">
    <div>
     <h2 id="inspiration-title">Alguns roteiros para te inspirares</h2>
     <p>Descobre sugestões de viagens e vê como a Routiva organiza o teu roteiro.</p>
    </div>
    <a class="home-outline" href="#exemplos">Ver todos os roteiros ${homeIcon('arrow')}</a>
   </div>
   <div class="home-cards" id="exemplos">
    ${examples.map(([city, photo, days, count, highlights]) => `<details class="home-card">
     <summary>
      <img src="assets/${photo}" alt="" width="210" height="176">
      <span class="home-card-info">
       <strong>${city}</strong>
       <span>${homeIcon('calendar')} ${days} dias</span>
       <span>${homeIcon('pin')} ${count} locais</span>
      </span>
      <span class="home-card-arrow">${homeIcon('arrow')}</span>
     </summary>
     <p><strong>Exemplo demonstrativo</strong><br>Locais em destaque: ${highlights}</p>
    </details>`).join('')}
   </div>
  </section>
  <section class="home-saved" id="roteiros-guardados" aria-labelledby="saved-title">
   <h2 id="saved-title">Os meus roteiros</h2>
   ${saved?'<p role="status">Roteiro guardado com sucesso!</p>':''}
   ${trips.length ? trips.map((t, i) => `<div class="panel row">
    <div class="grow"><span class="tag">${t.days} dias</span><h3>${esc(t.city)}</h3>
    <p>${dateLabel(t.start)} – ${dateLabel(t.end)} · ${t.places.length} locais</p></div>
    <button onclick="openTrip(${i})">Ver roteiro</button>
    <button class="secondary" onclick="deleteTrip(${i})">Eliminar</button>
   </div>`).join('') : '<div class="panel muted">Ainda não tens roteiros. Cria a tua primeira viagem.</div>'}
  </section>
 </div>`);
 nav.innerHTML = `<nav class="home-nav" aria-label="Navegação principal">
  <a href="#inicio">Início</a>
  <a href="#roteiros-guardados">Os meus roteiros</a>
  <a href="#explorar">Explorar</a>
 </nav>
 ${accountControl()}`;
 const target=$(section);
 const hash=target&&section!=='inicio'?'#'+section:'';
 if(location.hash!==hash)history.replaceState(null,'',location.pathname+location.search+hash);
 syncHomeNav();
 if(hash)target.scrollIntoView();
}

function syncHomeNav(){
 const hash=location.hash==='#exemplos'?'#explorar':location.hash||'#inicio';
 const links=[...nav.querySelectorAll('.home-nav a')];
 const active=links.find(link=>link.hash===hash)||links[0];
 for(const link of links){
  if(link===active)link.setAttribute('aria-current','location');
  else link.removeAttribute('aria-current');
 }
}
window.addEventListener('hashchange',syncHomeNav);

function homeIcon(name) {
 const shapes = {
  home: '<path d="m3 10 9-7 9 7v10H3z"/><path d="M9 20v-6h6v6"/>',
  arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
  pin: '<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
  calendar: '<rect x="3" y="5" width="18" height="17" rx="2"/><path d="M8 3v4m8-4v4M3 10h18m-13 4h.01m4 0h.01m4 0h.01m-8 4h.01m4 0h.01m4 0h.01"/>',
  sliders: '<path d="M3 5h8m4 0h6M3 12h4m4 0h10M3 19h11m4 0h3M13 3v4M9 10v4m7 3v4"/>',
  route: '<circle cx="5" cy="18" r="3"/><circle cx="19" cy="6" r="3"/><path d="M8 18h3a3 3 0 0 0 0-6 3 3 0 0 1 0-6h5"/>',
  user: '<circle cx="12" cy="8" r="3"/><path d="M5 20v-1a7 7 0 0 1 14 0v1"/>'
 };
 return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${shapes[name]}</svg>`;
}

function deleteTrip(i){
 if(!confirm('Eliminar este roteiro?'))return;
 const remaining=trips.filter((_,index)=>index!==i);
 if(!save(remaining))return alert('Não foi possível guardar neste navegador.');
 trips=remaining;
 home('roteiros-guardados');
}
function openTrip(i){
 confirmedTripSnapshot=JSON.stringify(trips[i]);
 trip=JSON.parse(confirmedTripSnapshot);
 day=0;
 planView();
}
function newTrip(){confirmedTripSnapshot=null;trip={id:Date.now(),city:'',start:'',end:'',places:[],days:0};setup()}function steps(n){
 return `<div class="steps" aria-label="Passos do roteiro">${['Viagem','Locais','Roteiro'].map((s,i)=>`<span ${i===n?'class="active" aria-current="step"':''}>${i+1}. ${s}</span>`).join('')}</div>`;
}
function tripFlow(step,title,summary,panels,back,next=''){
 screen(`<div class="trip-flow workspace">
  <div class="intro">${steps(step)}<h1>${title}</h1>${summary}</div>
  <div class="split">${panels}</div>
  <div class="places-actions"><div>
   <button id="trip-flow-back" class="secondary" onclick="${back}()"><span class="places-back-arrow">${homeIcon('arrow')}</span> Voltar</button>
   ${next}
  </div></div>
 </div>`);
}
function setup(){
 tripFlow(0,'Vamos planear a tua viagem','',`
  <section class="pane places-pane">
   <div class="places-scroll trip-details">
    <form id="trip-form" onsubmit="startTrip(event)">
     <label for="city">Cidade</label>
     <input id="city" list="cities" required placeholder="Pesquisa Lisboa, Paris ou Roma" value="${esc(trip.city)}">
     <datalist id="cities">${Object.keys(catalog).map(c=>`<option value="${c}"></option>`).join('')}</datalist>
     <p class="muted">Cidades disponíveis nesta demonstração: Lisboa, Paris e Roma.</p>
     <div class="grid trip-dates">
      <div><label for="start">Data de início</label><input id="start" type="date" required value="${esc(trip.start)}"></div>
      <div><label for="end">Data de fim</label><input id="end" type="date" required value="${esc(trip.end)}"></div>
     </div>
     <div id="error" role="alert"></div>
    </form>
   </div>
  </section>
  <div class="pane right places-pane trip-art">${art}</div>`,
  'home',`<button type="submit" form="trip-form">Continuar ${homeIcon('arrow')}</button>`);
}
function error(msg){$('error').innerHTML=`<div class="warn">${esc(msg)}</div>`}function startTrip(e){e.preventDefault();let city=Object.keys(catalog).find(c=>c.toLowerCase()===$('city').value.trim().toLowerCase());let start=$('start').value,end=$('end').value;let days=(Date.parse(end)-Date.parse(start))/86400000+1;if(!city)return error('Seleciona uma das cidades de demonstração.');if(!Number.isInteger(days)||days<1||days>30)return error('Seleciona datas válidas, até 30 dias.');if(trip.city!==city)trip.places=[];Object.assign(trip,{city,start,end,days});trip.places=trip.places.filter(p=>!p.booking||dates().includes(p.booking.date));placesView()}
// Seleção de locais. A pesquisa e a lista têm áreas independentes de atualização.
function placesView(){
 tripFlow(1,'O que queres visitar?',`
   <div class="places-summary">
    <strong>${esc(trip.city)} · ${trip.days} ${trip.days===1?'dia':'dias'} · <span id="places-total"></span></strong>
    <span class="places-advice">${placeIcon('info')} Podes adicionar até 4 locais por dia de viagem.</span>
   </div>`,`
   <section class="pane places-pane" aria-labelledby="places-search-title">
    <h2 id="places-search-title">Adicionar locais</h2>
    <label for="search">Pesquisar local</label>
    <div class="places-search">
     ${placeIcon('search')}
     <input id="search" type="text" oninput="results()" placeholder="Ex.: museu, jardim…" autocomplete="off">
     <button id="places-clear" class="places-icon-button" type="button" aria-label="Limpar pesquisa" onclick="clearPlaceSearch()" hidden>${placeIcon('close')}</button>
    </div>
    <div id="error" role="alert"></div>
    <div id="places-limit" class="places-message" role="status"></div>
    <div id="results" class="places-scroll" aria-live="polite"></div>
   </section>
   <section id="places-selection" class="pane right places-pane" aria-label="A tua lista" aria-busy="false">
    <div class="places-list-heading">
     <h2 id="places-list-title">A tua lista</h2>
     <span id="places-count" aria-live="polite"></span>
    </div>
    <progress id="places-progress" aria-label="Locais adicionados face ao limite de locais"></progress>
    <div id="places-list" class="places-scroll" role="region" aria-label="Locais adicionados" tabindex="0"></div>
    <div class="places-loading" id="places-loading" hidden>
     <div>${art}
      <h2>Estamos a criar o teu roteiro!</h2>
      <p>Estamos a organizar os locais e a otimizar as deslocações para aproveitares melhor a tua viagem.</p>
      <p class="places-loading-note"><span class="places-spinner" aria-hidden="true"></span> Pode demorar alguns instantes.</p>
     </div>
    </div>
   </section>
   <div id="places-generation-status" class="visually-hidden" role="status"></div>`,
  'setup',`<button id="places-create" onclick="generate()">Criar roteiro ${homeIcon('arrow')}</button>`);
 renderDraftPlaces();
 results();
}

function placeIcon(name){
 const shapes={
  chevron:'<path d="m6 9 6 6 6-6"/>',
  bookmark:'<path d="M6 4h12v17l-6-4-6 4V4Z"/>',
  check:'<path d="m5 12 4 4L19 6"/>',
  external:'<path d="M13 5h6v6m0-6-9 9m-2-9H5v14h14v-3"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  walk:'<circle cx="13" cy="4" r="2"/><path d="m6 11 4-3 3 1 2 4h4m-7-4-2 6 4 2 2 4m-6-6-4 6"/>',
  transit:'<rect x="5" y="3" width="14" height="15" rx="3"/><path d="M5 11h14m-11 7-2 3m10-3 2 3M8 15h.01m8 0h.01"/>',
  car:'<path d="m5 10 2-5h10l2 5m-14 0h14l2 3v5H3v-5l2-3Zm1 8v2m12-2v2M7 14h.01m10 0h.01"/>',
  sparkle:'<path d="M10 3c0 5 2 7 7 7-5 0-7 2-7 7 0-5-2-7-7-7 5 0 7-2 7-7Zm9 10c0 3 1 4 4 4-3 0-4 1-4 4 0-3-1-4-4-4 3 0 4-1 4-4Z"/>',
  info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/>',
  search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/>',
  close:'<path d="m6 6 12 12M18 6 6 18"/>',
  trash:'<path d="M4 7h16M9 7V4h6v3m3 0-1 13H7L6 7m4 4v5m4-5v5"/>',
  star:'<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1 6.2-5.5-2.9-5.5 2.9 1-6.2L3 9.6l6.2-.9Z"/>',
  ticket:'<path d="M3 6h18v4a2 2 0 0 0 0 4v4H3v-4a2 2 0 0 0 0-4Zm10 0v2m0 3v2m0 3v2"/>',
  museum:'<path d="m3 9 9-5 9 5H3Zm0 11h18M6 17v-5m6 5v-5m6 5v-5"/>',
  park:'<path d="m12 3 5 7h-2l4 6H5l4-6H7l5-7Zm0 13v5"/>',
  food:'<path d="M4 3v5a3 3 0 0 0 6 0V3M7 3v18m13 0V3c-3 1-5 4-5 8v2h5"/>'
 };
 if(!shapes[name])return homeIcon('pin');
 return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${shapes[name]}</svg>`;
}

function placeCategory(place){
 const name=normalizeSearch(place.category||place.name);
 const categories=[
  [/museu|museum|galeria|louvre|aquario|oceanario/,'Museu ou espaço cultural','museum'],
  [/jardim|parque|park|garden/,'Parque ou jardim','park'],
  [/restaurante|cafe|pastel|padaria/,'Restauração','food'],
  [/castelo|torre|monumento|palacio|mosteiro|igreja|catedral|basilica/,'Monumento','museum']
 ];
 const match=categories.find(([pattern])=>pattern.test(name));
 return {label:place.category||match?.[1],icon:match?.[2]||'pin'};
}

function reservationFields(p,i){
 if(!p.booking)return '';
 return `<div class="places-reservation">
  <label>Data da reserva<select onchange="trip.places[${i}].booking.date=this.value">${dates().map(d=>`<option value="${d}" ${d===p.booking.date?'selected':''}>${dateLabel(d)}</option>`).join('')}</select></label>
  <label>Hora da reserva<input type="time" value="${esc(p.booking.time)}" onchange="trip.places[${i}].booking.time=this.value"></label>
 </div>`;
}

function draftPlaceCard(p,i){
 const category=placeCategory(p);
 return `<article class="places-card">
  <div class="places-thumb">${placeIcon(category.icon)}</div>
  <div class="places-card-content">
   <h3>${esc(p.name)}</h3>
   ${category.label?`<p>${esc(category.label)}</p>`:''}
   <div class="places-chips">
    <button class="places-chip places-must" aria-pressed="${!!p.must}" onclick="togglePlacePriority(${i},this)">${placeIcon('star')} Local obrigatório</button>
    <button class="places-chip places-booking" aria-pressed="${!!p.booking}" aria-expanded="${!!p.booking}" aria-controls="places-reservation-${i}" onclick="bookingToggle(${i},this)">${placeIcon('ticket')} Tenho reserva</button>
   </div>
   <div id="places-reservation-${i}">${reservationFields(p,i)}</div>
  </div>
  <button class="places-icon-button places-remove" aria-label="Retirar ${esc(p.name)}" onclick="removeDraft(${i})">${placeIcon('trash')}</button>
 </article>`;
}

function renderDraftPlaces(){
 const count=trip.places.length,limit=trip.days*4;
 $('places-limit').textContent=count>=limit?`Atingiste o limite de ${limit} locais. Remove um local para adicionares outro.`:'';
 $('places-total').textContent=`${count}/${limit} locais`;
 $('places-count').textContent=`${count} de ${limit}`;
 $('places-progress').max=limit;
 $('places-progress').value=count;
 $('places-create').disabled=!count;
 $('places-list').innerHTML=trip.places.map(draftPlaceCard).join('')||
  `<div class="places-empty">${homeIcon('pin')}<p>A tua lista ainda está vazia.</p><span>Pesquisa um local e seleciona «Adicionar».</span></div>`;
}

// Pesquisa tolerante a acentos e nomes alternativos, sem duplicar locais.
const placeAliases={'Castelo de São Jorge':['Castelo de S. Jorge'],'Miradouro de São Pedro de Alcântara':['Jardim Miradouro de São Pedro de Alcântara']};
function normalizeSearch(s){return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')}
let searchHits=[],searchTimer=null,searchToken=0;
function clearPlaceSearch(){
 const input=$('search');
 input.value='';
 input.focus();
 results();
}
function results(){
 const input=$('search'),q=input.value.trim();
 clearTimeout(searchTimer);
 const token=++searchToken;
 searchHits=[];
 $('error').textContent='';
 $('places-clear').hidden=!input.value;
 $('results').innerHTML=`<p class="places-message">${q?'A procurar no Google Maps…':'Escreve o nome de um local para pesquisar.'}</p>`;
 if(q)searchTimer=setTimeout(()=>searchPlaces(q,token),350);
}
async function searchPlaces(q,token){
 try{
  const res=await fetch('/.netlify/functions/maps',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({task:'search',query:q,city:trip.city})});
  const data=await res.json().catch(()=>({}));
  if(token!==searchToken||!$('results'))return;
  if(!res.ok)throw new Error(data.error||('Erro '+res.status));
  searchHits=data.places||[];
  renderHits();
 }catch(err){
  if(token===searchToken&&$('results'))localResults(q,err.message);
 }
}
function localResults(q,msg){
 const n=normalizeSearch(q);
 searchHits=(catalog[trip.city]||[]).filter(p=>[p[0],...(placeAliases[p[0]]||[])].some(name=>normalizeSearch(name).includes(n)))
  .map(([name,lat,lon,duration,open,close])=>({name,lat,lon,duration,open,close,address:'Lista local de demonstração'}));
 renderHits();
 if(msg)$('results').insertAdjacentHTML('afterbegin','<div class="warn">Google Maps indisponível: '+esc(msg)+'</div>');
}
function renderHits(){
 $('results').innerHTML=searchHits.length?`<ul class="places-results">${searchHits.map((h,i)=>`<li>
  <div><strong>${esc(h.name)}</strong>${h.address?`<p>${esc(h.address)}</p>`:''}</div>
  <button class="small" data-place-hit="${i}" onclick="addHit(${i})"></button>
 </li>`).join('')}</ul>`:'<p class="places-message">Sem resultados. Experimenta outro nome.</p>';
 updateHitButtons();
}
function isDraftPlace(name){return trip.places.some(p=>p.name===name)}
function updateHitButtons(){
 const blocked=$('places-create').dataset.loading==='true'||trip.places.length>=trip.days*4;
 $('results').querySelectorAll('[data-place-hit]').forEach(button=>{
  const hit=searchHits[Number(button.dataset.placeHit)],added=isDraftPlace(hit.name);
  button.classList.toggle('secondary',added);
  button.textContent=added?'✓ Adicionado':'+ Adicionar';
  button.disabled=added||blocked;
  button.setAttribute('aria-label',added?`${hit.name} adicionado`:`Adicionar ${hit.name}`);
 });
}
function addHit(i){
 const h=searchHits[i];
 if(!h||$('places-create')?.dataset.loading==='true'||isDraftPlace(h.name))return;
 if(h.lat==null||h.lon==null)return error('Este local não tem coordenadas válidas.');
 if(trip.places.length>=trip.days*4)return;
 trip.places.push({name:h.name,lat:h.lat,lon:h.lon,category:h.category,duration:h.duration??60,open:h.open??0,close:h.close??24,must:false,booking:null,visited:false});
 $('error').textContent='';
 const focused=document.activeElement?.dataset.placeHit===String(i);
 renderDraftPlaces();
 updateHitButtons();
 if(focused){
  const buttons=[...$('results').querySelectorAll('[data-place-hit]:not(:disabled)')];
  (buttons.find(b=>Number(b.dataset.placeHit)>i)||buttons.at(-1)||$('search')).focus({preventScroll:true});
 }
}
function removeDraft(i){
 if($('places-create')?.dataset.loading==='true')return;
 trip.places.splice(i,1);
 $('error').textContent='';
 renderDraftPlaces();
 updateHitButtons();
 const buttons=$('places-list').querySelectorAll('.places-remove');
 (buttons[Math.min(i,buttons.length-1)]||$('search')).focus({preventScroll:true});
}
function togglePlacePriority(i,button){
 const place=trip.places[i];
 place.must=!place.must;
 button.setAttribute('aria-pressed',String(place.must));
}
function bookingToggle(i,button){
 const place=trip.places[i];
 place.booking=place.booking?null:{date:trip.start,time:'10:00'};
 button.setAttribute('aria-pressed',String(!!place.booking));
 button.setAttribute('aria-expanded',String(!!place.booking));
 $(`places-reservation-${i}`).innerHTML=reservationFields(place,i);
}
// A matriz pedonal é partilhada pelo planeamento e pelas sugestões opcionais de transporte.
let geoWalk={},geoTransit={},walkingMatrixKey;
let aiTransport={byLeg:{}};

function straight(a,b){
 const radians=Math.PI/180;
 const chord=Math.sin((b.lat-a.lat)*radians/2)**2+
  Math.cos(a.lat*radians)*Math.cos(b.lat*radians)*Math.sin((b.lon-a.lon)*radians/2)**2;
 return 6371*2*Math.asin(Math.sqrt(Math.min(1,chord)));
}

function walkingLeg(from,to){
 const cell=geoWalk[from.name+'|'+to.name];
 if(cell)return {travel:Math.max(1,Math.round(cell.sec/60)),km:cell.m/1000,measured:true};
 const km=straight(from,to)*1.25;
 return {travel:Math.ceil(km/4.5*60),km,measured:false};
}

function minutes(s){let [h,m]=s.split(':').map(Number);return h*60+m}

async function loadMatrix(points,mode){
 if(!points||points.length<2)return {};
 const res=await fetch('/.netlify/functions/maps',{
  method:'POST',headers:{'Content-Type':'application/json'},
  body:JSON.stringify({task:'matrix',mode,points:points.map(p=>({lat:p.lat,lon:p.lon}))})
 });
 const data=await res.json().catch(()=>({}));
 if(!res.ok)throw new Error(data.error||('Erro '+res.status));
 const map={};
 for(const c of data.cells||[]){
  const from=points[c.o],to=points[c.d];
  if(from&&to&&Number.isFinite(c.sec)&&c.sec>=0&&Number.isFinite(c.m)&&c.m>=0){
   map[from.name+'|'+to.name]={sec:c.sec,m:c.m};
  }
 }
 return map;
}

function schedule(list,leg){
 let time=9*60,prev=null;
 const visits=[];
 for(const p of list){
  const segment=prev?leg(prev,p):{travel:0,km:0,measured:false};
  const arrival=Math.max(time+segment.travel,(p.open??0)*60);
  const start=p.booking?minutes(p.booking.time):arrival;
  const end=start+(p.duration??60);
  if(!Number.isFinite(end)||start<arrival||end>Math.min(19*60,(p.close??24)*60))return null;
  visits.push({name:p.name,start,end,...segment});
  time=end;
  prev=p;
 }
 return visits;
}

// Os limiares pedonais pesam na escolha sem tornar uma visita inviável.
function dailyCost(visits){
 let walk=0,km=0,activity=0,longLegs=0;
 for(const v of visits){
  walk+=v.travel;
  km+=v.km;
  activity+=v.end-v.start;
  longLegs+=Math.max(0,v.travel-15)*0.25+Math.max(0,v.travel-20)*0.65;
 }
 const workload=activity+walk;
 return walk+3*km+longLegs+1.25*Math.max(0,walk-60)+2*Math.max(0,walk-90)+workload**2/1200;
}

// Com quatro visitas, testar as 24 ordens possíveis é preferível a aproximar o percurso com 2-opt.
function best(list,leg=walkingLeg){
 if(list.length>4)return null;
 let winner=null,score=Infinity;
 function permute(remaining,sequence){
  if(remaining.length){
   remaining.forEach((place,i)=>permute(remaining.filter((_,j)=>i!==j),[...sequence,place]));
   return;
  }
  const visits=schedule(sequence,leg);
  if(!visits)return;
  const cost=dailyCost(visits)+(visits.at(-1)?.end||0)/100000;
  if(cost<score){score=cost;winner=visits}
 }
 permute(list,[]);
 return winner;
}

function optimizeTrip(places,dayList){
 const ids=new Map(places.map((p,i)=>[p,i]));
 const fixed=new Map(places.filter(p=>p.booking).map(p=>[p,dayList.indexOf(p.booking.date)]));
 const segments=places.map(from=>places.map(to=>from===to?null:walkingLeg(from,to)));
 const leg=(from,to)=>segments[ids.get(from)][ids.get(to)];
 const routes=new Map();
 function dayRoute(group){
  const key=group.map(p=>ids.get(p)).sort((a,b)=>a-b).join(',');
  if(routes.has(key))return routes.get(key);
  const visits=best(group,leg);
  const route=visits?{group,visits,cost:dailyCost(visits)}:null;
  if(routes.size<60000)routes.set(key,route);
  return route;
 }
 const emptyDays=()=>dayList.map(()=>dayRoute([]));
 const eligible=(place,d)=>!fixed.has(place)||fixed.get(place)===d;
 function placements(place,days){
  let seenEmpty=false;
  return days.flatMap((current,d)=>{
   if(!eligible(place,d)||current.group.length>=4)return [];
   // Dias vazios futuros com reservas podem ter disponibilidades diferentes.
   if(!fixed.has(place)&&!current.group.length&&!reservedDays.has(d)){
    if(seenEmpty)return [];
    seenEmpty=true;
   }
   const next=dayRoute([...current.group,place]);
   return next?[{d,next,delta:next.cost-current.cost}]:[];
  }).sort((a,b)=>a.delta-b.delta);
 }
 const reserved=places.filter(p=>fixed.has(p)).sort((a,b)=>minutes(a.booking.time)-minutes(b.booking.time));
 const reservedDays=new Set(fixed.values());
 const free=places.filter(p=>!fixed.has(p));
 const window=p=>Math.min(19,p.close??24)*60-Math.max(9,p.open??0)*60-(p.duration??60);
 const isolation=new Map(free.map(p=>[p,Math.min(...places.filter(q=>q!==p).map(q=>
  Math.min(leg(p,q).travel,leg(q,p).travel)))]));
 const byWindow=[...free].sort((a,b)=>window(a)-window(b)||(b.duration??60)-(a.duration??60));
 const byDistance=[...free].sort((a,b)=>isolation.get(b)-isolation.get(a));
 const byDuration=[...free].sort((a,b)=>(b.duration??60)-(a.duration??60)||window(a)-window(b));
 const cost=days=>days.reduce((sum,d)=>sum+d.cost,0);

 function improve(days,missing){
  for(let pass=0;pass<=8;pass++){
   missing=missing.filter(place=>{
    const choice=placements(place,days)[0];
    if(!choice)return true;
    days[choice.d]=choice.next;
    return false;
   });
   if(pass===8)break;
   let change=null,delta=-1e-6;
   function consider(i,j,left,right){
    const from=dayRoute(left),to=dayRoute(right);
    if(!from||!to)return;
    const gain=from.cost+to.cost-days[i].cost-days[j].cost;
    if(gain<delta){delta=gain;change={i,j,from,to}}
   }
   for(let i=0;i<days.length;i++){
    const source=days[i].group;
    for(const place of source){
     if(fixed.has(place))continue;
     const rest=source.filter(p=>p!==place);
     for(let j=0;j<days.length;j++){
      if(j===i)continue;
      const target=days[j].group;
      if(target.length<4)consider(i,j,rest,[...target,place]);
      if(j>i){
       for(const other of target){
        if(!fixed.has(other))consider(i,j,[...rest,other],[...target.filter(p=>p!==other),place]);
       }
      }
     }
    }
   }
   if(!change)break;
   days[change.i]=change.from;
   days[change.j]=change.to;
  }
  return {days,missing};
 }

 function greedy(order){
  const days=emptyDays(),missing=[];
  for(const place of [...reserved,...order]){
   const choice=placements(place,days)[0];
   if(choice)days[choice.d]=choice.next;
   else missing.push(place);
  }
  return improve(days,missing);
 }

 function compare(a,b){
  const missed=(result,test)=>result.missing.filter(test).length;
  return missed(a,p=>p.booking)-missed(b,p=>p.booking)||
   a.missing.length-b.missing.length||
   missed(a,p=>p.must)-missed(b,p=>p.must)||cost(a.days)-cost(b.days);
 }
 let result=[byWindow,byDistance,byDuration].map(greedy).sort(compare)[0];
 if(result.missing.length){
  // Tenta outro encaixe antes de declarar conflitos; a pesquisa tem um orçamento local.
  const order=[...reserved,...byWindow],days=emptyDays();
  let remaining=12000;
  function fit(i){
   if(i===order.length)return true;
   if(--remaining<=0)return false;
   for(const {d,next} of placements(order[i],days)){
    const previous=days[d];
    days[d]=next;
    if(fit(i+1))return true;
    days[d]=previous;
    if(remaining<=0)break;
   }
   return false;
  }
  if(fit(0))result=improve(days,[]);
 }
 return {plan:result.days.map(d=>d.visits),unscheduled:result.missing.map(p=>p.name)};
}

function setGenerationLoading(loading){
 const panel=$('places-selection'),button=$('places-create');
 panel.setAttribute('aria-busy',String(loading));
 panel.classList.toggle('is-loading',loading);
 for(const child of panel.children){
  if(child.id!=='places-loading')child.inert=loading;
 }
 $('places-loading').hidden=!loading;
 $('search').disabled=loading;
 $('places-clear').disabled=loading;
 document.querySelector('.places-actions button.secondary').disabled=loading;
 button.dataset.loading=String(loading);
 button.disabled=loading||!trip.places.length;
 button.innerHTML=loading?`<span class="places-spinner" aria-hidden="true"></span> A criar roteiro...`:`Criar roteiro ${homeIcon('arrow')}`;
 $('places-generation-status').textContent=loading?'Estamos a criar o teu roteiro! Pode demorar alguns instantes.':'';
 updateHitButtons();
 if(loading&&matchMedia('(max-width:850px)').matches)panel.scrollIntoView({block:'start',behavior:'instant'});
}

async function generate(){
 const button=$('places-create');
 if(!button||button.disabled)return;
 const dayList=dates();
 for(const p of trip.places){
  if(p.booking&&(!dayList.includes(p.booking.date)||!p.booking.time))return error('Confirma a data e hora de todas as reservas.');
 }
 const current=trip;
 $('error').textContent='';
 setGenerationLoading(true);
 try{
  await new Promise(resolve=>requestAnimationFrame(()=>setTimeout(resolve,0)));
  if(current!==trip||!button.isConnected)return;
  const points=[...current.places];
  const key=JSON.stringify(points.map(p=>JSON.stringify([p.name,p.lat,p.lon])).sort());
  const matrix=key===walkingMatrixKey?geoWalk:await loadMatrix(points,'WALK').catch(()=>({}));
  if(current!==trip||!button.isConnected)return;
  geoWalk=matrix;
  walkingMatrixKey=Object.keys(matrix).length?key:undefined;
  geoTransit={};
  aiTransport={byLeg:{}};
  Object.assign(current,optimizeTrip(current.places,dayList));
  day=0;
  planView();
 }catch{
  if(button.isConnected){
   error('Não foi possível criar o roteiro. Tenta novamente.');
   $('error').scrollIntoView({block:'nearest'});
  }
 }finally{
  if(button.isConnected)setGenerationLoading(false);
 }
}
// Mapa esquemático: posições relativas e linhas entre os locais, sem cartografia real.
function mapSvg(list){if(!list.length)return '<p style="padding:20px">Sem visitas neste dia.</p>';let ps=list.map(v=>trip.places.find(p=>p.name===v.name)),xs=ps.map(p=>p.lon),ys=ps.map(p=>p.lat),minX=Math.min(...xs),minY=Math.min(...ys),dx=Math.max(...xs)-minX,dy=Math.max(...ys)-minY;let pts=ps.map(p=>[dx?45+(p.lon-minX)/dx*310:200,dy?255-(p.lat-minY)/dy*210:150]);return `<svg viewBox="0 0 400 300" role="img" aria-label="Mapa esquemático das visitas"><rect width="400" height="300" fill="#e5efe5"/>${Array.from({length:8},(_,i)=>`<path d="M${i*60} 0 L${i*60-80} 300 M0 ${i*48} L400 ${i*48+30}" stroke="white" stroke-width="10"/>`).join('')}<path d="M0 280 Q180 220 400 285" stroke="#a4dcec" stroke-width="45" fill="none"/><polyline points="${pts.map(p=>p.join(',')).join(' ')}" fill="none" stroke="#007bb9" stroke-width="5" stroke-dasharray="7 5"/>${pts.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="16" fill="#007bb9" stroke="white" stroke-width="3"/><text x="${x}" y="${y+5}" text-anchor="middle" fill="white" font-size="14">${i+1}</text>`).join('')}</svg>`}
function googleMapsStops(list){
 return list.map(v=>{
  const p=trip.places.find(place=>place.name===v.name);
  return p?.lat!=null&&p?.lon!=null?`${p.lat},${p.lon}`:`${v.name}, ${trip.city}`;
 });
}
function googleMapsLink(list){
 const stops=googleMapsStops(list);
 const params=new URLSearchParams({api:'1'});
 if(stops.length===1){
  params.set('query',stops[0]);
  return `https://www.google.com/maps/search/?${params}`;
 }
 params.set('origin',stops[0]);
 params.set('destination',stops.at(-1));
 params.set('travelmode','walking');
 if(stops.length>2)params.set('waypoints',stops.slice(1,-1).join('|'));
 return `https://www.google.com/maps/dir/?${params}`;
}

async function loadItineraryMap(list){
 const map=$('itinerary-map');
 if(!list.length||list.length>22||map.clientWidth<200||map.clientHeight<200)return;
 const stops=googleMapsStops(list).map((stop,i)=>
  i>0&&i<list.length-1?`${list[i].name}, ${trip.city}`.replaceAll('|',' '):stop.replaceAll('|',' '));
 const fallback=map.firstElementChild,caption=$('itinerary-map-label'),toggle=$('itinerary-map-toggle');
 try{
  const res=await fetch('/.netlify/functions/maps-embed',{
   method:'POST',headers:{'Content-Type':'application/json'},
   body:JSON.stringify({stops}),signal:AbortSignal.timeout(6000)
  });
  if(!res.ok||!map.isConnected)return;
  const data=await res.json();
  if(!map.isConnected)return;
  const url=new URL(data.url);
  const mode=list.length===1?'place':'directions';
  if(url.origin!=='https://www.google.com'||url.pathname!==`/maps/embed/v1/${mode}`)return;
  const frame=document.createElement('iframe');
  frame.title=list.length===1?'Local do dia no Google Maps':'Percurso pedonal do dia no Google Maps';
  frame.referrerPolicy='strict-origin-when-cross-origin';
  frame.allowFullscreen=true;
  frame.hidden=true;
  frame.src=url.href;
  const show=interactive=>{
   frame.hidden=!interactive;
   fallback.classList.toggle('is-obscured',interactive);
   caption.textContent=interactive?'Mapa interativo · Google Maps':'Mapa esquemático · Posições relativas das visitas';
   toggle.textContent=interactive?'Ver mapa esquemático':'Ver mapa interativo';
  };
  const recover=()=>{
   clearTimeout(timeout);
   show(false);
   toggle.hidden=true;
   frame.remove();
  };
  const timeout=setTimeout(recover,10000);
  frame.addEventListener('error',recover,{once:true});
  frame.addEventListener('load',()=>{
   clearTimeout(timeout);
   if(!frame.isConnected)return;
   toggle.onclick=()=>show(frame.hidden);
   toggle.hidden=false;
   show(true);
  },{once:true});
  map.append(frame);
 }catch{
  // O esquema já está no ecrã se o pedido falhar ou a chave estiver indisponível.
 }
}

function agendaCard(v){
 const i=trip.places.findIndex(p=>p.name===v.name),p=trip.places[i],category=placeCategory(p);
 return `<article class="places-card">
  <div class="places-thumb">${placeIcon(category.icon)}</div>
  <div class="places-card-content">
   <div class="time">${fmt(v.start)} – ${fmt(v.end)}</div>
   <h3>${esc(p.name)}</h3>
   ${category.label?`<p>${esc(category.label)}</p>`:''}
   ${p.must||p.booking?`<div class="places-chips">
    ${p.must?`<span class="places-chip agenda-must">${placeIcon('star')} Local obrigatório</span>`:''}
    ${p.booking?`<span class="places-chip agenda-booking">${placeIcon('ticket')} Reserva às ${esc(p.booking.time)}</span>`:''}
   </div>`:''}
  </div>
   ${!p.booking&&trip.days>1?`<div class="agenda-move">
    ${homeIcon('calendar')}
    <select aria-label="Mover ${esc(p.name)} para outro dia" onchange="moveVisit(${i},Number(this.value))">
     <option value="${day}">Mover para outro dia</option>
     ${dates().map((d,j)=>j!==day?`<option value="${j}">Dia ${j+1} · ${dateLabel(d)}</option>`:'').join('')}
    </select>
    ${placeIcon('chevron')}
   </div>`:''}
  <button class="places-icon-button places-remove" aria-label="Retirar ${esc(p.name)}" onclick="removeVisit(${i})">${placeIcon('trash')}</button>
 </article>`;
}

function itineraryDay(index){
 const offset=document.querySelector('.itinerary-days').scrollLeft;
 day=index;
 planView();
 document.querySelector('.itinerary-days').scrollLeft=offset;
 document.querySelector('.itinerary-days [aria-pressed="true"]').focus({preventScroll:true});
}

function planView(){
 const list=trip.plan[day],km=list.reduce((sum,v)=>sum+v.km,0),
  walkTime=list.reduce((sum,v)=>sum+v.travel,0),total=trip.plan.reduce((sum,visits)=>sum+visits.length,0);
 const googleDistance=list.length>1&&list.slice(1).every(v=>v.measured);
 const walkingDistance=km=>km.toLocaleString('pt-PT',{minimumFractionDigits:1,maximumFractionDigits:1})+' km';
 tripFlow(2,`O teu roteiro em ${esc(trip.city)}`,`
  <div class="itinerary-meta">
   <span>${homeIcon('calendar')} ${dateLabel(trip.start)} – ${dateLabel(trip.end)} · ${trip.days} ${trip.days===1?'dia':'dias'}</span>
   <span>${homeIcon('pin')} ${total} ${total===1?'local':'locais'}</span>
  </div>
  <div class="itinerary-days" role="group" aria-label="Selecionar dia">
   ${dates().map((d,i)=>`<button class="day ${day===i?'active':''}" aria-pressed="${day===i}" onclick="itineraryDay(${i})"><strong>Dia ${i+1}</strong><span>${dateLabel(d)}</span></button>`).join('')}
  </div>`,`
  <section class="pane places-pane" aria-labelledby="agenda-title">
   <h2 id="agenda-title">Dia ${day+1} · A tua agenda</h2>
   <div class="itinerary-meta agenda-totals">
    <span>${homeIcon('pin')} ${list.length} ${list.length===1?'visita':'visitas'}</span>
    <span>${homeIcon('route')} ${walkingDistance(km)}</span>
    <span>${placeIcon('clock')} ${walkTime} min a pé${googleDistance?' (Google Maps)':''}</span>
   </div>
   <div class="places-scroll" role="region" aria-label="Agenda e sugestões de transportes" tabindex="0">
    <section class="itinerary-transport">
     <span class="itinerary-sparkle">${placeIcon('sparkle')}</span>
     <div><h3>Otimiza as tuas deslocações</h3>
      <p>Descobre alternativas de transporte para o teu percurso.</p>
      <button class="secondary small" id="transport-btn" onclick="suggestTransport()" ${list.length<2?'disabled':''}>Sugerir transportes com IA</button>
      ${list.length<2?'<p class="transport-hint">Disponível com duas ou mais visitas no mesmo dia.</p>':''}
     </div>
     <div id="transport-status" aria-live="polite">${transportResults(list)}</div>
    </section>
    ${trip.unscheduled?.length?`<details class="warn itinerary-unscheduled">
     <summary>Locais não agendados (${trip.unscheduled.length})</summary>
     <p>Não foi possível encaixar estas visitas nos horários e limites definidos.</p>
     ${trip.unscheduled.map(name=>{
      const i=trip.places.findIndex(p=>p.name===name);
      return `<div class="item row"><span class="grow">${esc(name)} ${trip.places[i]?.must?'· Obrigatório':''}</span>
       <button class="places-icon-button" aria-label="Retirar ${esc(name)}" onclick="removeVisit(${i})">${placeIcon('trash')}</button></div>`;
     }).join('')}
    </details>`:''}
    ${list.length?`<ol class="agenda-timeline" role="list">${list.map((v,i)=>`<li>
     ${i?`<div class="agenda-leg">${placeIcon('walk')} ${v.travel} min a pé · ${walkingDistance(v.km)}</div>`:''}
     <div class="agenda-stop"><span class="agenda-number" aria-hidden="true">${i+1}</span>${agendaCard(v)}</div>
    </li>`).join('')}</ol>`:'<div class="places-empty">'+homeIcon('pin')+'<p>Não há visitas neste dia.</p></div>'}
   </div>
  </section>
  <section class="pane right places-pane" aria-labelledby="route-title">
   <div class="itinerary-route-heading">
    <h2 id="route-title">O teu percurso</h2>
    ${list.length?`<a class="itinerary-map-link" href="${esc(googleMapsLink(list))}" target="_blank" rel="noopener">Abrir no Google Maps ${placeIcon('external')}</a>`:
     `<button class="secondary small itinerary-map-link" disabled>Abrir no Google Maps ${placeIcon('external')}</button>`}
   </div>
   <div class="places-scroll" role="region" aria-label="Mapa e sugestões de horários" tabindex="0">
    <p class="itinerary-map-caption">${placeIcon('info')}
     <span id="itinerary-map-label">Mapa esquemático · Posições relativas das visitas</span>
     <button id="itinerary-map-toggle" type="button" class="itinerary-map-toggle" aria-controls="itinerary-map" hidden></button>
    </p>
    <div id="itinerary-map" class="map itinerary-map"><div>${mapSvg(list)}</div></div>
    <details class="itinerary-route-ai">
     <summary>Sugestão de ordem e horários com IA</summary>
     <p>Pede uma ordem e horários alternativos para este dia.</p>
     <p><button id="ai-btn" class="secondary small" onclick="suggestWithAI()" ${list.length?'':'disabled'}>Sugerir com IA</button></p>
     <div id="ai-box" aria-live="polite"></div>
    </details>
   </div>
  </section>
   <dialog id="itinerary-exit-dialog" class="panel itinerary-exit-dialog" aria-labelledby="itinerary-exit-title" aria-describedby="itinerary-exit-description">
    <button class="places-icon-button itinerary-exit-close" type="button" aria-label="Fechar" onclick="$('itinerary-exit-dialog').close()">${placeIcon('close')}</button>
    <h2 id="itinerary-exit-title">Queres guardar o teu roteiro?</h2>
    <p id="itinerary-exit-description">Guarda o teu roteiro para poderes consultá-lo mais tarde. Se saíres sem guardar, perderás o roteiro que acabaste de criar.</p>
    <p id="itinerary-exit-error" role="alert"></p>
    <div class="itinerary-exit-actions">
     <button type="button" onclick="saveAndExitItinerary()">Guardar e sair</button>
     <button type="button" class="secondary" onclick="finishLogout()">Sair sem guardar</button>
     <button type="button" class="itinerary-exit-cancel" onclick="$('itinerary-exit-dialog').close()" autofocus>Cancelar</button>
    </div>
   </dialog>
   <dialog id="itinerary-auth-dialog" class="panel itinerary-exit-dialog" aria-labelledby="itinerary-auth-title" aria-describedby="itinerary-auth-description">
    <button class="places-icon-button itinerary-exit-close" type="button" aria-label="Fechar" onclick="$('itinerary-auth-dialog').close()">${placeIcon('close')}</button>
    <h2 id="itinerary-auth-title">Guarda o teu roteiro</h2>
    <p id="itinerary-auth-description">Entra na tua conta para guardares o teu roteiro e voltares a consultá-lo mais tarde.</p>
    <div class="itinerary-exit-actions">
     <button type="button" onclick="login(true)">Iniciar sessão</button>
     <button type="button" class="secondary" onclick="$('itinerary-auth-dialog').close()">Continuar sem guardar</button>
    </div>
   </dialog>`,'placesView',`
  <div class="itinerary-save">
   <div id="itinerary-save-status" role="status"></div>
   <button id="itinerary-save-btn"></button>
  </div>`);
 renderItinerarySave();
 loadItineraryMap(list);
}

// O rascunho editável e a última versão guardada são independentes.
let confirmedTripSnapshot=null;
function hasUnsavedTrip(){return confirmedTripSnapshot!==JSON.stringify(trip)}
function renderItinerarySave(){
 const saved=!hasUnsavedTrip();
 const button=$('itinerary-save-btn');
 if(saved){
  const back=$('trip-flow-back');
  back.innerHTML=`${homeIcon('home')} Voltar ao início`;
  back.onclick=()=>home();
  back.classList.add('itinerary-home');
  button.innerHTML=`Os meus roteiros ${homeIcon('arrow')}`;
  button.onclick=()=>home('roteiros-guardados');
  return;
 }
 const label=confirmedTripSnapshot?'Guardar alterações':'Guardar roteiro';
 button.innerHTML=`${placeIcon('bookmark')} ${label}`;
 button.onclick=saveItinerary;
}
function requireSaveSession(){
 if(session)return true;
 $('itinerary-auth-dialog').showModal();
 return false;
}
function saveItinerary(){
 if(!requireSaveSession())return false;
 if(!persist()){
  $('itinerary-save-status').textContent='Não foi possível guardar o roteiro. Tenta novamente.';
  return false;
 }
 renderItinerarySave();
 $('itinerary-save-status').textContent='Roteiro guardado com sucesso!';
 if(pendingTrip){
  clearPendingTrip();
  history.replaceState(null,'',location.pathname+location.search);
 }
 return true;
}
function saveAndExitItinerary(){
 if(!session){
  $('itinerary-exit-dialog').close();
  requireSaveSession();
  return;
 }
 if(!persist()){
  $('itinerary-exit-error').textContent='Não foi possível guardar o roteiro. Tenta novamente.';
  return;
 }
 finishLogout(true);
}
// Alterações ao rascunho: recalcula apenas os dias afetados.
function removeVisit(i){if(!confirm('Retirar este local do roteiro?'))return;let name=trip.places[i].name;trip.places.splice(i,1);trip.plan=trip.plan.map(s=>s.some(v=>v.name===name)?best(s.filter(v=>v.name!==name).map(v=>trip.places.find(p=>p.name===v.name))):s);trip.unscheduled=trip.unscheduled.filter(n=>n!==name);planView()}function moveVisit(i,target){if(target===day)return;let p=trip.places[i];if(p.booking){alert('Uma reserva fixa não pode ser movida.');return planView()}let dest=best([...trip.plan[target].map(v=>trip.places.find(x=>x.name===v.name)),p]);if(!dest){alert('Não é possível mover: horários, deslocações ou limite diário incompatíveis.');return planView()}trip.plan[day]=best(trip.plan[day].filter(v=>v.name!==p.name).map(v=>trip.places.find(x=>x.name===v.name)));trip.plan[target]=dest;day=target;planView()}
// Chama a função Netlify, que fala com o Gemini sem expor a chave no cliente.
async function suggestWithAI(){
 const box=$('ai-box'),btn=$('ai-btn');if(!box)return;
 const list=trip.plan[day];
 if(!list.length){box.innerHTML='<div class="warn">Não há visitas neste dia para sugerir.</div>';return}
 if(btn)btn.disabled=true;
 box.innerHTML='<p class="muted">A consultar a IA…</p>';
 try{
  const places=list.map(v=>{const p=trip.places.find(x=>x.name===v.name);return{name:p.name,duration:p.duration,open:p.open,close:p.close,booking:p.booking,must:p.must}});
  const res=await fetch('/.netlify/functions/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({city:trip.city,date:dates()[day],places})});
  const data=await res.json().catch(()=>({}));
  if(!res.ok)throw new Error(data.error||('Erro '+res.status+' ao contactar a IA.'));
  if(!data.suggestion)throw new Error('A IA não devolveu sugestão.');
  box.innerHTML='<div class="ai-text">'+esc(data.suggestion)+'</div>';
 }catch(err){
  box.innerHTML='<div class="warn" role="alert">Não foi possível obter a sugestão da IA: '+esc(err.message)+'</div>';
 }finally{
  if(btn)btn.disabled=false;
 }
}
function transportResults(list){
 const items=list.slice(1).map((visit,i)=>{
  const from=list[i].name,to=visit.name,key=from+'|'+to;
  const suggestion=aiTransport.byLeg[key],transit=geoTransit[key];
  if(!suggestion&&!transit)return '';
  const mode=suggestion?.mode||'Transportes públicos';
  const type=normalizeSearch(mode);
  const icon=/pe|walk/.test(type)?'walk':/taxi|tvde|carro/.test(type)?'car':'transit';
  return `<li>
   ${placeIcon(icon)} <div><strong>${esc(from)} → ${esc(to)}</strong>
   <p>${esc(mode)}${suggestion?.note?` · ${esc(suggestion.note)}`:''}</p>
   ${transit?`<p class="transport-hint">Transportes públicos: ${Math.round(transit.sec/60)} min (Google Maps)</p>`:''}</div>
  </li>`;
 }).filter(Boolean);
 return items.length?`<ul class="transport-results">${items.join('')}</ul>`:'';
}

// Pede à IA o meio de transporte mais adequado para cada troço do dia.
async function suggestTransport(){
 const list=trip.plan[day],box=$('transport-status'),btn=$('transport-btn');
 if(list.length<2||!box||!btn||btn.disabled)return;
 const city=trip.city,date=dates()[day],pts=list.map(v=>trip.places.find(p=>p.name===v.name));
 btn.disabled=true;
 btn.textContent='Sugerir transportes com IA';
 box.innerHTML='<p class="muted">A consultar o Google Maps e a IA…</p>';
 try{
  const transit=await loadMatrix(pts,'TRANSIT').catch(()=>({}));
  if(!box.isConnected)return;
  const legs=list.slice(1).map((visit,i)=>{
   const from=list[i].name,to=visit.name,key=from+'|'+to,w=geoWalk[key],t=transit[key];
   return {from,to,km:Number(visit.km.toFixed(2)),walk:visit.travel,walkMin:w?Math.round(w.sec/60):null,transitMin:t?Math.round(t.sec/60):null};
  });
  const res=await fetch('/.netlify/functions/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({task:'transport',city,date,legs})});
  const data=await res.json().catch(()=>({}));
  if(!box.isConnected)return;
  if(!res.ok)throw new Error('HTTP '+res.status);
  if(!Array.isArray(data.legs)||!data.legs.length)throw new Error('A IA não devolveu sugestões de transporte.');
  Object.assign(geoTransit,transit);
  data.legs.forEach((l,i)=>{const leg=legs[i];if(leg)aiTransport.byLeg[leg.from+'|'+leg.to]={mode:l.mode,note:l.note}});
  box.innerHTML=transportResults(list);
 }catch(err){
  console.warn('[Sugestões de transporte]',err);
  if(!box.isConnected)return;
  box.innerHTML='<div class="warn" role="alert">As sugestões de transporte estão temporariamente indisponíveis. Tenta novamente dentro de instantes.</div>'+transportResults(list);
  btn.textContent='Tentar novamente';
 }finally{
  btn.disabled=false;
 }
}
// A homepage é pública, incluindo em modo de demonstração.
if(location.hash==='#login'){
 if(session&&pendingTrip)resumePendingTrip();
 else if(session)home();
 else login();
}else home(location.hash.slice(1)||'inicio');

window.addEventListener('storage',event=>{
 if(event.key!=='routivaSession'&&event.key!==null)return;
 session=localStorage.getItem('routivaSession')==='yes';
 const account=nav.querySelector('.home-account');
 if(!account)return;
 if(app.firstElementChild?.classList.contains('home-page'))account.outerHTML=accountControl();
 else renderWorkspaceAccount();
});
