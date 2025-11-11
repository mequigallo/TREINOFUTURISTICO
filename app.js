import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getAuth, onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { getFirestore, doc, setDoc, getDoc } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

const CFG = { firebase:{ apiKey:'', authDomain:'', projectId:'' }, aiProxyURL:'', whatsappNumber:'+5522991053351' };
let app, auth, db; const hasFb = CFG.firebase.apiKey && CFG.firebase.authDomain && CFG.firebase.projectId;
if (hasFb){ app = initializeApp(CFG.firebase); auth=getAuth(app); db=getFirestore(app); }

const qs = s=>document.querySelector(s);
const secAuth=qs('#auth'), secOnb=qs('#onboard'), secApp=qs('#app'); let user=null, profile=null;
function show(el){ el.classList.remove('hide') } function hide(el){ el.classList.add('hide') }
function route(){ if(!profile){ hide(secAuth); show(secOnb); hide(secApp) } else { hide(secAuth); hide(secOnb); show(secApp); qs('#hello').textContent='Olá, '+(profile.nome?.split(' ')[0]||'atleta')+'!'; renderCalendar(); } }
function routeAuth(){ show(secAuth); hide(secOnb); hide(secApp) }

async function demoLogin(){ user={uid:'DEMO', email:'demo@local', demo:true}; loadProfileLocal(); route(); }
function loadProfileLocal(){ user=user||JSON.parse(localStorage.getItem('dt_user')||'null')||{uid:'DEMO',email:'demo@local',demo:true}; localStorage.setItem('dt_user',JSON.stringify(user)); profile=JSON.parse(localStorage.getItem('dt_profile')||'null'); }
async function loadProfile(){ if (hasFb && !user?.demo){ const snap=await getDoc(doc(db,'profiles',user.uid)); profile=snap.exists()?snap.data():null; if(!profile) await setDoc(doc(db,'profiles',user.uid),{createdAt:Date.now()}); } else { loadProfileLocal() } }
async function saveProfile(){ profile={ nome:qs('#nome').value.trim(), altura:+qs('#altura').value, peso:+qs('#peso').value, dietaPref:qs('#dietaPref').value, objetivo:qs('#objetivo').value, experiencia:qs('#experiencia').value }; if (hasFb && !user?.demo){ await setDoc(doc(db,'profiles',user.uid), profile, {merge:true}); } else { localStorage.setItem('dt_profile', JSON.stringify(profile)) } route() }
function editProfile(){ if(!profile) return; qs('#nome').value=profile.nome||''; qs('#altura').value=profile.altura||''; qs('#peso').value=profile.peso||''; qs('#dietaPref').value=profile.dietaPref||'Come de tudo'; qs('#objetivo').value=profile.objetivo||'Saúde geral'; qs('#experiencia').value=profile.experiencia||'Iniciante'; show(secOnb); hide(secApp); }

async function loginEmail(){ if(!hasFb) return demoLogin(); await signInWithEmailAndPassword(auth, qs('#email').value, qs('#pass').value); }
async function signUp(){ if(!hasFb) return demoLogin(); await createUserWithEmailAndPassword(auth, qs('#emailUp').value, qs('#passUp').value); }
async function logout(){ if(hasFb) await signOut(auth); user=null; profile=null; localStorage.removeItem('dt_user'); localStorage.removeItem('dt_profile'); routeAuth(); }

async function askAI(task, extra=''){ if(CFG.aiProxyURL){ const prompt = task+'\nPerfil:'+JSON.stringify(profile)+'\n'+extra; const r=await fetch(CFG.aiProxyURL,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({prompt})}); const j=await r.json(); return j.text||JSON.stringify(j); } else { return task.includes('dieta')?`Plano alimentar (demo): Café: ovos+fruta | Almoço: proteína+arroz integral+salada | Lanche: iogurte+castanhas | Jantar: peixe/frango+legumes. Foco: ${profile?.objetivo} (${profile?.dietaPref}).`:`Treino (demo) — ${qs('#split').value}: aquecimento 10min, compostos 3x10, isoladores 3x12, core e alongamento. Foco: ${profile?.objetivo} (${profile?.experiencia}).`; } }
async function gerarDieta(){ qs('#dietaOut').textContent='Gerando...'; qs('#dietaOut').textContent=await askAI('Gerar dieta semanal com macros e substituições (pt-BR).', qs('#obsDieta').value) }
async function gerarTreino(){ qs('#treinoOut').textContent='Gerando...'; qs('#treinoOut').textContent=await askAI('Criar plano de treino semanal com execução, volume, progressão e descanso.', 'Split:'+qs('#split').value+'; Obs:'+qs('#obsTreino').value) }
function shareWhatsApp(t){ window.open('https://wa.me/?text='+encodeURIComponent(t),'_blank') }

