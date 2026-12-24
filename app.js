
const API_URL="https://script.google.com/macros/s/AKfycbxbZsQXmMGzkE8u3nKRd4Fg2wc9-PHwH6qVRf5X7Iyd1J8fXRjA3v_v-_k2OFj9uHc/exec";
const LOGO=IMGS.logo,IMG={b:IMGS.b,s:IMGS.s,a:IMGS.a};let SIGC="";
const APROV=["Administrador","Tesoureiro","Coordenador arquidiocesano","Secretário"];
const $=s=>document.querySelector(s),esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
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
const rd=f=>new Promise((ok,ko)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=ko;r.readAsDataURL(f)});
async function galLoad(){try{GAL=await call("galeria");BIB=await call("bib");drawGal()}catch(x){err(x)}}
function drawGal(){
 const adm=ME.role==="Administrador";$("#fgal").hidden=!adm;$("#fbib").hidden=!adm;
 $("#gg").innerHTML=GAL.map(g=>`<figure class="gi"><img src="${g.m}" alt="${esc(g.t)}" data-gi="${g.ID}"><figcaption>${esc(g.t)}${adm?` <button class="x" data-gd="${g.ID}">Apagar</button>`:""}</figcaption></figure>`).join("")||'<p class="mute">Ainda não há fotos.</p>';
 $("#lbib").innerHTML=BIB.map(b=>`<li><div>${esc(b.t)}<small>${esc(b.c||"")} · ${dm(b.d)}</small></div><div><button class="p" data-bo="${b.ID}">Abrir</button> <button class="x" data-bd="${b.ID}" data-nm="${esc(b.n)}">Baixar</button>${adm?` <button class="x" data-bx="${b.ID}">Apagar</button>`:""}</div></li>`).join("")||'<li class="mute">Ainda não há documentos.</li>';
}
async function bibOpen(id,dl,nm){try{const u=await call("bibGet",{id}),b=URL.createObjectURL(await(await fetch(u)).blob());
 if(dl){const a=document.createElement("a");a.href=b;a.download=nm||"documento.pdf";document.body.appendChild(a);a.click();a.remove()}
 else doc(`<p class="mute">Se o documento não aparecer, toque em «Baixar».</p><iframe src="${b}" style="width:100%;height:78vh;border:0;background:#fff"></iframe>`)}catch(x){err(x)}}
async function presLoad(){const id=$("#act").value;if(!id){$("#pres").innerHTML="";return}
 try{const r=await call("presencas",{id});$("#pres").innerHTML=`<b>Presença por QR</b><small>No dia da actividade, mostre este código. Cada membro lê o código, escreve o seu código de membro e a data de nascimento.</small><div id="qrp" style="background:#fff;padding:8px;width:max-content;margin:0 auto"></div><div class="ln2"><small>${r.lista.length} presentes</small><button class="x" data-pr="1">Actualizar</button></div>${r.lista.map(p=>`<div class="ln2"><span>${esc(p.n)}</span><small>${esc(p.c)}</small></div>`).join("")}`;
 try{new QRCode($("#qrp"),{text:r.url,width:160,height:160})}catch(e){$("#qrp").textContent=r.url}}catch(x){err(x)}}
function formDraw(){
 const c=D.cfg||{T:[],P:[],min:10};
 if(!$("#fng").children.length&&c.T.length){$("#fng").innerHTML=[...c.T,...c.P].map((n,i)=>`<label>${esc(n)}<input name="g${i}" type="number" min="0" max="20" step="0.1" required></label>`).join("");$("#fmin").textContent=c.min}
 const sel=$("#fmm"),v=sel.value;sel.innerHTML=D.M.map(m=>`<option value="${esc(m["Código"])}">${esc(m["Código"])} — ${esc(m["Nome"])}</option>`).join("");sel.value=v;
 $("#lfo").innerHTML=D.F.map(f=>`<li style="flex-wrap:wrap"><div>${esc(f["Nome"])}<small>${esc(f["Código"])} · ${esc(f["Paróquia"])}<br>Média ${Math.round(Number(f["Média"]))} · ${esc(f["Resultado"])} · <b>${esc(f["Estado"])}</b>${f["Certificado"]?" · "+esc(f["Certificado"]):""}</small></div><div>${f["Estado"]==="Pendente"&&c.aut?`<button class="p" data-fa="${f.ID}">Autorizar</button> <button class="x" data-fr="${f.ID}">Rejeitar</button>`:""}${f["Estado"]==="Autorizado"?`<button class="p" data-fc="${f.ID}">Certificado</button>`:""}</div></li>`).join("")||'<li class="mute">Sem registos de formação.</li>';
}
async function certificado(id){try{const r=await call("certificado",{id}),c=r.c,T=D.cfg.T,P=D.cfg.P,m=Number(c["Média"]).toFixed(2);
 const nt=(t,ns,k)=>`<table class="nt"><tr><th colspan="2">${t}</th></tr>${ns.map((n,i)=>`<tr><td>${esc(n)}</td><td>${Number(c[k+(i+1)]).toFixed(1)}</td></tr>`).join("")}</table>`;
 doc(`<div class="a4">${head("CERTIFICADO DE FORMAÇÃO DE ACÓLITOS")}
 <p class="dc">Certificamos que <b>${esc(c["Nome"])}</b>, membro nº <b>${esc(c["Código"])}</b>, da paróquia ${esc(c["Paróquia"])} (Vigararia ${esc(c["Vigararia"])}), concluiu em ${dm(c["Conclusão"])} a formação de acólitos, nas suas fases teórica e prática, com a média final de <b>${m}</b> valores (escala de 0 a 20), tendo sido considerado(a) <b>APROVADO(A)</b>.</p>
 <div class="nts">${nt("Fase teórica",T,"T")}${nt("Fase prática",P,"P")}</div><div class="mf">Média final: <b>${m}</b> / 20</div>
 <div class="mans"><div><div class="ln"></div><small>Pároco / Reitor</small></div><div><div class="ln"></div><small>Coordenador Paroquial</small></div></div>
 <div class="ft">${qrBlock()}<div class="sg"><small>Certificado Nº ${esc(c["Certificado"])}</small><img class="sig" src="${SIGC}" alt="Assinatura"><div class="ln"></div><b>Américo Tomás Candundo</b><small>Coordenador Arquidiocesano</small></div></div></div>`);mkqr(r.qr)}catch(x){err(x)}}
const sigBlock=(g,r)=>g?`<div><img class="sig" src="${g.img}" alt="Assinatura"><div class="ln"></div><b>${esc(g.nome)}</b><small>${r}</small></div>`:`<div><div class="ln"></div><small>${r}</small></div>`;
async function relatorio(a){try{const r=await call("relatorio",a);
 doc(`<div class="a4">${head(r.titulo)}<div class="dc" style="text-align:center">${esc(r.ambito)} · Período: ${esc(r.periodo)}</div>
 <div class="kp">${r.kpis.map(k=>`<div><b>${esc(k[1])}</b><small>${esc(k[0])}</small></div>`).join("")}</div>
 ${r.tabelas.map(t=>`<h4>${esc(t.h)}</h4><table class="nt"><tr>${t.cols.map(c=>`<th>${esc(c)}</th>`).join("")}</tr>${t.rows.map(x=>`<tr>${x.map(v=>`<td>${esc(v)}</td>`).join("")}</tr>`).join("")||`<tr><td colspan="${t.cols.length}">Sem dados.</td></tr>`}</table>`).join("")}
 <div class="mans" style="margin-top:auto">${sigBlock(r.sig,r.resp)}<div><img class="sig" src="${SIGC}" alt="Assinatura"><div class="ln"></div><b>Américo Tomás Candundo</b><small>Coordenador Arquidiocesano</small></div></div>
 <div class="dc" style="text-align:center"><small>Relatório gerado automaticamente em ${dm(new Date().toISOString())} por ${esc(ME.nome)} (${esc(ME.role)}).</small></div></div>`)}catch(x){err(x)}}
function relInit(){const y=new Date().getFullYear();if(!$("#rano").children.length){$("#rano").innerHTML=[y,y-1,y-2].map(v=>`<option>${v}</option>`).join("");$("#rmes").innerHTML='<option value="">Ano inteiro</option>'+MES.map((m,i)=>`<option value="${i+1}">${m}</option>`).join("")}}
function fase3(){
 if(tab==="gal"||tab==="bib"){if(!galLoaded){galLoaded=true;galLoad()}else drawGal()}
 if(tab==="insc"){const id=$("#act").value;if(id!==presId){presId=id;presLoad()}}
 if(tab==="form")formDraw();
 if(tab==="rel")relInit();
}
$("#act").addEventListener("change",()=>{presId="";fase3()});
$("#fgal").onsubmit=async e=>{e.preventDefault();const f=new FormData(e.target),file=f.get("foto");try{await call("galeriaAdd",{titulo:f.get("titulo"),thumb:await small(file,320),full:await small(file,1280)});e.target.reset();await galLoad()}catch(x){err(x)}};
$("#fbib").onsubmit=async e=>{e.preventDefault();const f=new FormData(e.target),file=f.get("pdf");if(!file||file.size>4e6){err("O PDF deve ter no máximo 4 MB.");return}try{await call("bibAdd",{titulo:f.get("titulo"),cat:f.get("cat"),nome:file.name,pdf:(await rd(file)).replace(/^data:[^;]*;/,"data:application/pdf;")});e.target.reset();await galLoad()}catch(x){err(x)}};
$("#fnt").onsubmit=async e=>{e.preventDefault();const f=new FormData(e.target),g=[];for(let i=0;i<9;i++)g.push(f.get("g"+i));try{const r=await call("notas",{codigo:f.get("codigo"),g,conclusao:f.get("conclusao")});e.target.reset();await load();draw();alert("Média final: "+r.media+(r.aprovado?" — Aprovado. Aguarda a autorização do administrador ou do coordenador arquidiocesano.":" — Reprovado (mínimo "+D.cfg.min+")."))}catch(x){err(x)}};
$("#frl").onsubmit=e=>{e.preventDefault();relatorio(Object.fromEntries(new FormData(e.target)))};
document.addEventListener("click",async e=>{const d=e.target.dataset;
 try{
 if(d.gi){const u=await call("galeriaImg",{id:d.gi});doc(`<div style="text-align:center"><img src="${u}" alt="" style="max-width:100%"></div>`)}
 if(d.gd&&confirm("Apagar esta foto?")){await call("galeriaDel",{id:d.gd});await galLoad()}
 if(d.bo)bibOpen(d.bo,false);
 if(d.bd)bibOpen(d.bd,true,d.nm);
 if(d.bx&&confirm("Apagar este documento?")){await call("bibDel",{id:d.bx});await galLoad()}
 if(d.fa||d.fr){if(confirm(d.fa?"Autorizar a emissão deste certificado?":"Rejeitar este registo?")){await call("autorizar",{id:d.fa||d.fr,acao:d.fa?"autorizar":"rejeitar"});await load();draw()}}
 if(d.fc)certificado(d.fc);
 if(d.pr)presLoad();
 }catch(x){err(x)}
});
const _draw=draw;draw=function(){_draw();home();prog();lit();fase3()};

