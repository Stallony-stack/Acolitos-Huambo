
const API_URL="https://script.google.com/macros/s/AKfycbxbZsQXmMGzkE8u3nKRd4Fg2wc9-PHwH6qVRf5X7Iyd1J8fXRjA3v_v-_k2OFj9uHc/exec";
const LOGO=IMGS.logo,IMG={b:IMGS.b,s:IMGS.s,a:IMGS.a};let SIGC="";
const APROV=["Administrador","Tesoureiro","Coordenador arquidiocesano","Secretário"];
const $=s=>document.querySelector(s),esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
let T=null,ME=null,D={pars:[],M:[],Q:[],A:[],I:[],Prog:[],Lit:[],atr:[],F:[],cfg:{T:[],P:[],min:10},hoje:{}},tab="inicio";
const READS=["lista","galeria","coord","ficha","extra","dividas","acessos","bib"];
const ckey=b=>"ac:"+(window.__U||"")+":"+b.fn+":"+JSON.stringify(b.a||{});
const setOff=on=>{let o=document.getElementById("off");if(on&&!o){o=document.createElement("div");o.id="off";o.textContent="📴 Sem ligação — a mostrar os últimos dados guardados (só consulta).";document.body.insertBefore(o,document.body.firstChild)}if(!on&&o)o.remove()};
const rpc=async body=>{
  if(API_URL.indexOf("http")!==0)throw new Error("Falta colar o URL do Apps Script no ficheiro index.html (API_URL).");
  const rd=!!body.fn&&READS.includes(body.fn)&&(body.fn!=="ficha"||(typeof ME!=="undefined"&&ME&&body.a&&body.a.codigo===ME.cod));
  const cached=()=>{try{return localStorage.getItem(ckey(body))}catch(e){return null}};
  if(body.t==="offline"){const c=rd?cached():null;if(c){setOff(true);return JSON.parse(c)}throw new Error(rd?"Sem dados guardados para esta página.":"Sem ligação à internet: esta acção só funciona online.")}
  let d;
  try{const r=await fetch(API_URL,{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify(body)});d=await r.json()}
  catch(e){if(rd){const c=cached();if(c){setOff(true);return JSON.parse(c)}}
   throw new Error(body.fn&&!rd?"Sem ligação à internet: esta acção só funciona online.":"Sem ligação ao servidor. Verifique a internet e tente de novo.")}
  if(!d.ok)throw new Error(d.e||"Erro no servidor.");
  setOff(false);
  if(rd){try{const s=JSON.stringify(d.r);if(s.length<1.2e6)localStorage.setItem(ckey(body),s)}catch(e){}}
  return d.r};
const call=(fn,a)=>rpc({t:T,fn,a});
const srv=(f,...a)=>rpc({op:f,a});
const err=e=>{$("#err").textContent=(e&&e.message||e||"").replace(/^Error: /,"");setTimeout(()=>$("#err").textContent="",6000)};
const opt=a=>a.map(x=>`<option>${esc(x)}</option>`).join("");
const vigs=()=>[...new Set(D.pars.map(p=>p.v))];
function geo(v,p){v.innerHTML=opt(vigs());const f=()=>p.innerHTML=opt(D.pars.filter(x=>x.v===v.value).map(x=>x.p));v.onchange=f;f()}

$("#toReg").onclick=async()=>{$("#fl").hidden=true;$("#fr").hidden=false;if($("#rv").children.length)return;try{const P=await srv("paroquias");$("#rv").innerHTML=opt(Object.keys(P));const f=()=>$("#rp").innerHTML=opt(P[$("#rv").value]);$("#rv").onchange=f;f()}catch(x){err(x)}};
$("#toLog").onclick=()=>{$("#fr").hidden=true;$("#fl").hidden=false};
$("#fl").onsubmit=async e=>{e.preventDefault();const f=e.target;try{const r=await srv("entrar",f.user.value,f.pass.value);T=r.t;ME=r.me;if(r.trocar){pwForm(true);return}await abrir()}catch(x){err(x)}};
$("#fr").onsubmit=async e=>{e.preventDefault();const o=Object.fromEntries(new FormData(e.target));try{alert(await srv("pedir",o));e.target.reset();$("#toLog").click()}catch(x){err(x)}};
$("#out").onclick=()=>location.reload();

