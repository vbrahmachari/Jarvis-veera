const $ = id => document.getElementById(id);
const messages = $('messages');
let history = [];
let recognition = null;
function addMessage(role, content) {
  const item = document.createElement('div'); item.className = `message ${role}`;
  const label = document.createElement('b'); label.textContent = role === 'user' ? 'YOU' : 'JARVIS';
  const body = document.createElement('p'); body.textContent = content;
  item.append(label, body); messages.append(item); messages.scrollTop = messages.scrollHeight;
}
function speak(text) {
  if (!('speechSynthesis' in window)) return;
  speechSynthesis.cancel(); const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = 1; utterance.pitch = .95; speechSynthesis.speak(utterance);
}
async function ask(text) {
  const message = text.trim(); if (!message) return;
  addMessage('user', message); history.push({role:'user',content:message}); $('prompt').value=''; $('status').textContent='JARVIS IS THINKING…';
  try {
    const response = await fetch('/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message,history:history.slice(-8,-1)})});
    const data = await response.json(); if (!response.ok) throw new Error(data.error || 'Request failed');
    addMessage('assistant',data.reply); history.push({role:'assistant',content:data.reply}); $('status').textContent=data.demo?'AI BRAIN NOT CONNECTED':'SYSTEM ONLINE · READY'; speak(data.reply);
  } catch(e) { addMessage('assistant',`I couldn't connect: ${e.message}`); $('status').textContent='CONNECTION ISSUE'; }
}
$('chat-form').addEventListener('submit',e=>{e.preventDefault();ask($('prompt').value)});
$('mic').addEventListener('click',()=>{
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) { $('status').textContent='VOICE INPUT NOT SUPPORTED · TYPE BELOW'; return; }
  if (recognition) { recognition.stop(); recognition=null; return; }
  recognition = new SR(); recognition.lang='en-IN'; recognition.interimResults=false; recognition.maxAlternatives=1;
  recognition.onstart=()=>{$('status').textContent='LISTENING… SPEAK NOW';};
  recognition.onresult=e=>{const text=e.results[0][0].transcript;$('prompt').value=text;ask(text);};
  recognition.onerror=()=>{$('status').textContent='MIC ERROR · CHECK PERMISSION';};
  recognition.onend=()=>{recognition=null;if($('status').textContent==='LISTENING… SPEAK NOW')$('status').textContent='SYSTEM ONLINE · READY';};
  recognition.start();
});
$('clear').addEventListener('click',()=>{history=[];messages.replaceChildren();addMessage('assistant','Conversation cleared. How can I help?');});
fetch('/api/health').then(r=>r.json()).then(()=>{$('connection').textContent='SERVER CONNECTED';}).catch(()=>$('connection').textContent='OFFLINE');
let installPrompt;
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;$('install').classList.remove('hidden');});
$('install').addEventListener('click',async()=>{if(!installPrompt)return;installPrompt.prompt();await installPrompt.userChoice;installPrompt=null;$('install').classList.add('hidden');});
if('serviceWorker' in navigator) window.addEventListener('load',()=>navigator.serviceWorker.register('/sw.js').catch(()=>{}));