/* ===== Actualização: perfis, assinaturas, presença, liturgia, evangelho ===== */
let COORD=null,SIGS=[];
const isM=()=>!!ME&&ME.role==="Membro";
async function coordInfo(){if(!COORD){try{COORD=await call("coord")}catch(e){}if(!COORD||!COORD.img)COORD={nome:"Américo Tomás Candundo",img:SIGC}}return COORD}
$("#rc").onchange=()=>{const c=$("#rc").value;$("#rg").hidden=c==="Direção arquidiocesana";$("#rp").hidden=c!=="Coordenador paroquial"};

ficha=async function(c){try{const r=await call("ficha",{codigo:c}),m=r.m,C=await coordInfo();
 doc(`<div class="a4">${head("FICHA DE ACÓLITO")}
 <div class="top"><div class="ph">${r.foto?`<img src="${r.foto}" alt="Fotografia">`:"Fotografia"}</div><div><div class="lb">Nº de membro</div><div class="n">${esc(m["Código"])}</div><h2>${esc(m["Nome"])}</h2></div></div>
 <div class="tb">${row("Data de nascimento",dm(m["Nascimento"])+" ("+idade(m["Nascimento"])+" anos)")}${row("Género",m["Género"])}${row("Contacto",m["Contacto"])}${row("Tipo de membro",m["Tipo"])}${row("Vigararia",m["Vigararia"])}${row("Paróquia",m["Paróquia"])}${row("Data de ingresso no grupo",dm(m["Ingresso"]))}${row("Sacramentos",m["Sacramentos"])}</div>
 <p class="dc">Declara-se que o(a) acólito(a) acima identificado(a) é membro da Associação Arquidiocesana de Acólitos do Huambo.</p>
 <div class="ft">${qrBlock()}<div class="sg"><small>Emitida em ${dm(new Date().toISOString())}</small><img class="sig" src="${C.img}" alt="Assinatura"><div class="ln"></div><b>${esc(C.nome)}</b><small>Coordenador Arquidiocesano</small></div></div></div>`);mkqr(r.qr)}catch(x){err(x)}};

certificado=async function(id){try{const r=await call("certificado",{id}),c=r.c,T=D.cfg.T,P=D.cfg.P,m=Math.round(Number(c["Média"])),C=await coordInfo();
 const nt=(t,ns,k)=>`<table class="nt"><tr><th colspan="2">${t}</th></tr>${ns.map((n,i)=>`<tr><td>${esc(n)}</td><td>${Number(c[k+(i+1)])}</td></tr>`).join("")}</table>`;
 doc(`<div class="a4">${head("CERTIFICADO DE FORMAÇÃO DE ACÓLITOS")}
 <p class="dc">Certificamos que <b>${esc(c["Nome"])}</b>, membro nº <b>${esc(c["Código"])}</b>, da paróquia ${esc(c["Paróquia"])} (Vigararia ${esc(c["Vigararia"])}), concluiu em ${dm(c["Conclusão"])} a formação de acólitos, nas suas fases teórica e prática, com a média final de <b>${m}</b> valores (escala de 0 a 20), tendo sido considerado(a) <b>APROVADO(A)</b>.</p>
 <div class="nts">${nt("Fase teórica",T,"T")}${nt("Fase prática",P,"P")}</div><div class="mf">Média final: <b>${m}</b> / 20</div>
 <div class="mans"><div><div class="ln"></div><small>Pároco / Reitor</small></div><div><div class="ln"></div><small>Coordenador Paroquial</small></div></div>
 <div class="ft">${qrBlock()}<div class="sg"><small>Certificado Nº ${esc(c["Certificado"])}</small><img class="sig" src="${C.img}" alt="Assinatura"><div class="ln"></div><b>${esc(C.nome)}</b><small>Coordenador Arquidiocesano</small></div></div></div>`);mkqr(r.qr)}catch(x){err(x)}};

relatorio=async function(a){try{const r=await call("relatorio",a),C=await coordInfo();
 const sg=g=>g.img?`<div><img class="sig" src="${g.img}" alt="Assinatura"><div class="ln"></div><b>${esc(g.nome)}</b><small>${esc(g.cargo)}</small></div>`:`<div><div class="ln"></div><small>${esc(g.cargo)}</small></div>`;
 doc(`<div class="a4">${head(r.titulo)}<div class="dc" style="text-align:center">${esc(r.ambito)} · Período: ${esc(r.periodo)}</div>
 <div class="kp">${r.kpis.map(k=>`<div><b>${esc(k[1])}</b><small>${esc(k[0])}</small></div>`).join("")}</div>
 ${r.tabelas.map(t=>`<h4>${esc(t.h)}</h4><table class="nt"><tr>${t.cols.map(c=>`<th>${esc(c)}</th>`).join("")}</tr>${t.rows.map(x=>`<tr>${x.map(v=>`<td>${esc(v)}</td>`).join("")}</tr>`).join("")||`<tr><td colspan="${t.cols.length}">Sem dados.</td></tr>`}</table>`).join("")}
 <div class="mans" style="margin-top:auto;flex-wrap:wrap">${r.sigs.map(sg).join("")}<div><img class="sig" src="${C.img}" alt="Assinatura"><div class="ln"></div><b>${esc(C.nome)}</b><small>Coordenador Arquidiocesano</small></div></div>
 <div class="dc" style="text-align:center"><small>Relatório gerado automaticamente em ${dm(new Date().toISOString())} por ${esc(ME.nome)} (${esc(ME.role)}).</small></div></div>`)}catch(x){err(x)}};
async function relSigs(){try{SIGS=await call("assinaturas")}catch(e){SIGS=[]}
 $("#rsg").innerHTML='<legend>Assinam o relatório (além do coordenador arquidiocesano)</legend><small>Sem escolha: assina o responsável da área (tesoureiro ou secretário).</small>'+SIGS.filter(s=>s.cargo!=="Coordenador Arquidiocesano").map(s=>`<label><input type="checkbox" name="sg" value="${esc(s.cargo)}"> ${esc(s.cargo)} — ${esc(s.nome)}</label>`).join("")}
relInit=function(){const y=new Date().getFullYear();if(!$("#rano").children.length){$("#rano").innerHTML=[y,y-1,y-2].map(v=>`<option>${v}</option>`).join("");$("#rmes").innerHTML='<option value="">Ano inteiro</option>'+MES.map((m,i)=>`<option value="${i+1}">${m}</option>`).join("")}if(!relInit.done){relInit.done=true;relSigs()}};
$("#frl").onsubmit=e=>{e.preventDefault();const f=new FormData(e.target),o=Object.fromEntries(f);o.sigs=f.getAll("sg");delete o.sg;relatorio(o)};

async function sigList(){try{SIGS=await call("assinaturas");$("#lsg").innerHTML=SIGS.map(s=>`<li><div>${esc(s.cargo)}<small>${esc(s.nome)}</small></div><button class="x" data-sd="${esc(s.cargo)}">Remover</button></li>`).join("")||'<li class="mute">Nenhuma assinatura registada.</li>'}catch(x){err(x)}}
$("#fs").onsubmit=async e=>{e.preventDefault();const f=new FormData(e.target);try{await call("assinatura",{cargo:f.get("cargo"),nome:f.get("nome"),img:await pngSmall(f.get("img"))});e.target.reset();COORD=null;relInit.done=false;await sigList();alert("Assinatura guardada.")}catch(x){err(x)}};

presLoad=async function(){const id=$("#act").value;if(!id){$("#pres").innerHTML="";return}
 try{const r=await call("presencas",{id}),ins=D.I.filter(i=>i["ID actividade"]===id),pres=new Set(r.lista.map(p=>p.c)),falta=ins.filter(i=>!pres.has(i["Código"]));
 $("#pres").innerHTML=`<b>Presença por QR</b>
 <div class="ln2"><span>Estado: <b>${r.aberta?"ABERTA":"FECHADA"}</b></span><button class="${r.aberta?"x":"p"}" data-pa="${r.aberta?0:1}">${r.aberta?"Fechar presenças":"Abrir presenças"}</button></div>
 <small>Abra as presenças só durante a actividade: com elas fechadas, o QR não regista ninguém. O membro lê o código, escreve o seu código de membro e a data de nascimento, só pode marcar uma vez e só no dia da actividade.</small>
 <div id="qrp" style="background:#fff;padding:8px;width:max-content;margin:0 auto"></div>
 <div class="ln2"><small>${r.lista.length} presentes · ${ins.length} inscritos</small><button class="x" data-pr="1">Actualizar</button></div>
 ${r.lista.map(p=>`<div class="ln2"><span>${esc(p.n)} <small>${esc(p.c)} · ${esc(p.m)}</small></span><button class="x" data-pm="${esc(p.c)}" data-pj="remover">Retirar</button></div>`).join("")}
 ${falta.length?"<b>Inscritos ainda sem presença</b>"+falta.map(i=>`<div class="ln2"><span>${esc(i["Nome"])} <small>${esc(i["Código"])}</small></span><button class="p" data-pm="${esc(i["Código"])}" data-pj="marcar">Marcar presente</button></div>`).join(""):""}`;
 try{new QRCode($("#qrp"),{text:r.url,width:160,height:160})}catch(e){$("#qrp").textContent=r.url}}catch(x){err(x)}};

lit=function(){
 const y0=new Date().getFullYear(),ly=$("#ly"),adm=pode("lit");
 if(!ly.children.length){ly.innerHTML=[y0-1,y0,y0+1].map(y=>`<option>${y}</option>`).join("");ly.value=y0;$("#lm2").innerHTML='<option value="">Todos os meses</option>'+MES.map((m,i)=>`<option value="${pad2(i+1)}">${m}</option>`).join("");$("#lm2").value=pad2(new Date().getMonth()+1);$("#lt2").innerHTML='<option value="">Todos os tempos</option>'+["Advento","Natal","Tempo Comum","Quaresma","Tríduo Pascal","Tempo Pascal"].map(t=>`<option>${t}</option>`).join("")}
 $("#flt").hidden=!adm;
 const y=ly.value,m=$("#lm2").value,t=$("#lt2").value,ds=x=>String(x["Data"]).slice(0,10);
 const L=D.Lit.filter(x=>ds(x).slice(0,4)===y&&(!m||ds(x).slice(5,7)===m)&&(!t||x["Tempo"]===t)).sort((a,b)=>ds(a)<ds(b)?-1:ds(a)>ds(b)?1:(a["Tipo"]==="Início de tempo"?-1:b["Tipo"]==="Início de tempo"?1:0));
 $("#ll").innerHTML=L.map(x=>x["Tipo"]==="Início de tempo"?`<li style="background:${COR[x["Cor"]]||"#999"};color:${x["Cor"]==="Branco"?"#111":"#fff"}"><div><b>${dm(x["Data"])} · ${esc(x["Celebração"])}</b></div></li>`:`<li><div><span class="cor" style="background:${COR[x["Cor"]]||"#999"}"></span> <b>${dm(x["Data"])}</b> ${esc(x["Celebração"])}<small>${esc(x["Tipo"]||"")}${x["Tempo"]?" · "+esc(x["Tempo"]):""} · cor ${esc(x["Cor"])}</small></div>${adm?`<button class="x" data-ld="${x.ID}">Apagar</button>`:""}</li>`).join("")||'<li class="mute">Sem celebrações neste período.'+(adm?" Use «Gerar o ano litúrgico completo».":"")+"</li>";
};
$("#ly").onchange=$("#lm2").onchange=$("#lt2").onchange=()=>lit();
$("#gl").onclick=async()=>{const y=$("#ly").value;if(!confirm("Gerar o ano litúrgico completo de "+y+"? As celebrações de "+y+" serão substituídas (incluindo as que adicionou à mão)."))return;try{const n=await call("gerarLit",{ano:y});await load();draw();alert(n+" entradas geradas. Confira com o calendário oficial da Igreja em Angola e corrija o que for preciso.")}catch(x){err(x)}};