async function load(){D=await call("lista")}
function setup(){
 geo($("#mv"),$("#mp"));geo($("#qv"),$("#qpp"));
 $("#tabs").innerHTML=[["inicio","Início"],["membros","Membros"],["insc","Inscrições"],["quotas","Quotas"],["prog","Programa"],["lit","Liturgia"],["gal","Galeria"],["bib","Biblioteca"],["form","Formação"],["rel","Relatórios"]].map(([k,n])=>`<button data-k="${k}" class="${k===tab?"on":""}">${n}</button>`).join("");
}
$("#tabs").onclick=e=>{if(e.target.dataset.k){tab=e.target.dataset.k;setup();draw()}};
function draw(){$("#fs").hidden=ME.role!=="Administrador";
 ["inicio","membros","insc","quotas","prog","lit","gal","bib","form","rel"].forEach(k=>$("#s-"+k).hidden=k!==tab);
 const q=$("#q").value.toLowerCase();
 $("#lm").innerHTML=D.M.filter(m=>(m["Código"]+m["Nome"]+m["Paróquia"]).toLowerCase().includes(q)).map(m=>`<li><div><b>${esc(m["Código"])}</b> ${esc(m["Nome"])}<small>${esc(m["Tipo"])} · ${esc(m["Paróquia"])}</small></div>${m["TemFoto"]?`<button class="x" data-f="${esc(m["Código"])}">Ficha</button>`:`<button class="x" data-ph="${esc(m["Código"])}">Adicionar foto</button>`}</li>`).join("")||'<li class="mute">Nenhum membro.</li>';
 $("#act").innerHTML=D.A.map(a=>`<option value="${a.ID}">${esc(a["Título"])} (${esc(a["Data"])})</option>`).join("")||"<option value=''>Sem actividades</option>";
 drawIns();
 const ind=$("#qt").value==="Individual";$("#qc").hidden=!ind;$("#qg").hidden=ind;
 $("#qc").innerHTML=D.M.filter(m=>m["Tipo"]!=="Membro de grupo paroquial").map(m=>`<option value="${esc(m["Código"])}">${esc(m["Código"])} — ${esc(m["Nome"])}</option>`).join("");
 $("#lq").innerHTML=D.Q.map(x=>{const st=x["Estado"]||"Registo antigo, sem comprovativo",adm=ME.role==="Administrador";return `<li><div>${esc(x["Nome / Paróquia"])}<small>${esc(x["Tipo"])} · ${esc(String(x["Mês"]).slice(0,7))} · <b>${esc(st)}</b></small></div><div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;justify-content:flex-end"><b>${Number(x["Valor (Kz)"]).toLocaleString("pt-PT")} Kz</b>${x["Estado"]?`<button class="x" data-c="${x.ID}">Comprovativo</button>`:""}${st==="Aprovado"?`<button class="x" data-r="${x.ID}">Recibo</button>`:""}${APROV.includes(ME.role)&&st==="Pendente"?`<button class="p" data-ok="${x.ID}">Aprovar</button><button class="x" data-no="${x.ID}">Rejeitar</button>`:""}</div></li>`}).join("")||'<li class="mute">Sem quotas.</li>';
}
function drawIns(){
 const id=$("#act").value,have=new Set(D.I.filter(i=>i["ID actividade"]===id).map(i=>i["Código"])),q=$("#qi").value.toLowerCase();
 $("#li").innerHTML=D.M.filter(m=>(m["Código"]+m["Nome"]).toLowerCase().includes(q)).map(m=>`<label class="c"><input type="checkbox" value="${esc(m["Código"])}" ${have.has(m["Código"])?"checked disabled":""}> ${esc(m["Código"])} — ${esc(m["Nome"])}${have.has(m["Código"])?" <small>(inscrito)</small>":""}</label>`).join("");
 $("#cnt").textContent=`${have.size} inscritos nesta actividade`;
}
$("#act").onchange=drawIns;$("#qi").oninput=drawIns;$("#q").oninput=draw;$("#qt").onchange=draw;
$("#go").onclick=async()=>{const c=[...document.querySelectorAll("#li input:checked:not(:disabled)")].map(i=>i.value);if(!c.length)return;try{await call("inscrever",{id:$("#act").value,codigos:c});await load();draw()}catch(x){err(x)}};
$("#fa").onsubmit=async e=>{e.preventDefault();try{await call("actividade",Object.fromEntries(new FormData(e.target)));e.target.reset();await load();draw()}catch(x){err(x)}};
$("#fq").onsubmit=async e=>{e.preventDefault();const f=new FormData(e.target),o=Object.fromEntries(f),file=f.get("comp");
 if(!file||!file.size){err("Anexe o comprovativo de pagamento.");return}
 try{o.comp=file.type==="application/pdf"?await new Promise((ok,ko)=>{if(file.size>4e6)return ko(new Error("PDF demasiado grande (máx. 4 MB)."));const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=()=>ko(new Error("Falha ao ler o ficheiro."));r.readAsDataURL(file)}):await small(file,1400);
 if(!o.comp)throw new Error("Anexe uma imagem ou um PDF.");
 await call("quota",o);e.target.reset();await load();setup();draw();alert("Quota registada. Aguarda a confirmação do administrador.")}catch(x){err(x)}};
