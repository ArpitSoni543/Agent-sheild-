module.exports=async function handler(req,res){
 if(req.method!=="POST")return res.status(405).json({error:"Method not allowed"});
 const {name,email,interest}=req.body||{};
 if(typeof name!=="string"||name.trim().length<1||name.length>80||typeof email!=="string"||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||email.length>160)return res.status(400).json({error:"Enter a valid name and email."});
 const key=process.env.RESEND_API_KEY,to=process.env.DEMO_REQUEST_EMAIL,from=process.env.DEMO_FROM_EMAIL;
 if(!key||!to||!from)return res.status(503).json({error:"Demo email delivery is not configured yet. The owner must set RESEND_API_KEY, DEMO_REQUEST_EMAIL and a verified DEMO_FROM_EMAIL."});
 const response=await fetch("https://api.resend.com/emails",{method:"POST",headers:{Authorization:"Bearer "+key,"Content-Type":"application/json"},body:JSON.stringify({from,to,subject:"AgentShield demo request",text:"Name: "+name+"\nEmail: "+email+"\nInterest: "+String(interest||"General").slice(0,120)})});
 if(!response.ok)return res.status(502).json({error:"Email provider could not send the request. Check the Resend domain and configuration."});
 return res.status(200).json({ok:true,message:"Demo request sent."});
};