home=function(){
 const h=new Date(),h0=new Date(h.getFullYear(),h.getMonth(),h.getDate()),dias=d=>Math.round((new Date(String(d).slice(0,10)+"T00:00")-h0)/864e5);
 const cd=n=>n===0?"Hoje":n===1?"Amanhã":`Faltam ${n} dias`;
 const pr=D.A.filter(a=>a["Data"]&&dias(a["Data"])>=0).sort((a,b)=>String(a["Data"])<String(b["Data"])?-1:1);
 const sem=pr.filter(a=>dias(a["Data"])<=7),mes=pad2(h.getMonth()+1);
 const an=isM()?[]:D.M.filter(m=>String(m["Nascimento"]).slice(5,7)===mes).sort((a,b)=>String(a["Nascimento"]).slice(8,10)-String(b["Nascimento"]).slice(8,10));
 const at=D.atr||[],H=D.hoje||{},ev=`https://www.vaticannews.va/pt/palavra-do-dia/${h.getFullYear()}/${pad2(h.getMonth()+1)}/${pad2(h.getDate())}.html`;
 $("#s-inicio").innerHTML=`<div class="hero" style="background-image:url('${IMG.s}')"><div class="lg"><img class="l" src="${LOGO}" alt="Logotipo"><img class="b" src="${IMG.b}" alt="Brasão da Arquidiocese"></div><h2>Arquidiocese do Huambo<br>Associação Arquidiocesana de Acólitos</h2></div>
 ${IMG.b?"":`<div class="box al"><small>As imagens da página inicial não foram carregadas. Confirme que os ficheiros Brasao, Se e Arcebispo têm o conteúdo completo.</small></div>`}
 <div class="box arc"><img src="${IMG.a||""}" alt="Arcebispo"><div><small>Arcebispo Metropolita do Huambo</small><br><b>Dom Zeferino Zeca Martins</b></div></div>
 <div class="box"><b>📖 Hoje na liturgia</b><div class="ln2"><span>${esc(H.celebracao||("Dia do "+(H.tempo||"ano litúrgico")))}</span><span class="cor" style="background:${COR[H.cor]||"#999"}"></span></div><small>${esc(H.tempo||"")}${H.tipo?" · "+esc(H.tipo):""}${H.cor?" · cor "+esc(H.cor):""}</small><a class="lk" href="${ev}" target="_blank" rel="noopener">Ler o Evangelho do dia</a></div>
 ${sem.length?`<div class="box al"><b>⏰ Actividades desta semana</b>${sem.map(a=>`<div class="ln2"><span>${esc(a["Título"])} — ${dm(a["Data"])}${a["Local"]?" · "+esc(a["Local"]):""}</span><b>${cd(dias(a["Data"]))}</b></div>`).join("")}</div>`:""}
 <div class="box"><b>Próxima actividade</b>${pr.length?`<div class="ln2"><span>${esc(pr[0]["Título"])} — ${dm(pr[0]["Data"])}</span><b>${cd(dias(pr[0]["Data"]))}</b></div>`:'<small>Sem actividades marcadas.</small>'}</div>
 ${isM()?"":`<div class="box"><b>🎂 Aniversariantes de ${MES[h.getMonth()]}</b>${an.length?an.map(m=>`<div class="ln2"><span>${esc(m["Nome"])}</span><b>${String(m["Nascimento"]).slice(8,10)}/${mes}</b></div>`).join(""):'<small>Nenhum aniversariante este mês.</small>'}</div>
 <div class="box ${at.length?"al":""}"><b>💰 Quotas em atraso (${at.length})</b>${at.length?at.slice(0,40).map(x=>`<div class="ln2"><span>${esc(x.nome)}<small> · ${x.tipo}</small></span><b>${x.meses.length} ${x.meses.length>1?"meses":"mês"}</b></div><small>${x.meses.join(", ")}</small>`).join(""):'<small>Sem quotas em atraso.</small>'}</div>`}`;
};

const _setup=setup;setup=function(){_setup();
 if(isM()){const keep=["inicio","membros","prog","lit","gal","bib","form"];[...$("#tabs").children].forEach(b=>{if(!keep.includes(b.dataset.k))b.remove();else if(b.dataset.k==="membros")b.textContent="O meu cadastro"})}};
const _fase3=fase3;fase3=function(){_fase3();if(tab==="quotas"&&ME.role==="Administrador"&&!sigList.done){sigList.done=true;sigList()}};
const _d2=draw;draw=function(){_d2();if(isM()){$("#fm").hidden=true;$("#fnt").hidden=true;$("#q").hidden=true}};
document.addEventListener("click",async e=>{const d=e.target.dataset;try{
 if(d.sd&&confirm("Remover esta assinatura?")){await call("assinaturaDel",{cargo:d.sd});COORD=null;relInit.done=false;await sigList()}
 if(d.pa!==undefined){await call("presAbrir",{id:$("#act").value,aberta:d.pa==="1"});presLoad()}
 if(d.pm){await call("presManual",{id:$("#act").value,codigo:d.pm,acao:d.pj});presLoad()}
}catch(x){err(x)}});
let ACC=null;
async function accLoad(){try{ACC=await call("acessos",{q:window.ACQ||""});accDraw()}catch(x){err(x)}}
function accDraw(){
 const vs=[...new Set(D.pars.map(p=>p.v))],po=(v,sel)=>'<option value="">— paróquia —</option>'+D.pars.filter(p=>p.v===v).map(p=>`<option${p.p===sel?" selected":""}>${esc(p.p)}</option>`).join("");
 $("#lac").innerHTML=ACC.lista.map((u,i)=>`<li style="flex-wrap:wrap"><div>${esc(u.n)}<small>${esc(u.u)}${u.k?" · "+esc(u.k):""}</small></div><div class="row" style="width:100%"><select data-f="c">${ACC.roles.map(r=>`<option${r===u.c?" selected":""}>${esc(r)}</option>`).join("")}</select><select data-f="e">${["Activo","Pendente","Bloqueado"].map(r=>`<option${r===u.e?" selected":""}>${r}</option>`).join("")}</select><select data-f="v"><option value="">— vigararia —</option>${vs.map(v=>`<option${v===u.v?" selected":""}>${esc(v)}</option>`).join("")}</select><select data-f="p">${po(u.v,u.p)}</select></div><button class="p" data-acs="${i}">Guardar</button></li>`).join("")||'<li class="mute">Sem utilizadores.</li>';
}
document.addEventListener("change",e=>{const t=e.target;if(t.dataset&&t.dataset.f==="v"){const p=t.closest("li").querySelector('[data-f="p"]');p.innerHTML='<option value="">— paróquia —</option>'+D.pars.filter(x=>x.v===t.value).map(x=>`<option>${esc(x.p)}</option>`).join("")}});
document.addEventListener("click",async e=>{const d=e.target.dataset;if(d.acs===undefined)return;try{
 const li=e.target.closest("li"),g=f=>li.querySelector('[data-f="'+f+'"]').value,u=ACC.lista[+d.acs].u;
 await call("acessoSet",{u,c:g("c"),e:g("e"),v:g("v"),p:g("p"),cm:g("cm"),pm:[...li.querySelectorAll('[data-f="pm"] input:checked')].map(x=>x.value)});alert("Acesso guardado. Vale a partir do próximo login dessa pessoa.");await accLoad()}catch(x){err(x)}});
const _fase4=fase3;fase3=function(){_fase4();const a=$("#s-acs");if(a){a.hidden=tab!=="acs";if(tab==="acs"&&!ACC)accLoad()}};
const _setup4=setup;setup=function(){_setup4();if(ME.role==="Administrador"){const b=document.createElement("button");b.dataset.k="acs";b.textContent="Acessos";if(tab==="acs")b.className="on";$("#tabs").appendChild(b)}};