const small=(f,M=400)=>new Promise(r=>{if(!f||!f.size)return r("");const i=new Image();i.onload=()=>{const c=document.createElement("canvas"),k=Math.min(1,M/Math.max(i.width,i.height));c.width=i.width*k;c.height=i.height*k;c.getContext("2d").drawImage(i,0,0,c.width,c.height);r(c.toDataURL("image/jpeg",.8))};i.onerror=()=>r("");i.src=URL.createObjectURL(f)});
$("#fm").onsubmit=async e=>{e.preventDefault();const f=new FormData(e.target),o=Object.fromEntries(f);o.sac=f.getAll("sac");o.foto=await small(f.get("foto"));try{const c=await call("cadastrar",o);e.target.reset();await load();setup();draw();alert("Membro registado: "+c+". Já pode entrar no app: utilizador = "+c+" e palavra-passe inicial = número do BI. Entregue o código ao membro; no primeiro acesso ele define a sua própria palavra-passe.");ficha(c)}catch(x){err(x)}};
const dm=d=>String(d||"").slice(0,10).split("-").reverse().join("/");
const idade=d=>{const n=new Date(d+"T00:00");if(isNaN(n))return"";const h=new Date();let a=h.getFullYear()-n.getFullYear();if(h<new Date(h.getFullYear(),n.getMonth(),n.getDate()))a--;return a};
function doc(inner){const W=$("#doc");W.innerHTML=`<div class="bar2"><button class="p" onclick="print()">Imprimir / guardar PDF</button><button class="x" onclick="$('#doc').hidden=true">Fechar</button></div>${inner}`;W.hidden=false;const a=W.querySelector(".a4");if(a)a.style.zoom=Math.min(1,(innerWidth-24)/794)}
const head=t=>`<div class="hd"><img src="${LOGO}" alt="Logotipo"><div class="t1">ARQUIDIOCESE DO HUAMBO</div><div class="t2">ASSOCIAÇÃO ARQUIDIOCESANA DE ACÓLITOS</div><div class="t3">${t}</div></div>`;
const qrBlock=()=>`<div class="qr"><div id="qr"></div><small>Código de segurança.<br>Leia para verificar a autenticidade.</small></div>`;
const mkqr=u=>{try{new QRCode($("#qr"),{text:u,width:112,height:112})}catch(e){$("#qr").textContent="Verificação: "+u}};
const row=(a,b)=>`<div class="r"><span>${a}</span><b>${esc(b||"—")}</b></div>`;
async function ficha(c){try{const r=await call("ficha",{codigo:c}),m=r.m;
 doc(`<div class="a4">${head("FICHA DE ACÓLITO")}
 <div class="top"><div class="ph">${r.foto?`<img src="${r.foto}" alt="Fotografia">`:"Fotografia"}</div><div><div class="lb">Nº de membro</div><div class="n">${esc(m["Código"])}</div><h2>${esc(m["Nome"])}</h2></div></div>
 <div class="tb">${row("Data de nascimento",dm(m["Nascimento"])+" ("+idade(m["Nascimento"])+" anos)")}${row("Género",m["Género"])}${row("Contacto",m["Contacto"])}${row("Tipo de membro",m["Tipo"])}${row("Vigararia",m["Vigararia"])}${row("Paróquia",m["Paróquia"])}${row("Data de ingresso no grupo",dm(m["Ingresso"]))}${row("Sacramentos",m["Sacramentos"])}</div>
 <p class="dc">Declara-se que o(a) acólito(a) acima identificado(a) é membro da Associação Arquidiocesana de Acólitos do Huambo.</p>
 <div class="ft">${qrBlock()}<div class="sg"><small>Emitida em ${dm(new Date().toISOString())}</small><img class="sig" src="${SIGC}" alt="Assinatura"><div class="ln"></div><b>Américo Tomás Candundo</b><small>Coordenador Arquidiocesano</small></div></div></div>`);mkqr(r.qr)}catch(x){err(x)}}
