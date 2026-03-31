// app.js — CC Entrega de Turno v2.0 — GitHub Pages

const TEAMS_WEBHOOK = 'https://walmart.webhook.office.com/webhookb2/dee61388-3005-4272-a92d-ec81ab38289e@3cbcc3d3-094d-4006-9849-0d11d61f484d/IncomingWebhook/54a1287e829a491393ad9e6029d19ceb/be40f367-305c-4a08-9be4-088f72eabea9/V253SuEsT-eFTtMgIhtesjMX6nUZ0oLGgB1pp8xfzP3GI1';

const P_MAP  = {'1':'P1 Crítico','2':'P2 Alto','3':'P3 Medio','4':'P4 Bajo','5':'P5 Mínimo'};
const ST_MAP = {'1':'Nuevo','2':'En Progreso','3':'En Espera','4':'Resuelto','5':'Cerrado','6':'Cancelado','11':'Pendiente','15':'Cerrado'};
const ST_CLS = {'1':'st-o','2':'st-p','11':'st-o','15':'st-c','4':'st-c','5':'st-c'};
const CH_MAP = {'1':'Abierto','2':'En Trabajo','3':'Cerrado','4':'Cancelado'};
const P_ICON = {'1':'🔴','2':'🟠','3':'🟡','4':'🟢','5':'⚪'};

const S = { inc:[], chg:[], dynaImg:null };
const $ = id => document.getElementById(id);
const pad = n => String(n).padStart(2,'0');
const get = (r,k) => { try{ return r[k]?.display_value??r[k]?.value??r[k]??'—'; }catch(e){ return '—'; }};

function toast(msg, type='ok') {
  try{ const t=$('toast'); t.textContent=msg; t.className='toast '+type+' show'; setTimeout(()=>t.classList.remove('show'),3500); }catch(e){}
}
function dot(id,st){ try{ const e=$(id); if(e) e.className='sb-dot '+st; }catch(e){} }

function setExtStatus(type, msg) {
  try{ const el=$('ext-status'); el.className='ext-status '+type; el.textContent=msg; }catch(e){}
}

// ── CLOCK ─────────────────────────────────────────────────────────────────────
function getShift(h){
  if(h>=6&&h<14)  return { name:'Turno Mañana',  cls:'morning'   };
  if(h>=14&&h<22) return { name:'Turno Tarde',   cls:'afternoon' };
  return                  { name:'Turno Noche',  cls:'night'     };
}
function tick(){
  try{
    const now=new Date(),h=now.getHours();
    $('clock').textContent=pad(h)+':'+pad(now.getMinutes())+':'+pad(now.getSeconds());
    const sh=getShift(h); const pill=$('shift-pill');
    pill.textContent=sh.name; pill.className='shift-pill '+sh.cls;
    const s=h>=6&&h<14?6:h>=14&&h<22?14:22, e=s===6?14:s===14?22:6;
    $('corte-lbl').textContent='Corte '+pad(s)+':00 – '+pad(e)+':00 hrs';
    $('page-sub').textContent='Estatus al corte de las '+pad(h)+':'+pad(now.getMinutes())+' hrs';
  }catch(e){}
}
setInterval(tick,1000); tick();

// ── TOGGLE / NAV ──────────────────────────────────────────────────────────────
document.querySelectorAll('.card-hd').forEach(hd=>{
  hd.addEventListener('click',()=>{
    try{ const b=$(hd.dataset.body),c=$(hd.dataset.chev); if(!b) return;
      const o=b.classList.contains('open'); b.classList.toggle('open',!o); if(c) c.classList.toggle('open',!o);
    }catch(e){}
  });
});
document.querySelectorAll('.sb-btn').forEach(btn=>{
  btn.addEventListener('click',()=>{
    try{ document.querySelectorAll('.sb-btn').forEach(b=>b.classList.remove('active')); btn.classList.add('active');
      const t=$(btn.dataset.target); if(t) t.scrollIntoView({behavior:'smooth',block:'start'});
    }catch(e){}
  });
});

// ── RENDER ────────────────────────────────────────────────────────────────────
function renderDyna(dataUrl, error) {
  try{
    const wrap=$('dyna-wrap');
    if(dataUrl){
      S.dynaImg=dataUrl;
      wrap.innerHTML='<img src="'+dataUrl+'" alt="Dynatrace">';
      $('chip-dyna').textContent='✓ Capturado'; $('chip-dyna').className='chip green';
      dot('dot-dyna','ok');
    } else {
      wrap.innerHTML='<div class="placeholder"><div style="font-size:26px;margin-bottom:8px">⚠️</div>'+(error||'No se pudo capturar')+'</div>';
      $('chip-dyna').textContent='Error'; $('chip-dyna').className='chip red';
      dot('dot-dyna','fail');
    }
  }catch(e){}
}