/* ===== Melhorias: fundo animado, contagem de 30 dias, WhatsApp, galeria, biblioteca ===== */
const NL=String.fromCharCode(10);
const nz=s=>String(s||"").normalize("NFD").split("").filter(c=>c.charCodeAt(0)<768||c.charCodeAt(0)>879).join("").toLowerCase();
const mlab=k=>{const p=String(k).split("-");return(MES[+p[1]-1]||p[1])+"/"+p[0]};
function bgfx(){
 const L=[];if(IMG.s)L.push({u:IMG.s});if(IMG.b)L.push({u:IMG.b,ct:1});
 (GAL||[]).slice(0,6).forEach(g=>{if(g.m)L.push({u:g.m})});
 const el=$("#bgfx");if(!el||!L.length)return;
 const N=L.length,T=N*8,p=100/N;let st=document.getElementById("bgst");
 if(!st){st=document.createElement("style");st.id="bgst";document.head.appendChild(st)}
 st.textContent=`@keyframes bgf{0%{opacity:0;transform:scale(1)}${(p*.12).toFixed(2)}%{opacity:1}${(p*.9).toFixed(2)}%{opacity:1}${(p*1.15).toFixed(2)}%{opacity:0;transform:scale(1.08)}100%{opacity:0}}`;
 el.innerHTML=L.map((x,i)=>`<div class="bgs${x.ct?" ct":""}" style="background-image:url('${x.u}');animation-duration:${T}s;animation-delay:${i*8}s"></div>`).join("");
}
/* WhatsApp: o aviso abre o WhatsApp com a mensagem pronta; a pessoa só toca em «Enviar» (e escolhe o grupo, se for para o grupo). */
const WA_FIRMA="— Associação Arquidiocesana de Acólitos do Huambo";
const wnum=t=>{let n=String(t||"").replace(/[^0-9]/g,"");if(n.length===9)n="244"+n;return n};
const wopen=(tel,txt)=>window.open("https://wa.me/"+wnum(tel)+"?text="+encodeURIComponent(txt),"_blank","noopener");
async function wfoto(txt,dataUrl,nome){
 try{const b=await(await fetch(dataUrl)).blob(),f=new File([b],nome+".jpg",{type:"image/jpeg"});
  if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],text:txt});return}
 }catch(e){if(e&&e.name==="AbortError")return}
 const a=document.createElement("a");a.href=dataUrl;a.download=nome+".jpg";document.body.appendChild(a);a.click();a.remove();
 alert("A foto foi guardada no telemóvel. No WhatsApp, escolha o grupo, anexe a foto e envie.");wopen("",txt)
}
const dias0=d=>{const h=new Date();return Math.round((new Date(String(d).slice(0,10)+"T00:00")-new Date(h.getFullYear(),h.getMonth(),h.getDate()))/864e5)};
const cdTxt=n=>n===0?"Hoje":n===1?"Amanhã":`Faltam ${n} dias`;
const msgAct=a=>{const n=dias0(a["Data"]);return `📢 *Aviso de actividade*${NL}*${a["Título"]}*${NL}📅 ${dm(a["Data"])}${a["Local"]?NL+"📍 "+a["Local"]:""}${NL}⏳ ${cdTxt(n)}${NL}Contamos com a presença de todos! 🙏${NL}${WA_FIRMA}`};
const msgAniv=m=>`🎂🎉 *Feliz aniversário, ${m["Nome"]}!* 🎉🎂${NL}A Associação Arquidiocesana de Acólitos do Huambo felicita-o(a) neste dia especial. Que Deus o(a) abençoe e o(a) guarde no serviço ao altar. 🙏${NL}${WA_FIRMA}`;
const msgAtr=x=>x.tipo==="Individual"
 ?`Olá ${x.nome}, a paz de Cristo! 🙏${NL}Lembramos que a sua quota está em atraso: ${x.meses.map(mlab).join(", ")}.${NL}Por favor regularize e envie o comprovativo pela app.${NL}${WA_FIRMA}`
 :`Olá${x.resp?" "+x.resp:""}, a paz de Cristo! 🙏${NL}A quota colectiva da paróquia ${x.nome} está em atraso: ${x.meses.map(mlab).join(", ")}.${NL}Por favor regularize e envie o comprovativo pela app.${NL}${WA_FIRMA}`;
const msgAtrGrupo=L=>`💰 *Quotas em atraso* (${L.length})${NL}`+L.slice(0,30).map(x=>`• ${x.nome}: ${x.meses.length} ${x.meses.length>1?"meses":"mês"} (${x.meses.map(mlab).join(", ")})`).join(NL)+`${NL}Pedimos a regularização, com envio do comprovativo pela app. 🙏${NL}${WA_FIRMA}`;

home=function(){
 const h=new Date(),mes=pad2(h.getMonth()+1),dd=pad2(h.getDate()),m_=isM();
 const pr=D.A.filter(a=>a["Data"]&&dias0(a["Data"])>=0).sort((a,b)=>String(a["Data"])<String(b["Data"])?-1:1);
 const sem=pr.filter(a=>dias0(a["Data"])<=30);
 const an=m_?[]:D.M.filter(m=>String(m["Nascimento"]).slice(5,7)===mes).sort((a,b)=>String(a["Nascimento"]).slice(8,10)-String(b["Nascimento"]).slice(8,10));
 const hojeA=an.filter(m=>String(m["Nascimento"]).slice(8,10)===dd);
 const at=D.atr||[],H=D.hoje||{},ev=`https://www.vaticannews.va/pt/palavra-do-dia/${h.getFullYear()}/${mes}/${dd}.html`;
 const btnA=a=>m_?"":` <button class="wa" data-wact="${a.ID}">📲 Avisar</button>`;
 const linhaA=a=>{const n=dias0(a["Data"]);return `<div class="ln2"><span>${esc(a["Título"])} — ${dm(a["Data"])}${a["Local"]?" · "+esc(a["Local"]):""}</span><span><b>${cdTxt(n)}</b>${btnA(a)}</span></div><div class="pg"><i style="width:${Math.max(4,Math.round((30-n)/30*100))}%"></i></div>`};
 $("#s-inicio").innerHTML=`<div class="hero" style="background-image:url('${IMG.s}')"><div class="lg"><img class="l" src="${LOGO}" alt="Logotipo"><img class="b" src="${IMG.b}" alt="Brasão da Arquidiocese"></div><h2>Arquidiocese do Huambo<br>Associação Arquidiocesana de Acólitos</h2></div>
 <div class="box arc"><img src="${IMG.a||""}" alt="Arcebispo"><div><small>Arcebispo Metropolita do Huambo</small><br><b>Dom Zeferino Zeca Martins</b></div></div>
 ${hojeA.length?`<div class="box bday"><b>🎉 Hoje é aniversário!</b>${hojeA.map(m=>`<div class="ln2"><span>${esc(m["Nome"])}</span><button class="wa" data-wb="${esc(m["Código"])}">🎉 Parabenizar</button></div>`).join("")}</div>`:""}
 <div class="box"><b>📖 Hoje na liturgia</b><div class="ln2"><span>${esc(H.celebracao||("Dia do "+(H.tempo||"ano litúrgico")))}</span><span class="cor" style="background:${COR[H.cor]||"#999"}"></span></div><small>${esc(H.tempo||"")}${H.tipo?" · "+esc(H.tipo):""}${H.cor?" · cor "+esc(H.cor):""}</small><a class="lk" href="${ev}" target="_blank" rel="noopener">Ler o Evangelho do dia</a></div>
 <div class="box ${sem.length?"al":""}"><b>⏰ Contagem regressiva — próximos 30 dias</b>${sem.length?sem.map(linhaA).join(""):(pr.length?`<small>Próxima actividade: ${esc(pr[0]["Título"])} — ${dm(pr[0]["Data"])} (${cdTxt(dias0(pr[0]["Data"]))}). A contagem começa 30 dias antes.</small>`:"<small>Sem actividades marcadas.</small>")}</div>
 ${m_?"":`<div class="box"><b>🎂 Aniversariantes de ${MES[h.getMonth()]}</b>${an.length?an.map(m=>`<div class="ln2"><span>${esc(m["Nome"])}<small> · ${String(m["Nascimento"]).slice(8,10)}/${mes}</small></span><button class="wa" data-wb="${esc(m["Código"])}">🎉</button></div>`).join(""):"<small>Nenhum aniversariante este mês.</small>"}</div>
 <div class="box ${at.length?"al":""}"><b>💰 Quotas em atraso (${at.length})</b>${at.length?`<div style="margin:6px 0"><button class="wa" data-wg="1">📲 Aviso geral no grupo</button></div>`+at.slice(0,40).map((x,i)=>`<div class="ln2"><span>${esc(x.nome)}<small> · ${x.tipo}</small></span><span><b>${x.meses.length} ${x.meses.length>1?"meses":"mês"}</b> <button class="wa" data-wq="${i}">📲</button></span></div><small>${x.meses.map(mlab).join(", ")}</small>`).join(""):"<small>Sem quotas em atraso.</small>"}</div>`}`;
};

/* Galeria: só imagens (JPG), várias de uma vez, com opção de descarregar a foto */
drawGal=function(){
 $("#fgal").hidden=!pode("gal");$("#fbib").hidden=!pode("bib");
 $("#gg").innerHTML=GAL.map(g=>`<figure class="gi"><img src="${g.m}" alt="${esc(g.t)}" data-gi="${g.ID}"><figcaption>${esc(g.t)} <button class="x" data-gdl="${g.ID}" data-nm="${esc(g.t)}" title="Descarregar foto">⬇</button>${g.e?` <button class="x" data-gd="${g.ID}">Apagar</button>`:""}</figcaption></figure>`).join("")||'<p class="mute">Ainda não há fotos.</p>';
 drawBib();bgfx();
};
$("#fgal").onsubmit=async e=>{e.preventDefault();const f=new FormData(e.target),fs=f.getAll("foto").filter(x=>x&&x.size).slice(0,12),t=f.get("titulo");if(!fs.length)return;
 try{for(const file of fs){const th=await small(file,320),fu=await small(file,1280);if(!th||!fu)throw new Error("«"+file.name+"» não é uma imagem. Na galeria só são aceites fotos (JPG, PNG ou WebP).");await call("galeriaAdd",{titulo:t,thumb:th,full:fu})}
  e.target.reset();await galLoad();alert(fs.length+(fs.length>1?" fotos adicionadas.":" foto adicionada."))}catch(x){err(x)}};

/* Biblioteca: por categorias, com barra de pesquisa */
let BQ="",BC="";
function drawBib(){
 const SC="Sem categoria",cat=b=>b.c||SC;
 const cats=[...new Set(BIB.map(cat))].sort((a,b)=>a===SC?1:b===SC?-1:a.localeCompare(b,"pt"));
 $("#dcat").innerHTML=cats.filter(c=>c!==SC).map(c=>`<option value="${esc(c)}">`).join("");
 $("#cb").innerHTML=BIB.length?`<button class="ch${BC?"":" on"}" data-bcat="">Todas (${BIB.length})</button>`+cats.map(c=>`<button class="ch${BC===c?" on":""}" data-bcat="${esc(c)}">${esc(c)} (${BIB.filter(b=>cat(b)===c).length})</button>`).join(""):"";
 const q=nz(BQ),L=BIB.filter(b=>(!BC||cat(b)===BC)&&(!q||nz(b.t+" "+(b.c||"")+" "+(b.n||"")).includes(q))),g={};
 L.forEach(b=>{(g[cat(b)]=g[cat(b)]||[]).push(b)});
 $("#lbib").innerHTML=Object.keys(g).sort((a,b)=>a===SC?1:b===SC?-1:a.localeCompare(b,"pt")).map(c=>`<h3 class="cat">📚 ${esc(c)} <small>(${g[c].length})</small></h3><ul>${g[c].sort((a,b)=>String(a.t).localeCompare(String(b.t),"pt")).map(b=>`<li><div>${esc(b.t)}<small>${dm(b.d)}</small></div><div><button class="p" data-bo="${b.ID}">Abrir</button> <button class="x" data-bd="${b.ID}" data-nm="${esc(b.n)}">Baixar</button>${b.e?` <button class="x" data-bc="${b.ID}">Categoria</button> <button class="x" data-bx="${b.ID}">Apagar</button>`:""}</div></li>`).join("")}</ul>`).join("")||`<p class="mute">${BIB.length?"Nenhum livro encontrado para «"+esc(BQ)+"».":"Ainda não há documentos."}</p>`;
}
$("#qb").oninput=e=>{BQ=e.target.value;drawBib()};