async function recibo(id){try{const r=await call("recibo",{id}),q=r.q;
 doc(`<div class="a4 rec">${head("RECIBO DE QUOTA")}
 <div class="top"><div><div class="lb">Recibo Nº</div><div class="n">${esc(q["Recibo"])}</div></div><div class="pago">PAGO</div></div>
 <div class="tb">${row("Recebido de",q["Nome / Paróquia"])}${q["Código"]?row("Nº de membro",q["Código"]):""}${row("Tipo de quota",q["Tipo"])}${row("Paróquia / Vigararia",(q["Paróquia"]||"")+" / "+q["Vigararia"])}${row("Referente ao mês",String(q["Mês"]).slice(0,7))}${row("Valor",Number(q["Valor (Kz)"]).toLocaleString("pt-PT")+" Kz")}${row("Pagamento confirmado por",q["Aprovado por"]+" em "+dm(q["Aprovado em"]))}</div>
 <div class="ft">${qrBlock()}<div class="sg"><img class="sig" src="${r.sig}" alt="Assinatura"><div class="ln"></div><b>${esc(r.tes)}</b><small>Tesoureiro — Associação Arquidiocesana de Acólitos</small></div></div></div>`);mkqr(r.qr)}catch(x){err(x)}}
async function comp(id){try{const r=await call("comprovativo",{id});
 if(r.mime==="application/pdf"){const b=atob(r.b64),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);const url=URL.createObjectURL(new Blob([u],{type:"application/pdf"}));doc(`<div class="box" style="max-width:420px;margin:auto"><b>Comprovativo (PDF)</b><a class="p" style="text-align:center;text-decoration:none" href="${url}" target="_blank" download="comprovativo.pdf">Abrir / descarregar PDF</a></div>`)}
 else doc(`<img src="data:${r.mime};base64,${r.b64}" style="max-width:100%;display:block;margin:auto;background:#fff" alt="Comprovativo">`)}catch(x){err(x)}}
document.addEventListener("click",async e=>{const d=e.target.dataset;
 if(d.f)ficha(d.f);if(d.r)recibo(d.r);if(d.c)comp(d.c);
 if(d.ok||d.no){if(!confirm(d.ok?"Confirma que este valor já está na conta da associação? Será gerado o recibo.":"Rejeitar este pagamento?"))return;try{await call("decidir",{id:d.ok||d.no,acao:d.ok?"aprovar":"rejeitar"});await load();draw()}catch(x){err(x)}}});