function renderInc(records, error) {
  try{
    const chip=$('chip-inc'), cont=$('body-inc');
    if(error && !records.length){
      chip.textContent='Error'; chip.className='chip red'; dot('dot-inc','fail');
      cont.innerHTML='<div class="empty"><div class="ei">❌</div><p>'+error+'</p></div>'; return;
    }
    S.inc=records;
    if(!records.length){
      chip.textContent='Sin abiertos'; chip.className='chip gray'; dot('dot-inc','ok');
      cont.innerHTML='<div class="empty"><div class="ei">✅</div><p>Sin folios abiertos en los últimos 15 días</p></div>'; return;
    }
    chip.textContent=records.length+' abierto'+(records.length>1?'s':'');
    chip.className='chip yellow'; dot('dot-inc','ok');
    const rows=records.map(r=>{
      const p=get(r,'priority'),st=get(r,'state');
      const sc=Number(p)<=1?'s1':Number(p)==2?'s2':Number(p)==3?'s3':'s4';
      return '<tr>'
        +'<td><span class="tnum">'+get(r,'number')+'</span></td>'
        +'<td><span class="sv '+sc+'">'+(P_MAP[String(p)]||'P'+p)+'</span></td>'
        +'<td><span class="stt '+(ST_CLS[String(st)]||'st-o')+'">'+(ST_MAP[String(st)]||st)+'</span></td>'
        +'<td>'+get(r,'short_description')+'</td>'
        +'<td style="font-size:11px;font-family:var(--mono);color:var(--mt)">'+get(r,'sys_created_by')+'</td>'
        +'<td style="font-size:11px;font-family:var(--mono);color:var(--mt)">'+String(get(r,'sys_created_on')).slice(0,10)+'</td>'
        +'</tr>';
    }).join('');
    cont.innerHTML='<div class="tw"><table class="dt"><thead><tr><th>Ticket</th><th>Prioridad</th><th>Estado</th><th>Descripción</th><th>Creado por</th><th>Fecha</th></tr></thead><tbody>'+rows+'</tbody></table></div>';
  }catch(e){ $('body-inc').innerHTML='<div class="empty"><div class="ei">❌</div><p>Error: '+e.message+'</p></div>'; }
}

function renderChg(records, error) {
  try{
    const chip=$('chip-chg'), cont=$('body-chg');
    if(error && !records.length){
      chip.textContent='Error'; chip.className='chip red'; dot('dot-chg','fail');
      cont.innerHTML='<div class="empty"><div class="ei">❌</div><p>'+error+'</p></div>'; return;
    }
    S.chg=records;
    if(!records.length){
      chip.textContent='Sin tareas'; chip.className='chip gray'; dot('dot-chg','ok');
      cont.innerHTML='<div class="empty"><div class="ei">✅</div><p>Sin tareas asignadas al área</p></div>'; return;
    }
    chip.textContent=records.length+' cambio'+(records.length>1?'s':'');
    chip.className='chip green'; dot('dot-chg','ok');
    const items=records.map(r=>'<div class="chg-item">'
      +'<div class="chg-top"><span class="chg-num">'+(get(r,'change_request')||get(r,'number'))+'</span>'
      +'<span class="chip green">'+(CH_MAP[String(get(r,'state'))]||get(r,'state'))+'</span></div>'
      +'<div class="chg-desc">'+get(r,'short_description')+'</div>'
      +'<div class="chg-dt">📅 '+get(r,'start_date')+' → '+get(r,'end_date')+'</div>'
      +'</div>').join('');
    cont.innerHTML='<div class="chg-list">'+items+'</div>';
  }catch(e){ $('body-chg').innerHTML='<div class="empty"><div class="ei">❌</div><p>Error: '+e.message+'</p></div>'; }
}

// ── ESCUCHAR postMessage DE LA EXTENSIÓN ──────────────────────────────────────
window.addEventListener('message', e => {
  try{
    if (e.data?.source !== 'CC_EXT') return;
    const msg = e.data;

    if (msg.type === 'EXT_READY') {
      setExtStatus('loading','🔄 Cargando datos...');
      window.postMessage({ source:'CC_APP', type:'REQUEST_DATA' }, '*');
    }

    if (msg.type === 'LOADING') {
      setExtStatus('loading','🔄 Obteniendo datos...');
      dot('dot-dyna','busy'); dot('dot-inc','busy'); dot('dot-chg','busy');
    }

    if (msg.type === 'DATA') {
      setExtStatus('ready','✅ Datos cargados');
      renderDyna(msg.dynaImg, msg.errors?.dyna);
      renderInc(msg.incidentes||[], msg.errors?.inc);
      renderChg(msg.cambios||[], msg.errors?.chg);
      toast('Datos cargados correctamente ✓');
    }

    if (msg.type === 'ERROR') {
      setExtStatus('error','❌ '+(msg.error||'Error'));
      toast(msg.error||'Error de extensión','er');
    }
  }catch(e){}
});

// Si la extensión ya estaba lista antes de que la página cargara, pedir datos
window.addEventListener('DOMContentLoaded', () => {
  setTimeout(() => {
    // Si en 30s no llegaron datos, mostrar aviso
    setTimeout(() => {
      if (!S.inc.length && !S.chg.length && !S.dynaImg) {
        setExtStatus('error','❌ Sin datos — ¿extensión instalada?');
      }
    }, 30000);
  }, 500);
});