document.addEventListener("click",async e=>{const b=e.target.closest("button"),d=b?b.dataset:{};if(!b)return;
 try{
  if(d.bcat!==undefined){BC=d.bcat;drawBib()}
  if(d.bc){const x=BIB.find(y=>y.ID===d.bc);const c=prompt("Categoria deste livro (deixe vazio para «Sem categoria»):",x&&x.c||"");if(c!==null){await call("bibEdit",{id:d.bc,titulo:x&&x.t,cat:c.trim()});await galLoad()}}
  if(d.gdl){const u=await call("galeriaImg",{id:d.gdl}),a=document.createElement("a");a.href=URL.createObjectURL(await(await fetch(u)).blob());a.download=(d.nm||"foto").replace(/[^A-Za-z0-9 -]+/g,"").trim()+".jpg";document.body.appendChild(a);a.click();a.remove()}
  if(d.wact){const a=D.A.find(x=>x.ID===d.wact);if(a)wopen("",msgAct(a))}
  if(d.wg)wopen("",msgAtrGrupo(D.atr||[]));
  if(d.wq!==undefined){const x=(D.atr||[])[+d.wq];if(x)wopen(x.tel,msgAtr(x))}
  if(d.wb){const m=D.M.find(x=>x["Código"]===d.wb);if(m){const t=msgAniv(m);let r=null;try{r=await call("ficha",{codigo:m["Código"]})}catch(_){}
   if(r&&r.foto)await wfoto(t,r.foto,"Parabens-"+m["Código"]);else wopen("",t)}}
 }catch(x){err(x)}
});
const _setupG=setup;setup=function(){_setupG();if(!window.__bg){window.__bg=1;call("galeria").then(g=>{GAL=g;bgfx()}).catch(()=>{})}};

/* ===== Comissões e permissões, custos de actividades, dívidas e multas, estatísticas, cartão digital ===== */
const GLOB=["Administrador","Coordenador arquidiocesano","Vice-coordenador arquidiocesano","Tesoureiro","Secretário","Direção arquidiocesana"];
const pode=m=>!!ME&&(ME.role==="Administrador"||(ME.perms||[]).includes(m));
const kz=n=>Number(n||0).toLocaleString("pt-PT")+" Kz";
let EX={IP:[],comissoes:[]},DV=null;
const _load=load;load=async function(){await _load();try{EX=await call("extra")}catch(e){EX={IP:[],comissoes:[]}}DV=null};
const fileData=async file=>{if(!file||!file.size)throw new Error("Anexe o comprovativo de pagamento.");
 if(file.type==="application/pdf"){if(file.size>4e6)throw new Error("PDF demasiado grande (máx. 4 MB).");return await new Promise((ok,ko)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=()=>ko(new Error("Falha ao ler o ficheiro."));r.readAsDataURL(file)})}
 const u=await small(file,1400);if(!u)throw new Error("Anexe uma imagem ou um PDF.");return u};

/* ---- abas novas ---- */
const _s5=setup;setup=function(){_s5();const add=(k,n)=>{const b=document.createElement("button");b.dataset.k=k;b.textContent=n;if(tab===k)b.className="on";$("#tabs").appendChild(b)};
 add("div",isM()?"As minhas dívidas":"Dívidas");if(!isM())add("est","Estatísticas");if(isM())add("cartao","O meu cartão")};
const _d5=draw;draw=function(){_d5();extraDraw()};
function extraDraw(){
 $("#fac").hidden=!(GLOB.includes(ME.role)||pode("act"));
 const gl=$("#gl");if(gl)gl.hidden=ME.role!=="Administrador";
 ["div","est","cartao"].forEach(k=>{const s=$("#s-"+k);if(s)s.hidden=tab!==k});
 if(tab==="div")dvDraw();if(tab==="est")estDraw();if(tab==="cartao")cartaoTab();if(tab==="insc")ccuDraw();
 document.querySelectorAll("#lm button[data-f]").forEach(b=>{const p=b.previousElementSibling;if(!p||!p.dataset.ct){const c=document.createElement("button");c.className="x";c.dataset.ct=b.dataset.f;c.textContent="Cartão";b.parentNode.insertBefore(c,b)}});
}
$("#act").addEventListener("change",()=>ccuDraw());

/* ---- custos das actividades ---- */
function ccuDraw(){
 const el=$("#ccu"),a=D.A.find(x=>x.ID===$("#act").value);if(!a){el.innerHTML="";return}
 const cb=a["Cobrança"]||"Sem custo",cu=Number(a["Custo (Kz)"])||0,pz=a["Prazo"]?dm(a["Prazo"]):"";
 let h="<b>💰 Custos da actividade</b>";
 if(cb==="Sem custo")h+="<small>Esta actividade não tem custo.</small>";
 else if(cb==="Individual")h+=`<div class="ln2"><span>Custo individual</span><b>${kz(cu)}</b></div><small>Cada membro inscrito fica com esta dívida${pz?" até "+pz:""}.</small>`;
 else{
  const ins=EX.IP.filter(x=>x["ID actividade"]===a.ID),livres=D.pars.filter(p=>!ins.some(x=>x["Paróquia"]===p.p));
  h+=`<div class="ln2"><span>Custo por paróquia</span><b>${kz(cu)}</b></div><small>A paróquia só entra na lista e na dívida depois de o coordenador paroquial a inscrever. A inscrição vale para toda a paróquia.${pz?" Prazo: "+pz+".":""}</small>`;
  if(!isM()&&livres.length)h+=`<div class="row"><select id="ipar">${livres.map(p=>`<option value="${esc(p.v)}|${esc(p.p)}">${esc(p.p)}</option>`).join("")}</select><button class="p" id="ipb">Inscrever paróquia</button></div>`;
  h+=`<small><b>Paróquias inscritas (${ins.length}):</b> ${ins.map(x=>esc(x["Paróquia"])).join("; ")||"nenhuma ainda"}</small>`}
 if(GLOB.includes(ME.role)||pode("act"))h+=`<button class="x" data-ae="${a.ID}">Alterar custo / prazo</button>`;
 el.innerHTML=h}

/* ---- dívidas e multas ---- */
const msgDiv=d=>`Olá ${d.devedor}, a paz de Cristo! 🙏${NL}Tem em dívida: ${d.desc}.${NL}Valor: ${d.valor==null?"por definir":kz(d.valor)}${d.multa?" + multa de "+d.multa+"% = "+kz(d.total):""}.${NL}${d.atraso?"Está em atraso há "+d.dias+" dias.":"Prazo: "+dm(d.prazo)+"."}${NL}Por favor regularize e envie o comprovativo pela app.${NL}${WA_FIRMA}`;
function dvShell(){const s=$("#s-div");if(s.dataset.ok)return;s.dataset.ok=1;
 s.innerHTML=`<div id="dk" class="kpi"></div><form onsubmit="return false" id="dcfg" hidden><b>Valores fixos das quotas (por mês)</b><small>Os valores são <b>fixos</b>: quem paga vê o valor já calculado e não o pode alterar. <b>Quota individual:</b> um valor único, definido aqui. <b>Quota por membro de grupo:</b> de 100 a 1000 Kz, para todas as paróquias (valor padrão) ou para cada paróquia. A <b>quota colectiva</b> de cada paróquia é a percentagem indicada (40%) do total dos membros activos registados. Exemplo: 200 Kz × 50 membros × 40% = 4 000 Kz por mês. <b>Membro activo</b> é todo o que está registado no app, mesmo sem ter feito o primeiro login; <b>passivo</b> é o bloqueado ou o que já deixou o grupo. Só os activos contam para as quotas. Só o administrador, o tesoureiro e o coordenador arquidiocesano.</small><label>Quota individual (Kz por mês)<input name="quotaInd" type="number" min="0" step="any"></label><label>Quota por membro de grupo, valor padrão (100 a 1000 Kz)<input name="quotaCol" type="number" min="100" max="1000" step="any"></label><label>Percentagem da quota colectiva (%)<input name="pctCol" type="number" min="1" max="100" step="any"></label><details><summary>Valor por paróquia (quando for diferente do padrão)</summary><div id="dpars"></div></details><button class="p">Guardar valores</button></form>
 <div class="row"><input id="dq" type="search" placeholder="🔎 Procurar devedor ou actividade" autocomplete="off"><select id="df"><option value="">Todas</option><option value="atraso">Só em atraso</option><option value="Quota">Quotas</option><option value="Actividade">Actividades</option></select></div><form onsubmit="return false" id="dpay" hidden></form><ul id="dl"></ul><small>Multa: o responsável pode aplicar entre 10% e 100% às dívidas em atraso. Sugestão: 10% por cada mês de atraso. As multas aparecem somadas ao valor em dívida.</small>`;
 $("#dq").oninput=dvList;$("#df").onchange=dvList;
 $("#dcfg").onsubmit=async e=>{e.preventDefault();const o=Object.fromEntries(new FormData(e.target)),pars={};e.target.querySelectorAll("input[data-par]").forEach(i=>{pars[i.dataset.par]=i.value});try{await call("cfgSet",{...o,pars});await load();DV=null;await dvDraw();alert("Valores guardados.")}catch(x){err(x)}}}
async function dvDraw(){dvShell();
 if(!DV){if(dvDraw.busy)return;dvDraw.busy=1;try{DV=await call("dividas")}catch(x){err(x)}dvDraw.busy=0;if(!DV)return}
 const r=DV.resumo;$("#dk").innerHTML=`<div>Dívidas<b>${r.n}</b></div><div>Em atraso<b>${r.atraso}</b></div><div>Total a receber<b>${kz(r.total)}</b></div><div>Multas<b>${kz(r.multas)}</b></div>`;
 const c=$("#dcfg");c.hidden=!DV.podeMulta;if(DV.podeMulta){c.quotaInd.value=DV.cfg.quotaInd||"";c.quotaCol.value=DV.cfg.quotaCol||"";c.pctCol.value=DV.cfg.pctCol||40;
  const qp=(EX.qv&&EX.qv.pars)||{};$("#dpars").innerHTML=D.pars.slice().sort((a,b)=>a.p.localeCompare(b.p,"pt")).map(p=>{const q=qp[p.p]||{nm:0,mensal:0};return `<label>${esc(p.p)}<small>${q.nm} membros activos · quota colectiva ${kz(q.mensal)} por mês</small><input type="number" min="100" max="1000" step="any" data-par="${esc(p.p)}" placeholder="padrão" value="${(DV.cfg.pars&&DV.cfg.pars[p.p])||""}"></label>`}).join("")}
 dvList()}