const pngSmall=f=>new Promise(r=>{if(!f||!f.size)return r("");const i=new Image();i.onload=()=>{const c=document.createElement("canvas"),k=Math.min(1,500/Math.max(i.width,i.height));c.width=i.width*k;c.height=i.height*k;c.getContext("2d").drawImage(i,0,0,c.width,c.height);r(c.toDataURL("image/png"))};i.src=URL.createObjectURL(f)});
$("#fs").onsubmit=async e=>{e.preventDefault();const f=new FormData(e.target);try{await call("assinatura",{cargo:f.get("cargo"),nome:f.get("nome"),img:await pngSmall(f.get("img"))});e.target.reset();alert("Assinatura guardada.")}catch(x){err(x)}};
let phCode="";document.addEventListener("click",e=>{if(e.target.dataset.ph){phCode=e.target.dataset.ph;$("#phf").click()}});
$("#phf").onchange=async e=>{const f=e.target.files[0];e.target.value="";if(!f)return;try{await call("foto",{codigo:phCode,foto:await small(f)});await load();draw()}catch(x){err(x)}};
const MES=["Janeiro","Fevereiro","Março","Abril","Maio","Junho","Julho","Agosto","Setembro","Outubro","Novembro","Dezembro"];
const COR={Roxo:"#6b3fa0",Branco:"#f4f4f4",Vermelho:"#c0392b",Verde:"#2e7d32",Rosa:"#e58bb0"};
const pad2=n=>String(n).padStart(2,"0");
function home(){
 const h=new Date(),h0=new Date(h.getFullYear(),h.getMonth(),h.getDate()),dias=d=>Math.round((new Date(String(d).slice(0,10)+"T00:00")-h0)/864e5);
 const cd=n=>n===0?"Hoje":n===1?"Amanhã":`Faltam ${n} dias`;
 const pr=D.A.filter(a=>a["Data"]&&dias(a["Data"])>=0).sort((a,b)=>String(a["Data"])<String(b["Data"])?-1:1);
 const sem=pr.filter(a=>dias(a["Data"])<=7),mes=pad2(h.getMonth()+1);
 const an=D.M.filter(m=>String(m["Nascimento"]).slice(5,7)===mes).sort((a,b)=>String(a["Nascimento"]).slice(8,10)-String(b["Nascimento"]).slice(8,10));
 const at=D.atr||[];
 $("#s-inicio").innerHTML=`<div class="hero" style="background-image:url('${IMG.s}')"><div class="lg"><img class="l" src="${LOGO}" alt="Logotipo"><img class="b" src="${IMG.b}" alt="Brasão da Arquidiocese"></div><h2>Arquidiocese do Huambo<br>Associação Arquidiocesana de Acólitos</h2></div>
 ${IMG.b?"":`<div class="box al"><small>As imagens da página inicial não foram carregadas. Confirme que os ficheiros Brasao, Se e Arcebispo têm o conteúdo completo.</small></div>`}<div class="box arc"><img src="${IMG.a||""}" alt="Arcebispo"><div><small>Arcebispo Metropolita do Huambo</small><br><b>Dom Zeferino Zeca Martins</b></div></div>
 ${sem.length?`<div class="box al"><b>⏰ Actividades desta semana</b>${sem.map(a=>`<div class="ln2"><span>${esc(a["Título"])} — ${dm(a["Data"])}${a["Local"]?" · "+esc(a["Local"]):""}</span><b>${cd(dias(a["Data"]))}</b></div>`).join("")}</div>`:""}
 <div class="box"><b>Próxima actividade</b>${pr.length?`<div class="ln2"><span>${esc(pr[0]["Título"])} — ${dm(pr[0]["Data"])}</span><b>${cd(dias(pr[0]["Data"]))}</b></div>`:'<small>Sem actividades marcadas.</small>'}</div>
 <div class="box"><b>🎂 Aniversariantes de ${MES[h.getMonth()]}</b>${an.length?an.map(m=>`<div class="ln2"><span>${esc(m["Nome"])}</span><b>${String(m["Nascimento"]).slice(8,10)}/${mes}</b></div>`).join(""):'<small>Nenhum aniversariante este mês.</small>'}</div>
 <div class="box ${at.length?"al":""}"><b>💰 Quotas em atraso (${at.length})</b>${at.length?at.slice(0,40).map(x=>`<div class="ln2"><span>${esc(x.nome)}<small> · ${x.tipo}</small></span><b>${x.meses.length} ${x.meses.length>1?"meses":"mês"}</b></div><small>${x.meses.join(", ")}</small>`).join(""):'<small>Sem quotas em atraso.</small>'}</div>`;
}
function progRef(){
 const t=$("#pt").value,y=new Date().getFullYear(),m=new Date().getMonth(),o=[];let sel;
 if(t==="Mensal"){for(let yy=y;yy<=y+1;yy++)for(let i=0;i<12;i++)o.push([yy+"-"+pad2(i+1),MES[i]+" de "+yy]);sel=y+"-"+pad2(m+1)}
 else if(t==="Semestral"){for(let yy=y-1;yy<=y+1;yy++){o.push([yy+"-S1","1.º semestre de "+yy]);o.push([yy+"-S2","2.º semestre de "+yy])}sel=y+(m<6?"-S1":"-S2")}
 else{for(let yy=y-1;yy<=y+1;yy++)o.push([String(yy),String(yy)]);sel=String(y)}
 const pr=$("#pr"),cur=pr.dataset.t===t?pr.value:sel;
 pr.innerHTML=o.map(([v,l])=>`<option value="${v}">${l}</option>`).join("");pr.value=cur;pr.dataset.t=t;
}
function prog(){
 progRef();const t=$("#pt").value,r=$("#pr").value,adm=pode("prog"),dn=ME.com||ME.user,mine=p=>ME.role==="Administrador"||(p["Dono"]&&p["Dono"]===dn);$("#fpg").hidden=!adm;
 const L=D.Prog.filter(p=>p["Período"]===t&&String(p["Referência"]).slice(0,r.length)===r).sort((a,b)=>String(a["Data"])<String(b["Data"])?-1:1);
 $("#tg").innerHTML=`<tr><th>Actividade</th><th>Data</th><th>Local</th><th>Participantes</th><th>Objectivos</th>${adm?"<th></th>":""}</tr>`+(L.map(p=>`<tr><td>${esc(p["Actividade"])}</td><td>${dm(p["Data"])}</td><td>${esc(p["Local"])}</td><td>${esc(p["Participantes"])}</td><td>${esc(p["Objectivos"])}</td>${adm?`<td>${mine(p)?`<button class="x" data-pe="${p.ID}">Editar</button> <button class="x" data-pd="${p.ID}">Apagar</button>`:""}</td>`:""}</tr>`).join("")||'<tr><td colspan="6" class="mute">Sem actividades neste programa.</td></tr>');
}
function lit(){
 const y0=new Date().getFullYear(),ly=$("#ly");
 if(!ly.children.length){ly.innerHTML=[y0-1,y0,y0+1].map(y=>`<option>${y}</option>`).join("");ly.value=y0;$("#lm2").innerHTML='<option value="">Todos os meses</option>'+MES.map((m,i)=>`<option value="${pad2(i+1)}">${m}</option>`).join("");$("#lm2").value=pad2(new Date().getMonth()+1)}
 const adm=pode("lit");$("#flt").hidden=!adm;
 const y=ly.value,m=$("#lm2").value;
 const L=D.Lit.filter(x=>String(x["Data"]).slice(0,4)===y&&(!m||String(x["Data"]).slice(5,7)===m)).sort((a,b)=>String(a["Data"])<String(b["Data"])?-1:1);
 $("#ll").innerHTML=L.map(x=>`<li><div><span class="cor" style="background:${COR[x["Cor"]]||"#999"}"></span> <b>${dm(x["Data"])}</b> ${esc(x["Celebração"])}<small>Cor litúrgica: ${esc(x["Cor"])}</small></div>${adm?`<button class="x" data-ld="${x.ID}">Apagar</button>`:""}</li>`).join("")||'<li class="mute">Sem celebrações neste período.'+(adm?" Use «Gerar as principais celebrações do ano».":"")+"</li>";
}
$("#pt").onchange=prog;$("#pr").onchange=prog;$("#ly").onchange=lit;$("#lm2").onchange=lit;
$("#fpg").onsubmit=async e=>{e.preventDefault();const f=Object.fromEntries(new FormData(e.target));try{await call("programa",{id:f.pid,act:f.act,data:f.data,local:f.local,part:f.part,obj:f.obj,per:$("#pt").value,ref:$("#pr").value});e.target.reset();await load();draw()}catch(x){err(x)}};
$("#flt").onsubmit=async e=>{e.preventDefault();const f=Object.fromEntries(new FormData(e.target));try{await call("lit",f);e.target.reset();await load();draw()}catch(x){err(x)}};
$("#gl").onclick=async()=>{try{const n=await call("gerarLit",{ano:$("#ly").value});await load();draw();alert(n+" celebrações adicionadas. Confira com o calendário oficial e corrija o que for preciso.")}catch(x){err(x)}};
document.addEventListener("click",async e=>{const d=e.target.dataset,f=$("#fpg").elements;
 if(d.pe){const p=D.Prog.find(x=>x.ID===d.pe);f.pid.value=p.ID;f.act.value=p["Actividade"];f.data.value=String(p["Data"]).slice(0,10);f.local.value=p["Local"];f.part.value=p["Participantes"];f.obj.value=p["Objectivos"];$("#fpg").scrollIntoView()}
 if(d.pd&&confirm("Apagar esta linha do programa?")){try{await call("progdel",{id:d.pd});await load();draw()}catch(x){err(x)}}
 if(d.ld&&confirm("Apagar esta celebração?")){try{await call("litdel",{id:d.ld});await load();draw()}catch(x){err(x)}}
});
let GAL=[],BIB=[],galLoaded=false,presId="";
const rd=f=>new Promise((ok,ko)=>{const r=new FileReader();r.onload=()
