// Catálogo local: define as cidades disponíveis e serve de reserva se o Google Maps falhar.
const catalog={Lisboa:[['Castelo de São Jorge',38.7139,-9.1335,90,9,18],['Praça do Comércio',38.7078,-9.1367,45,0,24],['Mosteiro dos Jerónimos',38.6979,-9.2066,90,10,17],['Torre de Belém',38.6916,-9.216,60,10,17],['Miradouro da Senhora do Monte',38.7191,-9.1328,30,0,24],['Museu do Azulejo',38.725,-9.1138,90,10,18],['Oceanário',38.7635,-9.0937,120,10,19],['Elevador de Santa Justa',38.712,-9.139,45,9,19],["Padrão dos Descobrimentos",38.6936,-9.2057,45,10,18],["Pastéis de Belém",38.6975,-9.2032,30,8,21],["Palácio Nacional da Ajuda",38.7078,-9.1975,90,10,18],["Miradouro de Santa Luzia",38.7115,-9.1301,30,0,24],["Miradouro de São Pedro de Alcântara",38.7151,-9.1441,30,0,24],["Miradouro Portas do Sol",38.7122,-9.13,30,0,24],["Praça de Luís de Camões",38.7108,-9.1431,20,0,24],["Avenida da Liberdade",38.7202,-9.1455,45,0,24],["MAAT",38.6958,-9.1948,90,10,19],["Gulbenkian",38.7376,-9.1548,120,10,18],["Chiado",38.7108,-9.1411,60,0,24],["Baixa de Lisboa",38.712,-9.138,60,0,24],["Rua Augusta",38.7098,-9.1376,30,0,24],["Bairro Alto",38.7135,-9.145,60,0,24],["Príncipe Real",38.7167,-9.1495,45,0,24],["Cais do Sodré",38.7069,-9.1456,45,0,24],["Largo do Carmo",38.712,-9.1405,30,0,24],["Lx Factory",38.7035,-9.1783,90,10,19],["Ribeira das Naus",38.7068,-9.1407,30,0,24],["Manteigaria",38.7107,-9.1428,20,8,20],["Alfama",38.7118,-9.1285,90,0,24],["Praça da Figueira",38.7137,-9.1382,20,0,24],["Feira da Ladra",38.7155,-9.1249,60,9,17],["Sé Catedral de Lisboa",38.7098,-9.1327,45,10,18]],Paris:[['Torre Eiffel',48.8584,2.2945,90,9,22],['Louvre',48.8606,2.3376,120,9,18],['Notre-Dame',48.853,2.3499,60,8,18],['Arco do Triunfo',48.8738,2.295,60,10,22],['Sacré-Cœur',48.8867,2.3431,60,8,20],['Jardim do Luxemburgo',48.8462,2.3372,45,8,18]],Roma:[['Coliseu',41.8902,12.4922,90,9,17],['Panteão',41.8986,12.4769,60,9,18],['Fontana di Trevi',41.9009,12.4833,30,0,24],['Museus do Vaticano',41.9065,12.4536,120,9,18],['Piazza Navona',41.8992,12.4731,45,0,24],['Fórum Romano',41.8925,12.4853,90,9,17]]};
const app=document.querySelector('#app'),nav=document.querySelector('#nav');let trips=[],session=false;try{trips=JSON.parse(localStorage.getItem('routivaTrips')||'[]');session=localStorage.getItem('routivaSession')==='yes'}catch(e){}let trip,day=0;const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));const $=id=>document.getElementById(id);const fmt=m=>`${String(Math.floor(m/60)).padStart(2,'0')}:${String(m%60).padStart(2,'0')}`;const dates=()=>Array.from({length:trip.days},(_,i)=>new Date(Date.parse(trip.start+'T00:00:00Z')+i*86400000).toISOString().slice(0,10));const dateLabel=d=>new Date(d+'T12:00:00').toLocaleDateString('pt-PT',{day:'numeric',month:'short'});function save(){try{localStorage.setItem('routivaTrips',JSON.stringify(trips))}catch(e){alert('Não foi possível guardar neste navegador.')}}function persist(){let i=trips.findIndex(t=>t.id===trip.id);if(i<0)trips.push(trip);else trips[i]=trip;save()}function screen(html){
 app.innerHTML=html;
 const view=app.firstElementChild;
 if(view?.classList.contains('login-layout')){
  nav.innerHTML='<span class="tag">Modo demonstração</span>';
 }else if(!view?.classList.contains('home-page')){
  nav.innerHTML=`<div class="row"><button class="secondary small" onclick="home(); $('roteiros-guardados').scrollIntoView()">Os meus roteiros</button>${session?'<button class="secondary small" onclick="logout()">Sair</button>':''}</div>`;
  applyWorkspace();
 }
 window.scrollTo(0,0);
}
// Reorganiza apenas os elementos visuais já renderizados, sem alterar eventos ou dados.
function applyWorkspace(){
 const nodes=[...app.children];
 const make=(cls)=>{const el=document.createElement('div');el.className=cls;return el};
 const workspace=make('workspace'), split=make('split'), left=make('pane'), right=make('pane right');
 const intro=make('intro'), actions=make('actions');
 const hero=nodes.find(el=>el.classList.contains('hero'));
 if(hero){nodes.filter(el=>el!==hero).forEach(el=>left.append(el));right.append(hero);}
 else {
  const grid=nodes.find(el=>el.classList.contains('grid'));
  const formPanel=nodes.find(el=>el.querySelector('form'));
  if(formPanel){nodes.filter(el=>el!==formPanel).forEach(el=>intro.append(el));left.classList.add('setup-form');left.append(formPanel);right.classList.add('login-visual');right.innerHTML=art;}
  else if(grid){
   const idx=nodes.indexOf(grid);
   nodes.slice(0,idx).forEach(el=>intro.append(el));
   const panels=[...grid.children];if(panels[0])left.append(panels[0]);if(panels[1])right.append(panels[1]);
   nodes.slice(idx+1).forEach(el=>actions.append(el));
  } else return;
 }
 if(intro.children.length)workspace.append(intro);
 split.append(left,right);workspace.append(split);
 if(actions.children.length)workspace.append(actions);
 app.replaceChildren(workspace);
}
// Ilustração vetorial original, integrada no próprio HTML.
const art=`<svg viewBox="0 0 360 260" aria-hidden="true"><circle cx="275" cy="65" r="47" fill="#ffc2a8"/><path d="M0 205 Q80 100 180 190 T360 150 V260 H0Z" fill="#77c9e9"/><rect x="55" y="48" width="230" height="165" rx="22" fill="white" transform="rotate(-8 170 130)"/><path d="M82 160 L125 95 190 150 245 75 M95 75 L250 180" stroke="#c2e6f4" stroke-width="18" fill="none"/><path d="M100 160 Q140 205 180 140 T250 95" stroke="#007bb9" stroke-width="5" stroke-dasharray="8 7" fill="none"/><g fill="#007bb9"><path d="M100 110a23 23 0 0 1 23 23q0 17-23 42-23-25-23-42a23 23 0 0 1 23-23"/><path d="M250 45a23 23 0 0 1 23 23q0 17-23 42-23-25-23-42a23 23 0 0 1 23-23"/></g><g fill="white"><circle cx="100" cy="133" r="8"/><circle cx="250" cy="68" r="8"/></g><circle cx="180" cy="140" r="10" fill="#e38a55"/></svg>`;
function login(){
 screen(`<section class="login-layout">
  <div class="login-form"><div class="login-content">
   <h1>Iniciar sessão</h1>
   <button onclick="enter()">G &nbsp; Continuar com Google (demo)</button>
   <p class="muted">Não é necessário iniciar sessão numa conta real.</p>
   <button class="secondary login-back" onclick="home()">Voltar à homepage</button>
  </div></div>
  <div class="login-visual">${art}</div>
 </section>`);
}
function enter(){
 session=true;
 try{localStorage.setItem('routivaSession','yes')}catch(e){}
 home();
}
function logout(){
 session=false;
 try{localStorage.removeItem('routivaSession')}catch(e){}
 home();
}
function home() {
 const features = [
  ['pin', 'Escolhe os locais', 'Reúne os teus pontos de interesse num só lugar.'],
  ['calendar', 'Cria o teu itinerário', 'Organiza os locais por dia, com base na proximidade.'],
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
    <p>Transforma os locais que queres visitar<br class="home-desktop-break"> num itinerário otimizado, organizado e adaptado à tua viagem.</p>
    <button class="home-cta" onclick="newTrip()">Criar um plano ${homeIcon('arrow')}</button>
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
     <p>Descobre sugestões de viagens e vê como a Routiva organiza o teu itinerário.</p>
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
   ${trips.length ? trips.map((t, i) => `<div class="panel row">
    <div class="grow"><span class="tag">${t.days} dias</span><h3>${esc(t.city)}</h3>
    <p>${dateLabel(t.start)} – ${dateLabel(t.end)} · ${t.places.length} locais</p></div>
    <button onclick="openTrip(${i})">Ver roteiro</button>
    <button class="secondary" onclick="deleteTrip(${i}); $('roteiros-guardados').scrollIntoView()">Eliminar</button>
   </div>`).join('') : '<div class="panel muted">Ainda não tens roteiros. Cria a tua primeira viagem.</div>'}
  </section>
 </div>`);
 nav.innerHTML = `<nav class="home-nav" aria-label="Navegação principal">
  <a class="home-nav-start" href="#inicio">Início</a>
  <a href="#roteiros-guardados">Os meus roteiros</a>
  <a href="#explorar">Explorar</a>
 </nav>
 <div class="home-account">
  ${session ? `<details>
   <summary class="home-outline home-profile" aria-label="Sessão de demonstração">${homeIcon('user')}</summary>
   <button class="secondary small home-signout" onclick="logout()">Sair</button>
  </details>` : `<button class="home-outline home-profile" aria-label="Iniciar sessão" onclick="login()">${homeIcon('user')}</button>`}
 </div>`;
}

function homeIcon(name) {
 const shapes = {
  arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
  pin: '<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
  calendar: '<rect x="3" y="5" width="18" height="17" rx="2"/><path d="M8 3v4m8-4v4M3 10h18m-13 4h.01m4 0h.01m4 0h.01m-8 4h.01m4 0h.01m4 0h.01"/>',
  sliders: '<path d="M3 5h8m4 0h6M3 12h4m4 0h10M3 19h11m4 0h3M13 3v4M9 10v4m7 3v4"/>',
  route: '<circle cx="5" cy="18" r="3"/><circle cx="19" cy="6" r="3"/><path d="M8 18h3a3 3 0 0 0 0-6 3 3 0 0 1 0-6h5"/>',
  user: '<circle cx="12" cy="8" r="3"/><path d="M5 20v-1a7 7 0 0 1 14 0v1"/>'
 };
 return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${shapes[name]}</svg>`;
}

function deleteTrip(i){if(confirm('Eliminar este roteiro?')){trips.splice(i,1);save();home()}}function openTrip(i){trip=trips[i];day=0;planView()}function newTrip(){trip={id:Date.now(),city:'',start:'',end:'',places:[],days:0};setup()}function steps(n){return `<div class="steps">${['Viagem','Locais','Itinerário'].map((s,i)=>`<span class="${i===n?'active':''}">${i+1}. ${s}</span>`).join('')}</div>`}function setup(){screen(`${steps(0)}<h1>Vamos planear a tua viagem</h1><div class="panel"><form onsubmit="startTrip(event)"><label for="city">Cidade</label><input id="city" list="cities" required placeholder="Pesquisa Lisboa, Paris ou Roma" value="${esc(trip.city)}"><datalist id="cities">${Object.keys(catalog).map(c=>`<option value="${c}">`).join('')}</datalist><p class="muted">Cidades disponíveis nesta demonstração: Lisboa, Paris e Roma.</p><div class="grid"><div><label for="start">Data de início</label><input type="date" id="start" required value="${trip.start}"></div><div><label for="end">Data de fim</label><input type="date" id="end" required value="${trip.end}"></div></div><div id="error" role="alert"></div><p><button>Continuar</button></p></form></div>`)}function error(msg){$('error').innerHTML=`<div class="warn">${esc(msg)}</div>`}function startTrip(e){e.preventDefault();let city=Object.keys(catalog).find(c=>c.toLowerCase()===$('city').value.trim().toLowerCase());let start=$('start').value,end=$('end').value;let days=(Date.parse(end)-Date.parse(start))/86400000+1;if(!city)return error('Seleciona uma das cidades de demonstração.');if(!Number.isInteger(days)||days<1||days>30)return error('Seleciona datas válidas, até 30 dias.');if(trip.city!==city)trip.places=[];Object.assign(trip,{city,start,end,days});trip.places=trip.places.filter(p=>!p.booking||dates().includes(p.booking.date));placesView()}
// Seleção de locais. A pesquisa e a lista têm áreas independentes de atualização.
function placesView(){
 screen(`<div class="places-page workspace">
  <div class="intro">
   ${steps(1)}
   <h1>O que queres visitar?</h1>
   <div class="places-summary">
    <strong>${esc(trip.city)} · ${trip.days} ${trip.days===1?'dia':'dias'} · <span id="places-total"></span></strong>
    <span class="places-advice">${placeIcon('info')} Recomendamos 4 locais por dia para explorares a cidade ao teu ritmo.</span>
   </div>
  </div>
  <div class="split">
   <section class="pane places-pane" aria-labelledby="places-search-title">
    <h2 id="places-search-title">Adicionar locais</h2>
    <label for="search">Pesquisar local</label>
    <div class="places-search">
     ${placeIcon('search')}
     <input id="search" type="text" oninput="results()" placeholder="Ex.: museu, jardim…" autocomplete="off">
     <button id="places-clear" class="places-icon-button" type="button" aria-label="Limpar pesquisa" onclick="clearPlaceSearch()" hidden>${placeIcon('close')}</button>
    </div>
    <div id="error" role="alert"></div>
    <div id="results" class="places-scroll" aria-live="polite"></div>
   </section>
   <section class="pane right places-pane" aria-labelledby="places-list-title">
    <div class="places-list-heading">
     <h2 id="places-list-title">A tua lista</h2>
     <span id="places-count" aria-live="polite"></span>
    </div>
    <progress id="places-progress" aria-label="Locais adicionados face ao limite de locais"></progress>
    <div id="places-list" class="places-scroll" role="region" aria-label="Locais adicionados" tabindex="0"></div>
   </section>
  </div>
  <div class="places-actions"><div>
   <button class="secondary" onclick="setup()"><span class="places-back-arrow">${homeIcon('arrow')}</span> Voltar</button>
   <button id="places-create" onclick="generate()">Criar itinerário ${homeIcon('arrow')}</button>
  </div></div>
 </div>`);
 renderDraftPlaces();
 results();
}

function placeIcon(name){
 const shapes={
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
  .map(p=>({name:p[0],lat:p[1],lon:p[2],address:'Lista local de demonstração'}));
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
 $('results').querySelectorAll('[data-place-hit]').forEach(button=>{
  const hit=searchHits[Number(button.dataset.placeHit)],added=isDraftPlace(hit.name);
  button.classList.toggle('secondary',added);
  button.textContent=added?'✓ Adicionado':'+ Adicionar';
  button.disabled=added;
  button.setAttribute('aria-label',added?`${hit.name} adicionado`:`Adicionar ${hit.name}`);
 });
}
function addHit(i){
 const h=searchHits[i];
 if(!h||isDraftPlace(h.name))return;
 if(h.lat==null||h.lon==null)return error('Este local não tem coordenadas válidas.');
 if(trip.places.length>=trip.days*4)return error('Atingiste o limite de locais.');
 trip.places.push({name:h.name,lat:h.lat,lon:h.lon,category:h.category,duration:60,open:0,close:24,must:false,booking:null,visited:false});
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
// Tempos/distâncias reais do Google Maps por troço ("origem|destino"); fallback geométrico.
let geoWalk={},geoTransit={},geoStatus='estimativa';
// Distância em linha reta, ajustada por um fator aproximado: usada só quando não há rota do Google.
function straight(a,b){if(!a||!b)return 0;let r=Math.PI/180;return 6371*2*Math.asin(Math.sqrt(Math.sin((b.lat-a.lat)*r/2)**2+Math.cos(a.lat*r)*Math.cos(b.lat*r)*Math.sin((b.lon-a.lon)*r/2)**2))*1.25}
function distance(a,b){if(!a||!b)return 0;let c=geoWalk[a.name+'|'+b.name];return c?c.m/1000:straight(a,b)}function walk(a,b){if(!a||!b)return 0;let c=geoWalk[a.name+'|'+b.name];return c?Math.max(1,Math.round(c.sec/60)):Math.ceil(straight(a,b)/4.5*60)}function minutes(s){let [h,m]=s.split(':').map(Number);return h*60+m}
// Vai buscar ao Google Maps os tempos/distâncias entre todos os locais do roteiro.
async function loadMatrix(points,mode){if(!points||points.length<2)return{};const res=await fetch('/.netlify/functions/maps',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({task:'matrix',mode,points:points.map(p=>({lat:p.lat,lon:p.lon}))})});const data=await res.json().catch(()=>({}));if(!res.ok)throw new Error(data.error||('Erro '+res.status));const names=points.map(p=>p.name),map={};(data.cells||[]).forEach(c=>{const a=names[c.o],b=names[c.d];if(a&&b)map[a+'|'+b]={sec:c.sec,m:c.m}});return map}
// Simula uma sequência diária: respeita abertura, duração, deslocação e horas fixas.
function schedule(list){let time=9*60,prev=null,out=[];for(let p of list){let travel=walk(prev,p),arrival=Math.max(time+travel,p.open*60),start=p.booking?minutes(p.booking.time):arrival;if(!Number.isFinite(start)||start<arrival||start+p.duration>Math.min(19*60,p.close*60))return null;out.push({name:p.name,start,end:start+p.duration,travel,km:distance(prev,p)});time=start+p.duration;prev=p}return out}
// Testa todas as ordens possíveis (máximo de quatro visitas por dia).
function best(list){if(list.length>4)return null;let winner=null,score=Infinity;function perm(left,seq){if(!left.length){let s=schedule(seq);if(s){let cost=s.reduce((a,b)=>a+b.travel,0)*2+(s.at(-1)?.end||540)/60;if(cost<score){score=cost;winner=s}}return}left.forEach((p,i)=>perm(left.filter((_,j)=>i!==j),[...seq,p]))}perm(list,[]);return winner}
// Sugestões de transporte já pedidas à IA, indexadas pelo troço (origem → destino).
let aiTransport={byLeg:{}};
// Junta locais geograficamente próximos no mesmo dia, com reservas fixas sempre respeitadas.
function cluster(places,dayCount,dayOfBooking){
 const groups=Array.from({length:dayCount},()=>[]),free=[],overflow=[];
 for(const s of places){const d=s.booking?dayOfBooking[s.booking.date]:undefined;if(d==null)free.push(s);else if(groups[d].length<4)groups[d].push(s);else overflow.push(s)}
 const centre=g=>({lat:g.reduce((a,p)=>a+p.lat,0)/g.length,lon:g.reduce((a,p)=>a+p.lon,0)/g.length});
 // Trata primeiro os locais mais afastados do centro: evitam ficar "encalhados" no último dia com espaço.
 const middle={lat:places.reduce((a,p)=>a+p.lat,0)/places.length,lon:places.reduce((a,p)=>a+p.lon,0)/places.length};
 free.sort((a,b)=>distance(middle,b)-distance(middle,a));
 // Sementes dos dias vazios: o local livre mais afastado dos grupos já formados.
 for(let d=0;d<dayCount;d++){
  if(groups[d].length)continue;
  const seeded=groups.filter(g=>g.length);let pick=-1,far=-1;
  free.forEach((p,i)=>{const near=seeded.length?Math.min(...seeded.map(g=>distance(centre(g),p))):1e9;if(near>far){far=near;pick=i}});
  if(pick>=0)groups[d].push(free.splice(pick,1)[0]);
 }
 // Cada local livre restante cola ao grupo mais próximo que ainda tenha espaço.
 for(const p of free){
  let pickD=-1,bestD=Infinity;
  for(let d=0;d<dayCount;d++){
   if(groups[d].length>=4||!groups[d].length)continue;
   const dist=distance(centre(groups[d]),p);
   if(dist<bestD){bestD=dist;pickD=d}
  }
  if(pickD<0)overflow.push(p);else groups[pickD].push(p);
 }
 return {groups,overflow};
}
async function generate(){for(let p of trip.places){if(p.booking&&(!dates().includes(p.booking.date)||!p.booking.time))return error('Confirma a data e hora de todas as reservas.')}const box=$('error');if(box)box.innerHTML='<div class="warn">A calcular distâncias reais no Google Maps…</div>';geoWalk={};geoTransit={};geoStatus='google';try{geoWalk=await loadMatrix(trip.places,'WALK')}catch(err){geoStatus='estimativa'}const dayList=dates(),dayOfBooking={};dayList.forEach((d,i)=>dayOfBooking[d]=i);const {groups,overflow}=cluster(trip.places,dayList.length,dayOfBooking);aiTransport={byLeg:{}};trip.plan=[];trip.unscheduled=overflow.map(p=>p.name);groups.forEach(g=>{let ordered=best(g);if(ordered){trip.plan.push(ordered);return}
 // Rede de segurança: se o grupo não couber de uma vez, encaixa visita a visita.
 let day=[];for(const p of g){let candidate=best([...day.map(v=>trip.places.find(x=>x.name===v.name)),p]);if(candidate)day=candidate;else trip.unscheduled.push(p.name)}trip.plan.push(day)});persist();day=0;planView()}
// Mapa esquemático: posições relativas e linhas entre os locais, sem cartografia real.
function mapSvg(list){if(!list.length)return '<p style="padding:20px">Sem visitas neste dia.</p>';let ps=list.map(v=>trip.places.find(p=>p.name===v.name)),xs=ps.map(p=>p.lon),ys=ps.map(p=>p.lat),minX=Math.min(...xs),minY=Math.min(...ys),dx=Math.max(...xs)-minX,dy=Math.max(...ys)-minY;let pts=ps.map(p=>[dx?45+(p.lon-minX)/dx*310:200,dy?255-(p.lat-minY)/dy*210:150]);return `<svg viewBox="0 0 400 300" role="img" aria-label="Mapa esquemático das visitas"><rect width="400" height="300" fill="#e5efe5"/>${Array.from({length:8},(_,i)=>`<path d="M${i*60} 0 L${i*60-80} 300 M0 ${i*48} L400 ${i*48+30}" stroke="white" stroke-width="10"/>`).join('')}<path d="M0 280 Q180 220 400 285" stroke="#a4dcec" stroke-width="45" fill="none"/><polyline points="${pts.map(p=>p.join(',')).join(' ')}" fill="none" stroke="#007bb9" stroke-width="5" stroke-dasharray="7 5"/>${pts.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="16" fill="#007bb9" stroke="white" stroke-width="3"/><text x="${x}" y="${y+5}" text-anchor="middle" fill="white" font-size="14">${i+1}</text>`).join('')}</svg>`}
function planView(){let list=trip.plan[day],km=list.reduce((a,b)=>a+b.km,0),walkTime=list.reduce((a,b)=>a+b.travel,0);screen(`${steps(2)}<span class="tag">O teu roteiro</span><h1>${esc(trip.city)}, à tua maneira.</h1><p>${dateLabel(trip.start)} – ${dateLabel(trip.end)} · ${trip.days} dias</p><div class="row">${dates().map((d,i)=>`<button class="day ${day===i?'active':''}" onclick="day=${i};planView()">Dia ${i+1} · ${dateLabel(d)}</button>`).join('')}</div>${trip.unscheduled.length?`<div class="warn"><strong>Locais não agendados (${trip.unscheduled.length})</strong><p>Não foi possível encaixar estas visitas nos horários e limites definidos.</p>${trip.unscheduled.map(n=>`<div class="item row"><span class="grow">${esc(n)} ${trip.places.find(p=>p.name===n).must?'· Obrigatório':''}</span><button class="secondary small" onclick="removeVisit(${trip.places.findIndex(p=>p.name===n)})">Retirar</button></div>`).join('')}</div>`:''}<div class="grid"><section class="panel"><h2>Dia ${day+1} · Agenda</h2><p class="muted">${list.length} visitas · ${km.toFixed(1)} km · ${walkTime} min a pé ${geoStatus==='google'?'(Google Maps)':'(estimativa)'}</p>${list.map((v,i)=>{let p=trip.places.find(p=>p.name===v.name),idx=trip.places.indexOf(p);return `<div class="item">${i?`<p class="muted">↓ ${v.travel} min a pé · ${v.km.toFixed(1)} km</p>${legNote(list[i-1].name,v.name)}`:''}<div class="time">${fmt(v.start)} – ${fmt(v.end)}</div><h3 class="${p.visited?'done':''}">${i+1}. ${esc(p.name)}</h3>${p.must?'<span class="tag">Obrigatório</span> ':''}${p.booking?'<span class="tag">Reserva fixa</span>':''}<label><input type="checkbox" ${p.visited?'checked':''} onchange="visit(${idx},this.checked)"> Visitado</label><div class="row"><button class="secondary small" onclick="removeVisit(${idx})">Retirar</button>${!p.booking&&trip.days>1?`<select aria-label="Mover ${esc(p.name)}" class="grow" onchange="moveVisit(${idx},Number(this.value))"><option value="${day}">Mover para outro dia</option>${dates().map((d,j)=>j!==day?`<option value="${j}">Dia ${j+1}</option>`:'').join('')}</select>`:''}</div></div>`}).join('')||'<p>Dia livre.</p>'}${list.length>1?`<p><button class="secondary small" id="transport-btn" onclick="suggestTransport()">Sugerir transportes com IA</button></p><div id="transport-status"></div>`:'<p class="muted">Precisas de pelo menos duas visitas no mesmo dia para receberes sugestões de transporte.</p>'}</section><section class="panel"><h2>O teu percurso</h2><div class="map">${mapSvg(list)}</div><p class="muted">Mapa esquemático, sem ruas reais. ${geoStatus==='google'?'Distâncias e tempos reais do Google Maps.':'Distâncias e tempos aproximados.'}</p>${list.length?`<a target="_blank" rel="noopener" href="https://www.google.com/maps/dir/${list.map(v=>encodeURIComponent(v.name+', '+trip.city)).join('/')}/">Consultar locais no Google Maps ↗</a>`:''}</section></div><section class="panel"><h2>Sugestão da IA</h2><p class="muted">Pede à IA uma ordem e horários alternativos para este dia. A chave da OpenAI fica no servidor e nunca é enviada para o browser.</p><div id="ai-box"><p class="muted">Ainda sem sugestão. Clica em «Sugerir com IA».</p></div><p><button id="ai-btn" onclick="suggestWithAI()">Sugerir com IA</button></p></section><div class="row"><button class="secondary" onclick="home()">Os meus roteiros</button><button class="secondary" onclick="if(confirm('Reorganizar todas as visitas?'))placesView()">Editar lista de locais</button></div>`)}
// Alterações ao roteiro: recalcula apenas os dias afetados e guarda o resultado.
function visit(i,checked){trip.places[i].visited=checked;persist();planView()}function removeVisit(i){if(!confirm('Retirar este local do roteiro?'))return;let name=trip.places[i].name;trip.places.splice(i,1);trip.plan=trip.plan.map(s=>s.some(v=>v.name===name)?best(s.filter(v=>v.name!==name).map(v=>trip.places.find(p=>p.name===v.name))):s);trip.unscheduled=trip.unscheduled.filter(n=>n!==name);persist();planView()}function moveVisit(i,target){if(target===day)return;let p=trip.places[i];if(p.booking){alert('Uma reserva fixa não pode ser movida.');return planView()}let dest=best([...trip.plan[target].map(v=>trip.places.find(x=>x.name===v.name)),p]);if(!dest){alert('Não é possível mover: horários, deslocações ou limite diário incompatíveis.');return planView()}trip.plan[day]=best(trip.plan[day].filter(v=>v.name!==p.name).map(v=>trip.places.find(x=>x.name===v.name)));trip.plan[target]=dest;persist();day=target;planView()}
// Chama a função Netlify, que fala com a OpenAI sem expor a chave no cliente.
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
// Mostra a sugestão de transporte já recebida para o troço entre dois locais.
function legNote(from,to){const t=aiTransport.byLeg[from+'|'+to],tr=geoTransit[from+'|'+to];return (tr?`<p class="muted">Transportes públicos: ${Math.round(tr.sec/60)} min (Google Maps)</p>`:'')+(t?`<p class="muted">➜ Sugestão: <strong>${esc(t.mode)}</strong>${t.note?' — '+esc(t.note):''}</p>`:'')}
// Pede à IA o meio de transporte mais adequado para cada troço do dia.
async function suggestTransport(){
 const list=trip.plan[day];
 if(list.length<2)return;
 const box=$('transport-status'),btn=$('transport-btn');
 if(btn)btn.disabled=true;
 if(box)box.innerHTML='<p class="muted">A consultar o Google Maps e a IA…</p>';
 try{
  const pts=list.map(v=>trip.places.find(p=>p.name===v.name));
  try{geoTransit=await loadMatrix(pts,'TRANSIT')}catch(e){geoTransit={}}
  const legs=[];for(let i=1;i<list.length;i++){const from=list[i-1].name,to=list[i].name,w=geoWalk[from+'|'+to],t=geoTransit[from+'|'+to];legs.push({from,to,km:Number(list[i].km.toFixed(2)),walk:list[i].travel,walkMin:w?Math.round(w.sec/60):null,transitMin:t?Math.round(t.sec/60):null})}
  const res=await fetch('/.netlify/functions/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({task:'transport',city:trip.city,date:dates()[day],legs})});
  const data=await res.json().catch(()=>({}));
  if(!res.ok)throw new Error(data.error||('Erro '+res.status+' ao contactar a IA.'));
  if(!Array.isArray(data.legs)||!data.legs.length)throw new Error('A IA não devolveu sugestões de transporte.');
  data.legs.forEach((l,i)=>{const leg=legs[i];if(leg)aiTransport.byLeg[leg.from+'|'+leg.to]={mode:l.mode,note:l.note}});
  planView();
 }catch(err){
  if(box)box.innerHTML='<div class="warn" role="alert">Não foi possível obter sugestões de transporte: '+esc(err.message)+'</div>';
  if(btn)btn.disabled=false;
 }
}
// A homepage é pública, incluindo em modo de demonstração.
home();