function dvList(){if(!DV)return;const q=nz($("#dq").value),f=$("#df").value;
 $("#dl").innerHTML=DV.lista.map((d,i)=>({d,i})).filter(({d})=>(!q||nz(d.devedor+" "+d.desc+" "+d.par).includes(q))&&(!f||(f==="atraso"?d.atraso:d.tipo===f))).map(({d,i})=>
 `<li style="flex-wrap:wrap"><div><b>${esc(d.devedor)}</b><small>${esc(d.desc)} · vence ${dm(d.prazo)}${d.atraso?` · <b style="color:#b00020">${d.dias} dias de atraso</b>`:" · dentro do prazo"}</small>${d.meses?`<small>${d.meses.map(mlab).join(", ")}</small>`:""}</div>
 <div style="text-align:right"><b>${d.valor==null?"valor por definir":kz(d.valor)}</b>${d.multa?`<small>+ multa ${d.multa}% = <b>${kz(d.total)}</b></small>`:""}</div>
 <div class="row" style="width:100%;gap:6px;flex-wrap:wrap">${isM()?"":`<button class="wa" data-dw="${i}">📲 Cobrar</button>`}${DV.podeMulta&&d.atraso?`<button class="x" data-dm="${i}">${d.multa?"Alterar multa":"Aplicar multa"} (sugestão ${d.sug}%)</button>`:""}${!isM()&&d.tipo==="Actividade"?`<button class="p" data-dp="${i}">Registar pagamento</button>`:""}${d.tipo==="Quota"&&!isM()?"<small>Registe o pagamento no separador Quotas.</small>":""}</div></li>`).join("")||'<li class="mute">Sem dívidas. 🙏</li>'}

/* ---- estatísticas ---- */
const cnt=(a,f)=>{const o={};a.forEach(x=>{const k=f(x)||"—";o[k]=(o[k]||0)+1});return Object.entries(o).sort((a,b)=>b[1]-a[1])};
const barras=(t,P,lim)=>{P=P.slice(0,lim||99);const mx=Math.max(1,...P.map(p=>p[1]));return `<div class="box"><b>${t}</b>${P.map(([k,v])=>`<div class="bar"><span>${esc(k)}</span><i style="width:${Math.max(3,v/mx*100)}%"></i><b>${v}</b></div>`).join("")||"<small>Sem dados.</small>"}</div>`};
function estDraw(){const TODOS=D.M,bq=new Set(EX.bloq||[]),M=TODOS.filter(m=>m["Situação"]!=="Passivo"&&!bq.has(m["Código"])),pas=TODOS.length-M.length,n=M.length,ids=M.map(m=>idade(m["Nascimento"])).filter(x=>isFinite(x));
 const fx=a=>a<12?"Até 11 anos":a<18?"12 a 17 anos":a<26?"18 a 25 anos":a<36?"26 a 35 anos":"36 anos ou mais",ordem=["Até 11 anos","12 a 17 anos","18 a 25 anos","26 a 35 anos","36 anos ou mais"];
 const fa=ordem.map(k=>[k,M.filter(m=>fx(idade(m["Nascimento"]))===k).length]);
 const sac={};M.forEach(m=>String(m["Sacramentos"]||"").split(/[,;]+/).map(x=>x.trim()).filter(Boolean).forEach(s=>{sac[s]=(sac[s]||0)+1}));
 const parOk=new Set(M.map(m=>m["Paróquia"])).size;
 $("#s-est").innerHTML=`<div class="kpi"><div>Membros activos<b>${n}</b></div><div>Passivos<b>${pas}</b></div><div>Paróquias com membros<b>${parOk}</b></div><div>Idade média<b>${ids.length?Math.round(ids.reduce((a,b)=>a+b,0)/ids.length):"—"} anos</b></div><div>Actividades / inscrições<b>${D.A.length} / ${D.I.length}</b></div></div>`
 +barras("Por vigararia",cnt(M,m=>m["Vigararia"]))+barras("Por paróquia (as 12 maiores)",cnt(M,m=>m["Paróquia"]),12)+barras("Por género",cnt(M,m=>m["Género"]))+barras("Por faixa etária",fa)
 +barras("Por tipo de membro",cnt(M,m=>m["Tipo"]))+barras("Sacramentos",Object.entries(sac).sort((a,b)=>b[1]-a[1]))+barras("Ingressos por ano",cnt(M,m=>String(m["Ingresso"]).slice(0,4)).sort((a,b)=>a[0]<b[0]?-1:1))
 +`<small>Os números respeitam o seu âmbito (${esc(ME.role)}${ME.vig?" — "+esc(ME.vig):""}${ME.par?" — "+esc(ME.par):""}).</small>`}

/* ---- cartão digital ---- */
async function cartao(cod){try{const r=await call("ficha",{codigo:cod}),m=r.m;
 doc(`<div class="cw"><div class="cartao"><div class="ch1"><img src="${LOGO}" alt=""><div><b>ASSOCIAÇÃO ARQUIDIOCESANA DE ACÓLITOS</b><small>Arquidiocese do Huambo</small></div></div><div class="cb"><div class="cp"><img src="${r.foto}" alt="Fotografia"></div><div class="ci"><div class="cn">${esc(m["Nome"])}</div><div class="cc">${esc(m["Código"])}</div><small>${esc(m["Paróquia"])}</small><small>${esc(m["Vigararia"])} · ${esc(m["Tipo"])}</small><small>Membro desde ${esc(String(m["Ingresso"]).slice(0,4))}</small></div><div class="cq" id="cqr"></div></div><div class="cf">Cartão pessoal e intransmissível · leia o QR para verificar</div></div></div>`);
 try{new QRCode($("#cqr"),{text:r.qr,width:84,height:84})}catch(e){$("#cqr").textContent="QR"}}catch(x){err(x)}}
function cartaoTab(){$("#s-cartao").innerHTML=`<div class="box"><b>O meu cartão de membro</b><small>Mostre o cartão (com o código QR) nas actividades e reuniões. Pode também tirar uma captura de ecrã.</small><button class="p" data-ct="${esc(ME.cod)}">Abrir o meu cartão</button></div>`}

/* ---- comissões (administrador) ---- */
const _acc=accDraw;accDraw=function(){_acc();const cs=ACC.comissoes||[];
 $("#cbox").innerHTML=`<div class="box"><b>Comissões e subcomissões</b><small>Crie as comissões e depois atribua, a cada responsável, a comissão e o que ele pode adicionar ou alterar. Cada responsável só altera o que a sua comissão criou.</small><div class="row"><input id="cn" placeholder="Nome (ex.: Subcomissão de Liturgia)"><select id="ct2"><option>Comissão</option><option>Subcomissão</option></select><button class="p" id="cadd">Criar</button></div><ul>${cs.map(c=>`<li><div>${esc(c["Comissão"])}<small>${esc(c["Tipo"])}</small></div><button class="x" data-cdel="${esc(c["Comissão"])}">Apagar</button></li>`).join("")||'<li class="mute">Nenhuma comissão criada.</li>'}</ul></div>`;
 [...$("#lac").children].forEach((li,i)=>{const u=ACC.lista[i];if(!u)return;
  li.insertAdjacentHTML("beforeend",`<div style="width:100%"><label>Comissão<select data-f="cm"><option value="">— nenhuma —</option>${cs.map(c=>`<option${c["Comissão"]===u.cm?" selected":""}>${esc(c["Comissão"])}</option>`).join("")}</select></label><fieldset data-f="pm"><legend>Pode adicionar / editar</legend>${Object.entries(ACC.mods).map(([k,n])=>`<label><input type="checkbox" value="${k}"${(u.pm||[]).includes(k)?" checked":""}> ${esc(n)}</label>`).join(" ")}</fieldset></div>`)})};

/* ---- cliques ---- */
document.addEventListener("click",async e=>{const b=e.target.closest("button");if(!b)return;const d=b.dataset;
 try{
  if(d.ct)await cartao(d.ct);
  if(b.id==="ipb"){const [v,p]=$("#ipar").value.split("|"),id=$("#act").value;await call("inscreverPar",{id,vig:v,par:p});await load();draw()}
  if(d.ae){const a=D.A.find(x=>x.ID===d.ae),c=prompt("Cobrança: 1 = sem custo, 2 = individual, 3 = por paróquia",{"Sem custo":"1","Individual":"2","Paróquia":"3"}[a["Cobrança"]||"Sem custo"]);
   if(c!==null){const cobranca={"1":"Sem custo","2":"Individual","3":"Paróquia"}[c.trim()];if(!cobranca)throw new Error("Escolha 1, 2 ou 3.");
    let custo=0,prazo="";if(cobranca!=="Sem custo"){custo=prompt("Custo (Kz):",a["Custo (Kz)"]||"");if(custo===null)return;prazo=prompt("Prazo de pagamento (aaaa-mm-dd):",String(a["Prazo"]||a["Data"]).slice(0,10));if(prazo===null)return}
    await call("actividadeEdit",{id:d.ae,cobranca,custo,prazo});await load();draw()}}
  if(d.dw!==undefined){const x=DV.lista[+d.dw];wopen(x.tel,msgDiv(x))}
  if(d.dm!==undefined){const x=DV.lista[+d.dm],p=prompt("Multa em % (de 10 a 100). Sugestão: "+x.sug+"%. Escreva 0 para retirar a multa.",x.multa||x.sug);if(p===null)return;
   const pct=Number(p);if(!(pct===0||(pct>=10&&pct<=100)))throw new Error("A multa deve ficar entre 10% e 100%.");
   const motivo=pct?(prompt("Motivo (opcional):","")||""):"";await call("multaSet",{k:x.k,pct,motivo});DV=null;await dvDraw()}
  if(d.dp!==undefined){const x=DV.lista[+d.dp],f=$("#dpay");f.hidden=false;
   f.innerHTML=`<b>Registar pagamento — ${esc(x.devedor)}</b><small>${esc(x.desc)}</small><input name="valor" type="number" min="0" step="any" value="${x.total||x.valor||""}" required><label>Comprovativo (PDF ou imagem) — obrigatório<input name="comp" type="file" accept="image/*,application/pdf" required></label><button class="p">Enviar para aprovação</button><button type="button" class="x" id="dpx">Cancelar</button>`;
   f.onsubmit=async ev=>{ev.preventDefault();const fd=new FormData(f);try{const comp=await fileData(fd.get("comp"));
    await call("quota",{tipo:x.tp,codigo:x.cod,vig:x.vig,par:x.par,valor:fd.get("valor"),ref:x.ref,comp});f.hidden=true;await load();DV=null;draw();alert("Pagamento registado. Aguarda a aprovação do tesoureiro ou do administrador.")}catch(z){err(z)}};
   f.scrollIntoView()}
  if(b.id==="dpx")$("#dpay").hidden=true;
  if(b.id==="cadd"){await call("comissaoAdd",{nome:$("#cn").value,tipo:$("#ct2").value});await accLoad()}
  if(d.cdel&&confirm("Apagar «"+d.cdel+"»? As pessoas já ligadas a ela ficam com o nome mas devem ser actualizadas.")){await call("comissaoDel",{nome:d.cdel});await accLoad()}
 }catch(x){err(x)}});