let tInt=null, rInt=null, startAt=null, hist=[]; const cal=qs('#calendar'), log=qs('#trainLog'); function fmt(s){const m=String(Math.floor(s/60)).padStart(2,'0'); const ss=String(s%60).padStart(2,'0'); return m+':'+ss}
function loadHist(){ const k=user?.uid||'DEMO'; const all=JSON.parse(localStorage.getItem('dt_hist')||'{}'); hist=all[k]||[] }
function saveHist(){ const k=user?.uid||'DEMO'; const all=JSON.parse(localStorage.getItem('dt_hist')||'{}'); all[k]=hist; localStorage.setItem('dt_hist',JSON.stringify(all)) }
function startTrain(){ if(tInt) return; startAt=Date.now(); let s=0; qs('#timer').textContent=fmt(s); tInt=setInterval(()=>{s++; qs('#timer').textContent=fmt(s)},1000) }
function finishSet(){ if(rInt) clearInterval(rInt); let s=0; qs('#rest').textContent=fmt(s); rInt=setInterval(()=>{s++; qs('#rest').textContent=fmt(s)},1000); log.insertAdjacentHTML('beforeend','<li>Concluiu aparelho — '+new Date().toLocaleTimeString()+'</li>') }
function stopTrain(){ if(tInt){clearInterval(tInt); tInt=null} if(rInt){clearInterval(rInt); rInt=null} qs('#rest').textContent='—'; const dur=Math.round((Date.now()-startAt)/1000); hist.push({date:new Date().toISOString().slice(0,10), duration:dur}); saveHist(); renderCalendar() }
function renderCalendar(){ loadHist(); const now=new Date(); const y=now.getFullYear(), m=now.getMonth(); const first=new Date(y,m,1).getDay(); const days=new Date(y,m+1,0).getDate(); cal.innerHTML=''; for(let i=0;i<first;i++) cal.insertAdjacentHTML('beforeend','<div class=\"py-2\"></div>'); for(let d=1; d<=days; d++){ const dateStr=`${y}-${String(m+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`; const has=hist.find(h=>h.date===dateStr); cal.insertAdjacentHTML('beforeend', `<div class="py-2 rounded-xl border ${has?'border-[#00E0FF] bg-[#0c1221]':'border-slate-800'}">${d}</div>`)} }
function exportCSV(){ const rows=[['date','duration_seconds'],...hist.map(h=>[h.date,h.duration])]; const csv=rows.map(r=>r.join(',')).join('\n'); const blob=new Blob([csv],{type:'text/csv'}); const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='historico_treinos.csv'; a.click() }
function whatsReminder(){ shareWhatsApp('Bora treinar hoje? Abra o app: '+location.href) }

function bind(){ qs('#login').onclick=loginEmail; qs('#demo').onclick=demoLogin; qs('#signup').onclick=signUp; qs('#saveProfile').onclick=saveProfile; qs('#logout1').onclick=logout; qs('#logout2').onclick=logout; qs('#editProfile').onclick=editProfile; qs('#genDieta').onclick=gerarDieta; qs('#genTreino').onclick=gerarTreino; qs('#shareDieta').onclick=()=>shareWhatsApp(qs('#dietaOut').textContent); qs('#shareTreino').onclick=()=>shareWhatsApp(qs('#treinoOut').textContent); qs('#startTrain').onclick=startTrain; qs('#finishSet').onclick=finishSet; qs('#stopTrain').onclick=stopTrain; qs('#exportCSV').onclick=exportCSV; qs('#whatsReminder').onclick=whatsReminder; qs('#chatSend').onclick=sendChat; qs('#chatIn').addEventListener('keydown',e=>{if(e.key==='Enter') sendChat()}) }
async function sendChat(){ const input=qs('#chatIn'); const msg=input.value.trim(); if(!msg) return; input.value=''; qs('#chatLog').insertAdjacentHTML('beforeend', `<div><b>Você:</b> ${msg}</div>`); const text=await askAI('Responder curto como personal e nutricionista (pt-BR), com empatia e foco em ação.', 'Pergunta:'+msg); qs('#chatLog').insertAdjacentHTML('beforeend', `<div class="text-slate-300"><b>IA:</b> ${text}</div>`); qs('#chatLog').scrollTop=qs('#chatLog').scrollHeight }
async function main(){ bind(); if (hasFb){ onAuthStateChanged(auth, async (u)=>{ if(u){ user={uid:u.uid,email:u.email}; await loadProfile(); route() } else routeAuth() }) } else routeAuth(); if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js') }
main();