// ── NOTAS / SESIONES ──────────────────────────────────────────────────────────
$('txt-notes').addEventListener('input', ()=>dot('dot-notes','ok'));
$('txt-ses').addEventListener('input',   ()=>dot('dot-ses','ok'));

// ── REFRESH ───────────────────────────────────────────────────────────────────
$('btn-refresh').addEventListener('click', () => {
  try{
    setExtStatus('loading','🔄 Recargando...');
    dot('dot-dyna','busy'); dot('dot-inc','busy'); dot('dot-chg','busy');
    window.postMessage({ source:'CC_APP', type:'REQUEST_DATA' }, '*');
    toast('Recargando datos...','wn');
  }catch(e){}
});

// ── ENVIAR A TEAMS ────────────────────────────────────────────────────────────
$('btn-send').addEventListener('click', async () => {
  try{
    const btn=$('btn-send'), txt=$('btn-send-txt');
    btn.disabled=true; txt.innerHTML='<span class="spin"></span> Enviando...';
    toast('Enviando a Teams...','wn');

    const now   = new Date();
    const hora  = pad(now.getHours())+':'+pad(now.getMinutes());
    const fecha = pad(now.getDate())+'-'+pad(now.getMonth()+1)+'-'+now.getFullYear();
    const h     = now.getHours();
    const sName = $('sel-sender').value;
    const shift = h>=6&&h<14?'Turno Mañana (06:00–14:00)':h>=14&&h<22?'Turno Tarde (14:00–22:00)':'Turno Noche (22:00–06:00)';

    const blocks = [
      { type:'Container', style:'emphasis', bleed:true, items:[
        { type:'TextBlock', text:'🏪 **Entrega de Turno — Command Center**', weight:'Bolder', size:'Medium', wrap:true },
        { type:'TextBlock', text:'📅 '+fecha+' · ⏰ '+hora+' hrs · 🔄 '+shift+' · 👤 '+sName, spacing:'None', isSubtle:true, wrap:true }
      ]},
      { type:'TextBlock', text:'**📸 Alertas Dynatrace**', weight:'Bolder', spacing:'Medium' },
      S.dynaImg
        ? { type:'Image', url:S.dynaImg, size:'Stretch', altText:'Dynatrace' }
        : { type:'TextBlock', text:'_Screenshot no disponible_', isSubtle:true, spacing:'Small' },
      { type:'TextBlock', text:'**🎫 Incidentes Abiertos — últimos 15 días**', weight:'Bolder', spacing:'Medium' },
      { type:'TextBlock', spacing:'Small', wrap:true, text: S.inc.length
          ? S.inc.map(r=>(P_ICON[String(get(r,'priority'))]||'⚫')+' **'+get(r,'number')+'** | '+(ST_MAP[String(get(r,'state'))]||get(r,'state'))+' | '+get(r,'short_description')).join('\n\n')
          : 'Sin folios abiertos en los últimos 15 días ✅' },
      { type:'TextBlock', text:'**🔧 Cambios Activos**', weight:'Bolder', spacing:'Medium' },
      { type:'TextBlock', spacing:'Small', wrap:true, text: S.chg.length
          ? S.chg.map(r=>'🔧 **'+(get(r,'change_request')||get(r,'number'))+'** — '+get(r,'short_description')+'\n📅 '+get(r,'start_date')+' → '+get(r,'end_date')).join('\n\n')
          : 'Sin tareas asignadas al área ✅' },
      { type:'TextBlock', text:'**📝 Notas**', weight:'Bolder', spacing:'Medium' },
      { type:'TextBlock', text:$('txt-notes').value.trim()||'N/A', wrap:true, spacing:'Small' },
      { type:'TextBlock', text:'**📡 Sesiones**', weight:'Bolder', spacing:'Medium' },
      { type:'TextBlock', text:$('txt-ses').value.trim()||'N/A', wrap:true, spacing:'Small' }
    ];

    const payload = {
      type:'message',
      attachments:[{ contentType:'application/vnd.microsoft.card.adaptive', content:{
        $schema:'http://adaptivecards.io/schemas/adaptive-card.json',
        type:'AdaptiveCard', version:'1.4', body:blocks
      }}]
    };

    // Enviar directo desde la página — GitHub Pages no tiene restricción de CORS para webhooks de Teams
    const ctrl = new AbortController();
    const tid  = setTimeout(()=>ctrl.abort(), 15000);
    const r    = await fetch(TEAMS_WEBHOOK, {
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify(payload),
      signal:ctrl.signal
    });
    clearTimeout(tid);

    btn.disabled=false; txt.textContent='📨 Enviar a Teams';

    if(r.ok || r.type==='opaque'){
      toast('✅ Entrega enviada a Teams','ok');
    } else {
      throw new Error('HTTP '+r.status);
    }
  }catch(e){
    $('btn-send').disabled=false; $('btn-send-txt').textContent='📨 Enviar a Teams';
    toast('❌ Error: '+(e.name==='AbortError'?'Timeout':''+e.message),'er');
  }
});