/* ===== Acessos: todo o membro é utilizador (código + BI), palavra-passe privada, reposição, bloqueio e PDF ===== */
let aposLogin=()=>{window.__U=ME.user;try{localStorage.setItem("ac:last",JSON.stringify({me:ME}))}catch(_){}rpc({op:"assinatura",t:T}).then(s=>{SIGC=s;try{localStorage.setItem("ac:sig",s)}catch(_){}}).catch(()=>{});setTimeout(()=>call("dividas").catch(()=>{}),1500)};
async function abrir(){aposLogin();await load();$("#auth").hidden=true;$("#app").hidden=false;$("#who").textContent=`${ME.nome} · ${ME.role}${ME.vig?" · "+ME.vig:""}${ME.par?" · "+ME.par:""}`;setup();draw();
 if(!$("#pwb")){const b=document.createElement("button");b.id="pwb";b.className="x";b.textContent="🔑 Mudar palavra-passe";b.onclick=()=>pwForm(false);$("#out").before(b)}}
const pwCheck=p=>p.length<8?"Mínimo de 8 caracteres.":(!/[A-Za-z]/.test(p)||!/[0-9]/.test(p)||!/[^A-Za-z0-9]/.test(p))?"Use letras, números e pelo menos um símbolo (! @ # $ % & * ...).":"";
function pwForm(forced){
 const o0=document.getElementById("pwo");if(o0)o0.remove();
 const o=document.createElement("div");o.id="pwo";o.style.cssText="position:fixed;inset:0;z-index:100;background:var(--bg);overflow:auto;padding:16px;display:flex;justify-content:center;align-items:flex-start";
 o.innerHTML=`<form class="box" style="max-width:420px;width:100%"><h2>${forced?"Defina a sua palavra-passe":"Mudar palavra-passe"}</h2><small>${forced?"É o seu primeiro acesso (ou o acesso foi reposto). Escolha uma palavra-passe só sua; ninguém, nem o coordenador, a vai conhecer.":"Escolha uma nova palavra-passe."}</small>${forced?"":'<input name="atual" type="password" placeholder="Palavra-passe actual" autocomplete="current-password" required>'}<input name="nova" type="password" placeholder="Nova palavra-passe" autocomplete="new-password" required><input name="conf" type="password" placeholder="Repita a nova palavra-passe" autocomplete="new-password" required><small>Mínimo de 8 caracteres, com <b>letras</b>, <b>números</b> e pelo menos um <b>símbolo</b> (! @ # $ % & * ...). Não use o número do BI.</small><div id="pwe" style="color:#b00020"></div><button class="p">Guardar</button>${forced?"":'<button type="button" class="x" id="pwx">Cancelar</button>'}</form>`;
 document.body.appendChild(o);const f=o.querySelector("form"),E=o.querySelector("#pwe");
 if(!forced)o.querySelector("#pwx").onclick=()=>o.remove();
 f.onsubmit=async e=>{e.preventDefault();const nova=f.nova.value,m=pwCheck(nova);
  if(m){E.textContent=m;return}if(nova!==f.conf.value){E.textContent="As duas palavras-passe não coincidem.";return}
  try{await call(forced?"senhaNova":"senhaMudar",forced?{nova}:{atual:f.atual.value,nova});o.remove();if(forced)await abrir();else alert("Palavra-passe alterada.")}catch(x){E.textContent=x.message||String(x)}}}

/* ---- botões na lista de membros ---- */
const _ed2=extraDraw;extraDraw=function(){_ed2();
 if(tab!=="membros"||isM())return;
 document.querySelectorAll("#lm li").forEach(li=>{const f=li.querySelector("button[data-f]");if(!f||li.querySelector("[data-rs]"))return;const cod=f.dataset.f,bq=(EX.bloq||[]).includes(cod);
  f.insertAdjacentHTML("beforebegin",`<button class="x" data-rs="${esc(cod)}" title="A palavra-passe volta a ser o BI">Repor acesso</button>`+(ME.role==="Administrador"?`<button class="x" data-bq="${esc(cod)}" data-bl="${bq?"1":""}">${bq?"🔓 Desbloquear":"🔒 Bloquear"}</button>`:""))})};
document.addEventListener("click",async e=>{const b=e.target.closest("button");if(!b)return;const d=b.dataset;
 try{
  if(d.rs&&confirm("Repor o acesso de "+d.rs+"? A palavra-passe volta a ser o número do BI e a pessoa terá de a trocar no próximo acesso.")){alert(await call("senhaRepor",{cod:d.rs}))}
  if(d.bq){const bl=d.bl!=="1";if(confirm((bl?"Bloquear":"Desbloquear")+" o acesso de "+d.bq+"?")){await call("acessoBloquear",{cod:d.bq,bloquear:bl});await load();draw()}}
  if(b.id==="acb"){window.ACQ=$("#acq").value.trim();await accLoad()}
  if(b.id==="pdfp")pdfPrograma();
  if(b.id==="pdfa")pdfActividades();
 }catch(x){err(x)}});

/* ---- acessos (administrador): pesquisar membros e criar utilizadores ---- */
const _acc2=accDraw;accDraw=function(){_acc2();
 if(!$("#ubox")){$("#cbox").insertAdjacentHTML("beforebegin",'<div id="ubox"></div>')}
 const cargos=(ACC.roles||[]).filter(r=>r!=="Administrador"&&r!=="Membro");
 $("#ubox").innerHTML=`<div class="box"><b>Procurar utilizador ou membro</b><small>Os membros (código + BI) não aparecem na lista até os procurar. Para bloquear um membro, procure-o aqui e escolha o estado «Bloqueado», ou use o botão 🔒 na lista de membros.</small><div class="row"><input id="acq" type="search" placeholder="Nome ou código (ex.: ICSC001)" value="${esc(window.ACQ||"")}"><button class="p" id="acb">Procurar</button></div></div>
 <form class="box" id="fun" onsubmit="return false"><b>Criar utilizador (cargos atribuídos pelo administrador)</b><small>Coordenador arquidiocesano, tesoureiro, secretário, coordenador de vigararia, etc. A palavra-passe temporária (letras e números) é trocada pela pessoa no primeiro acesso.</small><input name="nome" placeholder="Nome completo" required><input name="u" placeholder="Utilizador" required><select name="cargo">${cargos.map(c=>`<option>${esc(c)}</option>`).join("")}</select><div class="row"><select name="vig" id="uvg"></select><select name="par" id="upr"></select></div><input name="pass" placeholder="Palavra-passe temporária (6+ letras/números)" required><button class="p">Criar utilizador</button></form>`;
 geo($("#uvg"),$("#upr"));
 $("#fun").onsubmit=async e=>{e.preventDefault();const o=Object.fromEntries(new FormData(e.target));try{alert(await call("utilizadorNovo",o));e.target.reset();window.ACQ="";await accLoad()}catch(x){err(x)}}};

/* ---- PDF sem bibliotecas (funciona também offline) ---- */
const BS=String.fromCharCode(92);
const HW=[278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584];
const WIN={8212:151,8211:150,8216:145,8217:146,8220:147,8221:148,8226:149,8364:128,8230:133};
const pdfEnc=s=>{let o="";for(const ch of String(s)){let c=ch.codePointAt(0);if(WIN[c])c=WIN[c];else if(c>255)c=63;o+=String.fromCharCode(c)}return o};
const pdfEsc=s=>pdfEnc(s).split(BS).join(BS+BS).split("(").join(BS+"(").split(")").join(BS+")");
const pdfW=(s,sz,b)=>{let w=0;for(const ch of String(s)){const c=ch.charCodeAt(0);w+=(c>=32&&c<=126)?HW[c-32]:(c>=192&&c<=255?(c<224?667:556):556)}return w*sz/1000*(b?1.06:1)};
const pdfWrap=(s,max,sz,b)=>{const out=[];let ln="";String(s).split(" ").forEach(w=>{const t=ln?ln+" "+w:w;if(!ln||pdfW(t,sz,b)<=max)ln=t;else{out.push(ln);ln=w}});if(ln)out.push(ln);return out.length?out:[""]};
function pdfCriar(titulo,sub,blocos,nome){
 const W=595,H=842,M=50,TW=W-2*M,pg=[];let cur,y;
 const nova=()=>{cur=[];pg.push(cur);y=H-M;cur.push(["T","B",14,M,y,"Associação Arquidiocesana de Acólitos do Huambo"]);y-=16;cur.push(["T","R",10,M,y,"Arquidiocese do Huambo"]);y-=8;cur.push(["L",M,y,W-M,y]);y-=24;cur.push(["T","B",16,M,y,titulo]);y-=18;if(sub){cur.push(["T","R",10,M,y,sub]);y-=14}y-=8};
 nova();
 const lin=(x,sz,b,ind)=>pdfWrap(x,TW-(ind||0),sz,b).forEach(l=>{if(y<M+34)nova();cur.push(["T",b?"B":"R",sz,M+(ind||0),y,l]);y-=sz+4});
 blocos.forEach(k=>{if(k.sp){y-=k.sp;return}if(k.h){if(y<M+70)nova();y-=6;lin(k.h,11,true,0)}else lin(k.x,10,false,k.i||0)});
 const N=pg.length,hoje=new Date().toLocaleDateString("pt-PT");
 pg.forEach((p,i)=>{p.push(["L",M,40,W-M,40]);p.push(["T","R",8,M,28,"Gerado pelo app em "+hoje]);p.push(["T","R",8,W-M-pdfW("Página "+(i+1)+" de "+N,8)-20,28,"Página "+(i+1)+" de "+N])});
 let out="%PDF-1.4"+NL;const off=[];const obj=(n,body)=>{off[n]=out.length;out+=n+" 0 obj"+NL+body+NL+"endobj"+NL};
 obj(1,"<</Type/Catalog/Pages 2 0 R>>");
 obj(2,"<</Type/Pages/Kids["+pg.map((_,i)=>(5+2*i)+" 0 R").join(" ")+"]/Count "+N+">>");
 obj(3,"<</Type/Font/Subtype/Type1/BaseFont/Helvetica/Encoding/WinAnsiEncoding>>");
 obj(4,"<</Type/Font/Subtype/Type1/BaseFont/Helvetica-Bold/Encoding/WinAnsiEncoding>>");
 pg.forEach((p,i)=>{const c=p.map(o=>o[0]==="T"?"BT /"+(o[1]==="B"?"F2":"F1")+" "+o[2]+" Tf "+o[3]+" "+o[4]+" Td ("+pdfEsc(o[5])+") Tj ET":"0.6 G 0.6 w "+o[1]+" "+o[2]+" m "+o[3]+" "+o[4]+" l S").join(NL);
  obj(5+2*i,"<</Type/Page/Parent 2 0 R/MediaBox[0 0 "+W+" "+H+"]/Resources<</Font<</F1 3 0 R/F2 4 0 R>>>>/Contents "+(6+2*i)+" 0 R>>");
  obj(6+2*i,"<</Length "+c.length+">>"+NL+"stream"+NL+c+NL+"endstream")});
 const total=5+2*N,xr=out.length;out+="xref"+NL+"0 "+total+NL+"0000000000 65535 f "+NL;for(let i=1;i<total;i++)out+=String(off[i]).padStart(10,"0")+" 00000 n "+NL;
 out+="trailer"+NL+"<</Size "+total+"/Root 1 0 R>>"+NL+"startxref"+NL+xr+NL+"%%EOF";
 const by=new Uint8Array(out.length);for(let i=0;i<out.length;i++)by[i]=out.charCodeAt(i);
 const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([by],{type:"application/pdf"}));a.download=nome;document.body.appendChild(a);a.click();a.remove();return by}
