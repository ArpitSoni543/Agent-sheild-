const decisions={read:{status:"allowed",icon:"✓",title:"Allowed",text:"Read-only access matches the sample policy. The request can proceed in this simulation.",policy:"READ_SCOPE_ALLOW",human:"NO",exec:"SIMULATED"},write:{status:"review",icon:"!",title:"Human approval required",text:"A payment update is a high-impact write. The sample policy pauses it for an authorized human decision.",policy:"HIGH_IMPACT_REVIEW",human:"YES",exec:"PAUSED"},delete:{status:"denied",icon:"×",title:"Denied",text:"The sample policy blocks destructive production operations. No execution is permitted.",policy:"PRODUCTION_DELETE_DENY",human:"NO",exec:"BLOCKED"},burst:{status:"denied",icon:"⏱",title:"Rate limited",text:"The request volume exceeds the sample velocity budget. Further calls are blocked until the policy window resets.",policy:"CUMULATIVE_RATE_LIMIT",human:"NO",exec:"BLOCKED"}};
const buttons=[...document.querySelectorAll(".request")];
function showDecision(key){const d=decisions[key];document.getElementById("decisionIcon").className="decision-icon "+(d.status==="allowed"?"allowed":d.status==="review"?"review":"denied");document.getElementById("decisionIcon").textContent=d.icon;document.getElementById("decisionTitle").textContent=d.title;document.getElementById("decisionText").textContent=d.text;document.getElementById("decisionPolicy").textContent=d.policy;document.getElementById("decisionHuman").textContent=d.human;document.getElementById("decisionExec").textContent=d.exec;buttons.forEach(b=>b.classList.toggle("active",b.dataset.action===key))}
buttons.forEach(b=>b.addEventListener("click",()=>showDecision(b.dataset.action)));if(buttons.length)showDecision("read");
const API="https://dummyjson.com";const $=id=>document.getElementById(id);
const result=$("apiResult"),records=$("apiRecords"),status=$("apiStatus"),dot=document.querySelector(".api-dot");
let audit=[];try{audit=JSON.parse(localStorage.getItem("agentShieldAudit")||"[]")}catch{audit=[]}
function safeText(value){return String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function logEvent(action,outcome,detail){audit.unshift({time:new Date().toLocaleString(),action,outcome,detail});audit=audit.slice(0,12);try{localStorage.setItem("agentShieldAudit",JSON.stringify(audit))}catch{}renderAudit()}
function renderAudit(){const el=$("apiAudit");if(!el)return;el.innerHTML=audit.length?audit.map(x=>'<div class="audit-item"><span>'+safeText(x.time)+' · '+safeText(x.action)+' — '+safeText(x.detail)+'</span><b>'+safeText(x.outcome)+'</b></div>').join(""):'<p class="muted">No activity yet.</p>'}
function renderRecords(items){$("recordCount").textContent=items.length+" records";records.innerHTML=items.map(x=>'<article class="api-record"><strong>'+safeText(x.title)+'</strong><p>'+safeText((x.body||"").slice(0,150))+'</p><small>RECORD #'+safeText(x.id)+' · USER '+safeText(x.userId)+'</small></article>').join("")}
async function loadApiData(){const btn=$("loadApiData");btn.disabled=true;btn.textContent="Connecting…";status.textContent="Calling DummyJSON…";try{const response=await fetch(API+"/posts?limit=6");if(!response.ok)throw new Error("API returned HTTP "+response.status);const data=await response.json();renderRecords(data.posts||[]);result.textContent=JSON.stringify({status:response.status,endpoint:API+"/posts?limit=6",total:data.total,returned:(data.posts||[]).length,sample:data.posts?.[0]},null,2);status.textContent="Connected · GET succeeded";dot.classList.add("connected");logEvent("GET /posts","SUCCESS","Fetched "+(data.posts||[]).length+" sample records")}catch(error){status.textContent="Connection failed";result.textContent="Request failed: "+error.message;logEvent("GET /posts","ERROR",error.message)}finally{btn.disabled=false;btn.textContent="Refresh sample records ↻"}}
$("loadApiData")?.addEventListener("click",loadApiData);
$("apiCreateForm")?.addEventListener("submit",async event=>{event.preventDefault();const form=event.currentTarget;const payload={title:form.elements.namedItem("title").value.trim(),body:form.elements.namedItem("body").value.trim(),userId:Number(form.elements.namedItem("userId").value)};if(!payload.title||!payload.body||!Number.isInteger(payload.userId)||payload.userId<1){result.textContent="Please enter a title, details and a valid positive user ID.";return}
const policy="DEMO_POST_CREATE_ALLOW";result.textContent="Policy check: "+policy+"\nSending POST request…";const submit=form.querySelector('button[type="submit"]');submit.disabled=true;try{const response=await fetch(API+"/posts/add",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)});const data=await response.json();if(!response.ok)throw new Error(data.message||"HTTP "+response.status);result.textContent=JSON.stringify({httpStatus:response.status,policy,endpoint:API+"/posts/add",request:payload,response:data},null,2);logEvent("POST /posts/add","SUCCESS","Demo event created with response ID "+data.id);const local=JSON.parse(localStorage.getItem("agentShieldLocalEvents")||"[]");local.unshift({...data,localOnly:true,createdAt:new Date().toISOString()});localStorage.setItem("agentShieldLocalEvents",JSON.stringify(local.slice(0,20)));form.reset();form.elements.namedItem("userId").value="1";status.textContent="Connected · POST succeeded"}catch(error){result.textContent="POST failed: "+error.message;logEvent("POST /posts/add","ERROR",error.message)}finally{submit.disabled=false}});
$("clearAudit")?.addEventListener("click",()=>{audit=[];localStorage.removeItem("agentShieldAudit");renderAudit()});renderAudit();


