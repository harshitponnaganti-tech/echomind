/* Node 18+. Run behind HTTPS in production. No third-party packages. */
'use strict';
const http=require('node:http'), fs=require('node:fs/promises'), path=require('node:path');
const crypto=require('node:crypto'), os=require('node:os');
const ROOT=path.resolve(__dirname,'..'), PORT=Number(process.env.PORT||4173);
const ORIGIN=process.env.PUBLIC_ORIGIN||'http://localhost:'+PORT;
const secure=ORIGIN.startsWith('https://');
if(!secure && !/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(ORIGIN)) throw Error('HTTPS required outside localhost');
const loginPhone=process.env.ECHOMIND_LOGIN_PHONE||'';
const key=Buffer.from(process.env.ECHOMIND_VAULT_KEY||'','base64');
if(!/^\+[1-9]\d{7,14}$/.test(loginPhone) || key.length!==32) throw Error('Set ECHOMIND_LOGIN_PHONE (E.164) and ECHOMIND_VAULT_KEY (32 random bytes, base64).');
const vault=process.env.ECHOMIND_VAULT_PATH||path.join(os.homedir(),'.echomind-private','vault.bin');
const DEFAULT='EchoMind Emergency Alert: The user has activated SOS and may need assistance. Please contact the user and check their safety.';
const sessions=new Map(), alerts=new Map(), pending=new Map(), limits=new Map(), loginChallenges=new Map();
const random=()=>crypto.randomBytes(32).toString('hex');
const equal=(a,b)=>crypto.timingSafeEqual(crypto.createHash('sha256').update(String(a)).digest(),crypto.createHash('sha256').update(String(b)).digest());
let data={contacts:{},message:DEFAULT,channels:['sms','whatsapp','call']};
async function load(){
  try{
    const buf=await fs.readFile(vault), dec=crypto.createDecipheriv('aes-256-gcm',key,buf.subarray(0,12));
    dec.setAuthTag(buf.subarray(12,28));data=JSON.parse(Buffer.concat([dec.update(buf.subarray(28)),dec.final()]).toString());
  }catch(e){if(e.code!=='ENOENT')throw Error('Cannot decrypt vault; check key and file.');}
}
let writing=Promise.resolve();
function save(){
  const snapshot=JSON.stringify(data);
  writing=writing.catch(()=>{}).then(async()=>{
    await fs.mkdir(path.dirname(vault),{recursive:true,mode:0o700});
    const iv=crypto.randomBytes(12), cipher=crypto.createCipheriv('aes-256-gcm',key,iv);
    const encrypted=Buffer.concat([cipher.update(snapshot,'utf8'),cipher.final()]);
    const tmp=vault+'.tmp';await fs.writeFile(tmp,Buffer.concat([iv,cipher.getAuthTag(),encrypted]),{mode:0o600});
    await fs.rename(tmp,vault);
  });return writing;
}
function limited(k,max,ms){
  const now=Date.now(), a=(limits.get(k)||[]).filter(t=>now-t<ms);
  if(a.length>=max)return true;a.push(now);limits.set(k,a);return false;
}
const validPhone=p=>typeof p==='string'&&/^\+[1-9]\d{7,14}$/.test(p);
const mask=p=>'••••'+p.slice(-4);
const twilioReady=()=>!!(process.env.TWILIO_ACCOUNT_SID&&process.env.TWILIO_AUTH_TOKEN&&process.env.TWILIO_FROM);
async function twilio(url,params,host='api'){
  const sid=process.env.TWILIO_ACCOUNT_SID, auth=process.env.TWILIO_AUTH_TOKEN;
  if(!sid||!auth)throw Error('Provider not configured');
  const r=await fetch('https://'+host+'.twilio.com/'+url,{method:params?'POST':'GET',
    headers:{Authorization:'Basic '+Buffer.from(sid+':'+auth).toString('base64'),...(params?{'Content-Type':'application/x-www-form-urlencoded'}:{})},
    body:params?new URLSearchParams(params):undefined,signal:AbortSignal.timeout(12000)});
  if(!r.ok)throw Error('Provider rejected request');return r.json();
}
async function verify(phone,code){
  const service=process.env.TWILIO_VERIFY_SERVICE_SID;
  if(!service)throw Error('Verification service not configured');
  const base='v2/Services/'+encodeURIComponent(service);
  return code?twilio(base+'/VerificationCheck',{To:phone,Code:code},'verify')
    :twilio(base+'/Verifications',{To:phone,Channel:'sms'},'verify');
}
const escapeXML=s=>String(s).replace(/[<>&"']/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&apos;'}[c]));
const adapters={
  async sms(phone,message){
    if(!twilioReady())throw Error('SMS unavailable');
    return twilio('2010-04-01/Accounts/'+process.env.TWILIO_ACCOUNT_SID+'/Messages.json',
      {To:phone,From:process.env.TWILIO_FROM,Body:message});
  },
  async whatsapp(phone,message){
    const from=process.env.TWILIO_WHATSAPP_FROM, template=process.env.TWILIO_WHATSAPP_CONTENT_SID;
    if(!from||!template)throw Error('WhatsApp template not configured');
    return twilio('2010-04-01/Accounts/'+process.env.TWILIO_ACCOUNT_SID+'/Messages.json',
      {To:'whatsapp:'+phone,From:'whatsapp:'+from,ContentSid:template,ContentVariables:JSON.stringify({'1':message})});
  },
  async call(phone,message){
    if(!twilioReady())throw Error('Call unavailable');
    const twiml='<Response><Say>'+escapeXML(message)+'</Say></Response>';
    return twilio('2010-04-01/Accounts/'+process.env.TWILIO_ACCOUNT_SID+'/Calls.json',
      {To:phone,From:process.env.TWILIO_FROM,Twiml:twiml});
  }
};
function providerStatus(channel,s){
  if(['failed','undelivered','canceled','busy','no-answer'].includes(s))return 'Failed';
  if(channel==='call')return ['initiated','ringing','in-progress','completed'].includes(s)?'Call initiated':'Provider accepted';
  return s==='delivered'||s==='read'?'Delivered':'Provider accepted';
}
async function notify(){
  const id=random(), contacts=Object.entries(data.contacts).filter(([,c])=>c.verified&&validPhone(c.phone));
  if(!contacts.length)throw Error('No verified guardian contacts configured');
  const record={id,owner:null,created:Date.now(),statuses:[]};alerts.set(id,record);
  const channels=[...new Set([...(data.channels||[]),'sms','whatsapp','call'])].filter(c=>['sms','whatsapp','call'].includes(c)); // All channels are attempted independently.
  const message=String(data.message||DEFAULT).slice(0,500)+' Alert time: '+new Date().toISOString();
  await Promise.allSettled(contacts.flatMap(([slot,c])=>channels.map(async channel=>{
    const item={channel,contact:slot,status:'Pending',sid:null};record.statuses.push(item);
    try{const r=await adapters[channel](c.phone,message);item.sid=r.sid;item.status=providerStatus(channel,r.status);}
    catch{item.status='Failed or unavailable';}
  })));
  return record;
}
async function refresh(record){
  await Promise.allSettled(record.statuses.filter(x=>x.sid&&!x.status.startsWith('Failed')).map(async x=>{
    try{
      const kind=x.channel==='call'?'Calls':'Messages';
      const r=await twilio('2010-04-01/Accounts/'+process.env.TWILIO_ACCOUNT_SID+'/'+kind+'/'+encodeURIComponent(x.sid)+'.json');
      x.status=providerStatus(x.channel,r.status);
    }catch{/* Retain last confirmed status. */}
  }));
}
function publicRecord(r){return {id:r.id,statuses:r.statuses.map(({channel,contact,status})=>({channel,contact,status})),pending:r.statuses.some(x=>x.sid&&x.status==='Provider accepted')};}
function json(res,status,obj){res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(JSON.stringify(obj));}
function summary(){return {message:data.message,channels:data.channels,contacts:Object.entries(data.contacts).map(([slot,c])=>({slot,masked:mask(c.phone)}))};}
async function body(req){
  let s='';for await(const chunk of req){s+=chunk;if(s.length>8192)throw Error('Request too large');}
  return JSON.parse(s||'{}');
}
function session(req){const id=(req.headers.cookie||'').split('; ').find(x=>x.startsWith('echomind_session='))?.split('=')[1];const s=sessions.get(id);return s&&s> Date.now()?id:null;}
async function api(req,res,url){
  if(req.method!=='POST'||req.headers.origin!==ORIGIN||!req.headers['content-type']?.startsWith('application/json'))return json(res,403,{error:'Same-origin JSON required'});
  const b=await body(req), route=url.pathname.slice(5);
  if(route==='login/start'){
    const ip=req.socket.remoteAddress;
    if(limited('otp-start:'+ip,5,600000)||limited('otp-global',10,3600000))
      return json(res,429,{error:'Too many code requests. Try again later.'});
    if(!validPhone(b.phone))return json(res,400,{error:'Use an international number beginning with + and country code.'});
    for(const [k,v] of loginChallenges)if(v.expires<Date.now())loginChallenges.delete(k);
    if(loginChallenges.size>=1000)return json(res,429,{error:'Try again later.'});
    const authorized=equal(b.phone,loginPhone);
    if(authorized)await verify(loginPhone);
    const challenge=random();
    loginChallenges.set(challenge,{authorized,ip,expires:Date.now()+300000,attempts:0});
    return json(res,200,{challenge});
  }
  if(route==='login/check'){
    const ip=req.socket.remoteAddress, c=loginChallenges.get(b.challenge);
    if(limited('otp-check:'+ip,20,600000))return json(res,429,{error:'Try again later.'});
    if(!c||c.ip!==ip||c.expires<Date.now()||c.attempts>=5||!/^\d{4,10}$/.test(b.code||''))
      return json(res,401,{error:'Invalid or expired code. Request a new code.'});
    c.attempts++;
    if(!c.authorized)return json(res,401,{error:'Invalid or expired code.'});
    const result=await verify(loginPhone,b.code);
    if(result.status!=='approved')return json(res,401,{error:'Invalid or expired code.'});
    loginChallenges.delete(b.challenge);
    const id=random();sessions.set(id,Date.now()+3600000);
    res.setHeader('Set-Cookie','echomind_session='+id+'; HttpOnly; SameSite=Strict; Path=/; Max-Age=3600'+(secure?'; Secure':''));
    return json(res,200,summary());
  }
  const id=session(req);if(!id)return json(res,401,{error:'Connect to the secure server in Settings first'});
  if(route==='verify/start'||route==='verify/check'){
    if(!['primary','secondary'].includes(b.slot)||!validPhone(b.phone)||b.consent!==true||typeof b.name!=='string'||!b.name.trim()||b.name.length>80)
      return json(res,400,{error:'Enter a valid name, international phone number and guardian consent'});
    const k=id+':'+b.slot;
    if(limited(route+':'+k,route==='verify/start'?3:8,600000))return json(res,429,{error:'Try again later'});
    if(route==='verify/start'){
      await verify(b.phone);pending.set(k,{phone:b.phone,name:b.name.trim(),expires:Date.now()+600000});
      return json(res,200,{requested:true});
    }
    const p=pending.get(k);
    if(!p||p.expires<Date.now()||p.phone!==b.phone||p.name!==b.name.trim()||!/^\d{4,10}$/.test(b.code||''))return json(res,400,{error:'Request a new verification code'});
    const result=await verify(p.phone,b.code);
    if(result.status!=='approved')return json(res,400,{error:'Code was not approved'});
    data.contacts[b.slot]={name:p.name,phone:p.phone,verified:true,consentAt:new Date().toISOString()};
    await save();pending.delete(k);return json(res,200,{verified:true});
  }
  if(route==='preferences'){
    if(typeof b.message!=='string'||!b.message.trim()||b.message.length>500)return json(res,400,{error:'Enter a message up to 500 characters'});
    const channels=Array.isArray(b.channels)?b.channels.filter(x=>['sms','whatsapp','call'].includes(x)):[];
    data.message=b.message.trim();data.channels=[...new Set(channels)];await save();return json(res,200,{saved:true});
  }
  if(route==='sos'){
    if(limited('sos:'+id,3,600000))return json(res,429,{error:'Too many alerts; contact your guardian directly'});
    const r=await notify();r.owner=id;return json(res,200,publicRecord(r));
  }
  if(route==='status'){
    const r=alerts.get(b.id);if(!r||r.owner!==id)return json(res,404,{error:'Alert not found'});
    await refresh(r);return json(res,200,publicRecord(r));
  }
  return json(res,404,{error:'Unknown endpoint'});
}
async function serve(req,res){
  try{
    const url=new URL(req.url,ORIGIN);
    if(url.pathname.startsWith('/api/'))return await api(req,res,url);
    if(req.method!=='GET'&&req.method!=='HEAD')return json(res,405,{error:'Method not allowed'});
    const p=url.pathname==='/'?'/index.html':url.pathname;
    if(!/^\/(index\.html|styles\.css|app\.js|data\.js|icons\.js|v3\.js|correction\.js|v3\.css|assets\/cards\/[a-z-]+\.png)$/.test(p))return json(res,404,{error:'Not found'});
    const file=path.join(ROOT,p.slice(1)), bytes=await fs.readFile(file);
    const ext=path.extname(file), types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.png':'image/png'};
    res.writeHead(200,{'Content-Type':types[ext],'X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Cache-Control':ext==='.png'?'public, max-age=86400':'no-store'});
    res.end(req.method==='HEAD'?undefined:bytes);
  }catch{if(!res.headersSent)json(res,400,{error:'Request failed. Check server configuration and provider availability.'});else res.end();}
}
load().then(()=>http.createServer(serve).listen(PORT,'127.0.0.1',()=>console.log('EchoMind server listening on '+ORIGIN))).catch(()=>{console.error('Cannot open encrypted vault.');process.exitCode=1;});
