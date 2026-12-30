const json=(res,status,data)=>res.status(status).json(data);
module.exports=async function handler(req,res){
 if(req.method!=="POST")return json(res,405,{error:"Method not allowed"});
 try{
  const body=req.body||{};const provider=body.provider==="ollama"?"ollama":"openai";
  const messages=Array.isArray(body.messages)?body.messages.slice(-12):[];
  if(!messages.length||messages.some(m=>!m||!["user","assistant"].includes(m.role)||typeof m.content!=="string"||m.content.length>4000))return json(res,400,{error:"Invalid chat messages"});
  const role=String(body.role||"General assistant").slice(0,80);
  const system="You are an AgentShield product assistant. Role: "+role+". Be accurate and concise. Explain that AgentShield agent library and builder are an MVP prototype; do not claim tools, deployments, or security controls exist unless confirmed. Never request secrets or API keys.";
  let url,key,model;
  if(provider==="openai"){key=process.env.OPENAI_API_KEY;model=process.env.OPENAI_MODEL||"gpt-4o-mini";url="https://api.openai.com/v1/chat/completions";if(!key)return json(res,503,{error:"OpenAI is not configured. Add OPENAI_API_KEY in the hosting provider's server environment."});}
  else{url=(process.env.OLLAMA_BASE_URL||"http://127.0.0.1:11434").replace(/\/$/,"")+"/api/chat";model=process.env.OLLAMA_MODEL||"llama3.2";if(!process.env.OLLAMA_BASE_URL)return json(res,503,{error:"Ollama endpoint is not configured. A hosted backend cannot reach Ollama running only on your laptop; configure a securely reachable endpoint."});}
  const headers={"Content-Type":"application/json"};if(key)headers.Authorization="Bearer "+key;
  const payload=provider==="openai"?{model,messages:[{role:"system",content:system},...messages],temperature:.4,max_tokens:700}:{model,messages:[{role:"system",content:system},...messages],stream:false,options:{temperature:.4}};
  const upstream=await fetch(url,{method:"POST",headers,body:JSON.stringify(payload),signal:AbortSignal.timeout(45000)});
  const data=await upstream.json();if(!upstream.ok)return json(res,502,{error:"AI provider returned an error. Check model availability and server configuration."});
  const reply=provider==="openai"?data.choices?.[0]?.message?.content:data.message?.content;
  if(typeof reply!=="string")return json(res,502,{error:"The AI provider returned an empty response."});
  return json(res,200,{reply,model});
 }catch(e){return json(res,500,{error:"AI service request failed. Check server logs and provider connectivity."});}
};