// Supabase account + client-side encrypted event vault.
// The publishable/anon key is public by design; database access is restricted by RLS.
(function initEncryptedVault(){
  const cfg=window.AGENTSHIELD_SUPABASE||{};
  const statusEl=document.getElementById("vaultStatus");
  const recordsEl=document.getElementById("vaultRecords");
  const $v=id=>document.getElementById(id);
  const configured=typeof cfg.url==="string"&&/^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(cfg.url)&&typeof cfg.anonKey==="string"&&cfg.anonKey.length>20&&!/YOUR_|REPLACE_ME/i.test(cfg.anonKey);
  let client=null,sessionUser=null;
  const enc=new TextEncoder(),dec=new TextDecoder();
  const b64=bytes=>btoa(String.fromCharCode(...new Uint8Array(bytes)));
  const unb64=value=>Uint8Array.from(atob(value),c=>c.charCodeAt(0));
  function vaultStatus(message,isError=false){statusEl.textContent=message;statusEl.classList.toggle("error",isError)}
  function setAuthUI(){
    const signedIn=!!sessionUser;
    $v("vaultSave").disabled=!configured||!signedIn;
    $v("vaultLoad").disabled=!configured||!signedIn;
    $v("vaultSignOut").hidden=!signedIn;
    vaultStatus(!configured?"Add your Supabase project URL and publishable/anon key in supabase-config.js.":signedIn?"Signed in as "+sessionUser.email+". Encrypted vault ready.":"Supabase connected. Sign in or create an account.");
  }
  async function deriveAesKey(passphrase,salt){
    const material=await crypto.subtle.importKey("raw",enc.encode(passphrase),"PBKDF2",false,["deriveKey"]);
    return crypto.subtle.deriveKey({name:"PBKDF2",salt,iterations:310000,hash:"SHA-256"},material,{name:"AES-GCM",length:256},false,["encrypt","decrypt"]);
  }
  async function encryptPayload(payload,passphrase){
    const salt=crypto.getRandomValues(new Uint8Array(16));
    const iv=crypto.getRandomValues(new Uint8Array(12));
    const key=await deriveAesKey(passphrase,salt);
    const ciphertext=await crypto.subtle.encrypt({name:"AES-GCM",iv},key,enc.encode(JSON.stringify(payload)));
    return {ciphertext:b64(ciphertext),iv:b64(iv),salt:b64(salt),encryption_version:1};
  }
  async function decryptPayload(row,passphrase){
    if(row.encryption_version!==1)throw new Error("Unsupported encryption version");
    const key=await deriveAesKey(passphrase,unb64(row.salt));
    const clear=await crypto.subtle.decrypt({name:"AES-GCM",iv:unb64(row.iv)},key,unb64(row.ciphertext));
    return JSON.parse(dec.decode(clear));
  }
  function safeVaultText(value){return String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
  async function signIn(){
    const email=$v("vaultEmail").value.trim(),password=$v("vaultAccountPassword").value;
    if(!email||!password){vaultStatus("Enter your email and account password.",true);return}
    const {data,error}=await client.auth.signInWithPassword({email,password});
    if(error)throw error;sessionUser=data.user;setAuthUI();
  }
  async function signUp(){
    const email=$v("vaultEmail").value.trim(),password=$v("vaultAccountPassword").value;
    if(!email||password.length<12){vaultStatus("Enter an email and an account password of at least 12 characters.",true);return}
    const {data,error}=await client.auth.signUp({email,password});
    if(error)throw error;
    if(data.session){sessionUser=data.user;setAuthUI()}else vaultStatus("Account request created. Check your email for the confirmation link, then sign in.");
  }
  async function loadRecords(){
    if(!sessionUser)throw new Error("Sign in first.");
    const passphrase=$v("vaultPassphrase").value;
    if(passphrase.length<12)throw new Error("Enter the encryption passphrase (at least 12 characters).");
    vaultStatus("Loading encrypted rows…");
    const {data,error}=await client.from("agentshield_vault").select("id,created_at,ciphertext,iv,salt,encryption_version").order("created_at",{ascending:false}).limit(25);
    if(error)throw error;
    if(!data.length){recordsEl.innerHTML='<p class="muted">No encrypted records yet. Save your first event above.</p>';vaultStatus("Connected · no records yet.");return}
    const cards=[];
    for(const row of data){
      try{
        const item=await decryptPayload(row,passphrase);
        cards.push('<article class="vault-record"><div><strong>'+safeVaultText(item.title)+'</strong><p>'+safeVaultText(item.body)+'</p><small>'+safeVaultText(new Date(row.created_at).toLocaleString())+' · AES-256-GCM</small></div><button class="text-button vault-delete" data-id="'+safeVaultText(row.id)+'" type="button">Delete</button></article>');
      }catch{
        cards.push('<article class="vault-record"><div><strong>Unable to decrypt this record</strong><p>Check your passphrase. No plaintext is shown.</p><small>'+safeVaultText(new Date(row.created_at).toLocaleString())+' · encrypted</small></div></article>');
      }
    }
    recordsEl.innerHTML=cards.join("");
    recordsEl.querySelectorAll(".vault-delete").forEach(button=>button.addEventListener("click",()=>deleteRecord(button.dataset.id)));
    vaultStatus("Loaded "+data.length+" encrypted database record(s).");
  }
  async function saveRecord(event){
    event.preventDefault();
    if(!sessionUser)throw new Error("Sign in first.");
    const passphrase=$v("vaultPassphrase").value;
    const title=$v("vaultTitle").value.trim(),body=$v("vaultBody").value.trim();
    if(passphrase.length<12)throw new Error("Use an encryption passphrase with at least 12 characters.");
    if(!title||!body)throw new Error("Enter both a title and event details.");
    vaultStatus("Encrypting in this browser…");
    const encrypted=await encryptPayload({title,body},passphrase);
    const {error}=await client.from("agentshield_vault").insert({user_id:sessionUser.id,...encrypted});
    if(error)throw error;
    $v("vaultTitle").value="";$v("vaultBody").value="";
    vaultStatus("Encrypted record saved. Refreshing vault…");
    await loadRecords();
  }
  async function deleteRecord(id){
    if(!sessionUser) return;
    const {error}=await client.from("agentshield_vault").delete().eq("id",id);
    if(error)throw error;
    await loadRecords();
  }
  function reportError(error){vaultStatus(error?.message||"Something went wrong.",true)}
  if(!configured||!window.supabase?.createClient){setAuthUI();return}
  client=window.supabase.createClient(cfg.url,cfg.anonKey);
  client.auth.getSession().then(({data,error})=>{if(error)reportError(error);sessionUser=data.session?.user||null;setAuthUI()});
  client.auth.onAuthStateChange((_event,session)=>{sessionUser=session?.user||null;setAuthUI()});
  $v("vaultSignIn").addEventListener("click",()=>signIn().catch(reportError));
  $v("vaultSignUp").addEventListener("click",()=>signUp().catch(reportError));
  $v("vaultSignOut").addEventListener("click",async()=>{const {error}=await client.auth.signOut();if(error)reportError(error);else{sessionUser=null;recordsEl.innerHTML='<p class="muted">Signed out.</p>';setAuthUI()}});
  $v("vaultForm").addEventListener("submit",event=>saveRecord(event).catch(reportError));
  $v("vaultLoad").addEventListener("click",()=>loadRecords().catch(reportError));
})();