function pdfPrograma(){const t=$("#pt").value,r=$("#pr").value;
 const L=D.Prog.filter(p=>p["Período"]===t&&String(p["Referência"]).slice(0,r.length)===r).sort((a,b)=>String(a["Data"])<String(b["Data"])?-1:1),B=[];
 L.forEach(p=>{B.push({h:(p["Data"]?dm(p["Data"])+" — ":"")+p["Actividade"]});if(p["Local"])B.push({x:"Local: "+p["Local"],i:12});if(p["Participantes"])B.push({x:"Participantes: "+p["Participantes"],i:12});if(p["Objectivos"])B.push({x:"Objectivos: "+p["Objectivos"],i:12});B.push({sp:4})});
 if(!L.length)B.push({x:"Sem actividades no programa para este período."});
 return pdfCriar("Programa de actividades",t+(r?" · "+r:"")+" · "+L.length+(L.length===1?" actividade":" actividades"),B,"Programa-"+t+"-"+(r||"todos")+".pdf")}
function pdfActividades(){const L=[...D.A].sort((a,b)=>String(a["Data"])<String(b["Data"])?-1:1),B=[];
 L.forEach(a=>{B.push({h:dm(a["Data"])+" — "+a["Título"]});if(a["Local"])B.push({x:"Local: "+a["Local"],i:12});const cb=a["Cobrança"]||"Sem custo";B.push({x:cb==="Sem custo"?"Sem custo.":"Custo "+(cb==="Individual"?"individual":"por paróquia")+": "+kz(a["Custo (Kz)"])+(a["Prazo"]?" · pagar até "+dm(a["Prazo"]):""),i:12});B.push({sp:4})});
 if(!L.length)B.push({x:"Ainda não há actividades."});
 return pdfCriar("Actividades da associação","Total: "+L.length,B,"Actividades.pdf")}
/* botões de PDF nas áreas de programa e actividades */
const _ed3=extraDraw;extraDraw=function(){_ed3();
 if(!$("#pdfp")){const b=document.createElement("button");b.id="pdfp";b.className="x";b.textContent="⬇ Baixar programa (PDF)";$("#s-prog").insertBefore(b,$("#s-prog").firstChild)}
 if(!$("#pdfa")){const b=document.createElement("button");b.id="pdfa";b.className="x";b.textContent="⬇ Baixar actividades (PDF)";$("#s-insc").insertBefore(b,$("#s-insc").firstChild)}};


/* ---- formulário de quotas: valor FIXO calculado pelo app (não editável) ---- */
function qHint(){const f=$("#fq"),q=EX.qv;if(!f||!q||q.ind===undefined)return;
 let h=$("#qh");if(!h){h=document.createElement("small");h.id="qh";f.querySelector("input[name=valor]").parentNode.after(h)}
 const v=f.valor;v.readOnly=true;let val=0,txt="";
 if($("#qt").value==="Individual"){val=q.ind;txt=val?`Quota individual (valor fixo): ${kz(val)} por mês.`:"O valor da quota individual ainda não foi definido pelo administrador."}
 else{const p=q.pars[$("#qpp").value];
  if(!$("#qpp").value)txt="Escolha a paróquia para ver o valor da quota colectiva.";
  else if(!p||!p.valor)txt="O valor da quota por membro desta paróquia ainda não foi definido (aba Dívidas).";
  else if(!p.nm)txt="Esta paróquia ainda não tem membros de grupo registados.";
  else{val=p.mensal;txt=`Quota colectiva da paróquia (valor fixo): ${kz(p.mensal)} por mês = ${q.pct}% de ${kz(p.valor)} × ${p.nm} membros activos registados.`}}
 h.textContent=txt;v.value=val||"";v.placeholder="Valor fixo"}
const _ed4=extraDraw;extraDraw=function(){_ed4();if(tab==="quotas")qHint()};
$("#qt").addEventListener("change",qHint);$("#qpp").addEventListener("change",qHint);$("#qv").addEventListener("change",()=>setTimeout(qHint,0));

/* ---- membros activos e passivos ---- */
const PODE_SIT=["Administrador","Coordenador arquidiocesano","Coordenador paroquial"];
const _ed5=extraDraw;extraDraw=function(){_ed5();
 if(tab!=="membros"||isM())return;
 document.querySelectorAll("#lm li").forEach(li=>{const f=li.querySelector("button[data-f]");if(!f||li.querySelector("[data-sb]"))return;
  const cod=f.dataset.f,m=D.M.find(x=>x["Código"]===cod);if(!m)return;
  const pas=m["Situação"]==="Passivo",bl=(EX.bloq||[]).includes(cod);
  if(pas||bl){const d=li.querySelector("div")||li;d.insertAdjacentHTML("beforeend",`<small data-sb style="color:#b26a00">⏸ Passivo${bl?" · acesso bloqueado":""}${pas&&m["Motivo da situação"]?" · "+esc(m["Motivo da situação"]):""}</small>`)}
  else f.parentNode.parentNode.querySelector("div").insertAdjacentHTML("beforeend",'<small data-sb style="display:none"></small>');
  if(PODE_SIT.includes(ME.role))f.insertAdjacentHTML("beforebegin",`<button class="x" data-st="${esc(cod)}" data-ps="${pas?"1":""}">${pas?"✅ Tornar activo":"⏸ Tornar passivo"}</button>`)})};
document.addEventListener("click",async e=>{const b=e.target.closest("button[data-st]");if(!b)return;const cod=b.dataset.st,pas=b.dataset.ps==="1";
 try{if(pas){if(!confirm("Tornar "+cod+" membro activo outra vez? Volta a contar para as quotas."))return;await call("situacaoSet",{cod,situacao:"Activo"})}
  else{const mt=prompt("Passar "+cod+" a passivo. Motivo (ex.: Saiu do grupo):","Saiu do grupo");if(mt===null)return;await call("situacaoSet",{cod,situacao:"Passivo",motivo:mt})}
  await load();draw()}catch(x){err(x)}});


/* ===== Mensagem de Boas Festas na página inicial (20 de Dezembro a 6 de Janeiro) ===== */
function festaMsg(d){const m=d.getMonth()+1,dia=d.getDate();
 if(m===12&&dia>=20&&dia<=25)return{k:"natal",t:"🎄 Feliz e Santo Natal!",p:"A luz de Cristo nasce no meio de nós. Que o Menino Jesus encha de paz, alegria e esperança o seu coração e a sua família."};
 if(m===12&&dia>=26)return{k:"fim",t:"✨ Boas Festas!",p:"Que a bênção do Natal o acompanhe até ao fim do ano, e que 2027 seja um ano de graça, de saúde e de serviço ao altar."};
 if(m===1&&dia<=6)return{k:"ano",t:"🎆 Feliz Ano Novo!",p:"Que Deus abençoe cada dia de "+d.getFullYear()+" e nos mantenha unidos no serviço ao altar e à Igreja."};
 return null}
function festa(){const d=new Date(),f=festaMsg(d),s=$("#s-inicio");if(!f||!s||s.querySelector(".festa"))return;
 try{if(sessionStorage.getItem("festa-"+f.k))return}catch(_){}
 const nome=String(ME.nome||"").split(" ")[0],txt=`${f.t}${NL}${nome?nome+", a":"A"} Associação Arquidiocesana de Acólitos do Huambo deseja-lhe Boas Festas!${NL}${f.p}${NL}Obrigado por servir o altar com tanta dedicação. 🙏${NL}— A Coordenação Arquidiocesana`;
 const hero=s.querySelector(".hero");
 const html=`<div class="festa" data-fk="${f.k}"><button class="fx" data-fx="${f.k}" title="Fechar" aria-label="Fechar">✕</button><h3>${f.t}</h3><p>${esc(nome)?esc(nome)+", a":"A"} <b>Associação Arquidiocesana de Acólitos do Huambo</b> deseja-lhe Boas Festas!</p><p>${f.p}</p><p>Obrigado por servir o altar com tanta dedicação. 🙏</p><small>— A Coordenação Arquidiocesana</small><div><button class="wa" data-wfest="1">📲 Partilhar no WhatsApp</button></div></div>`;
 if(hero)hero.insertAdjacentHTML("afterend",html);else s.insertAdjacentHTML("afterbegin",html);
 s.querySelector(".festa").dataset.txt=txt}
const _hf=home;home=function(){_hf();festa()};
document.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;
 if(b.dataset.fx){try{sessionStorage.setItem("festa-"+b.dataset.fx,"1")}catch(_){}const f=b.closest(".festa");if(f)f.remove()}
 if(b.dataset.wfest){const f=b.closest(".festa");wopen("",f.dataset.txt)}});

$("#tabs").addEventListener("click",()=>{$("#err").textContent=""});
bgfx();

$("#err").textContent="";

$("#offb").onclick=async()=>{try{const L=JSON.parse(localStorage.getItem("ac:last"));ME=L.me;window.__U=ME.user;T="offline";SIGC=localStorage.getItem("ac:sig")||"";await load();$("#auth").hidden=true;$("#app").hidden=false;$("#who").textContent=`${ME.nome} · ${ME.role}${ME.vig?" · "+ME.vig:""}${ME.par?" · "+ME.par:""}`;setup();draw();setOff(true)}catch(x){err(x)}};
$("#clr").onclick=()=>{if(confirm("Apagar os dados guardados neste aparelho? Para voltar a usar offline, terá de entrar de novo com internet.")){Object.keys(localStorage).filter(k=>k.indexOf("ac:")===0).forEach(k=>localStorage.removeItem(k));location.reload()}};
try{if(localStorage.getItem("ac:last")){$("#offb").hidden=false;$("#clr").hidden=false}}catch(_){}
if("serviceWorker" in navigator&&window.addEventListener)window.addEventListener("load",()=>navigator.serviceWorker.register("sw.js").catch(()=>{}));
if(window.addEventListener)window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();const b=document.createElement("button");b.textContent="📲 Instalar app";b.style.cssText="position:fixed;right:12px;bottom:12px;z-index:50;padding:10px 14px;border:0;border-radius:24px;background:#9b1c2e;color:#fff;font:inherit;box-shadow:0 2px 8px #0005";b.onclick=()=>{b.remove();e.prompt()};document.body.appendChild(b)});
