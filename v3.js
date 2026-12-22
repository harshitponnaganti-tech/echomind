/* EchoMind v3.0 enhancements. All text correction runs locally. */
(() => {
  'use strict';
  const B=window.EchoMindBridge, $=id=>document.getElementById(id);
  let chosenExpression=null;
  const emotions={get instant(){return chosenExpression;},set instant(v){chosenExpression=v;},get sentence(){return chosenExpression;},set sentence(v){chosenExpression=v;}};
  // A future expressive provider can implement apply(utterance, emotion, context).
  // Rate and pitch are approximations. Actual emotional delivery depends on the voice.
  const provider={apply(utter,emotion){
    const settings={happy:[1.28,1.35],sad:[0.65,0.75],angry:[1.18,0.72],normal:[1,1]};
    const [rate,pitch]=settings[emotion]||settings.normal;
    utter.rate=Math.min(1.5,Math.max(0.5,utter.rate*rate));
    utter.pitch=Math.min(1.5,Math.max(0.5,utter.pitch*pitch));
  }};
  window.EchoMindV3={
    setSpeechProvider(p){ if(p && typeof p.apply==='function') Object.assign(provider,p); },
    applySpeech(utter,context,override){ const choice=override||emotions[context]; if(choice)provider.apply(utter,choice,context); },
    reset(context){emotions[context]=null; const s=$('expression-select'); if(s) s.value='';},
    ensureExpression(context,done){
      if(emotions[context])return true;
      const dialog=make('dialog',undefined,'v3-dialog');
      const label=make('label','Choose speech expression '), select=make('select');
      const placeholder=make('option','Choose an expression');placeholder.value='';placeholder.disabled=true;placeholder.selected=true;select.append(placeholder);
      for(const [v,t] of [['happy','Happy'],['sad','Sad'],['angry','Angry'],['normal','Normal']]){const o=make('option',t);o.value=v;select.append(o);}
      label.append(select);const speak=make('button','Speak'),cancel=make('button','Cancel');speak.type=cancel.type='button';speak.disabled=true;
      select.onchange=()=>{speak.disabled=!select.value;};
      cancel.onclick=()=>dialog.close();speak.onclick=()=>{if(!select.value)return;emotions[context]=select.value;const field=$('expression-select');if(field){field.value=select.value;field.dispatchEvent(new Event('change'));}dialog.close();done();};
      dialog.append(label,speak,cancel);document.body.append(dialog);dialog.addEventListener('close',()=>dialog.remove(),{once:true});dialog.showModal();select.focus();return false;
    }
  };
  function make(tag,txt,cls){const e=document.createElement(tag);if(txt!==undefined)e.textContent=txt;if(cls)e.className=cls;return e;}
  function initQuickSpeak(){
    const panel=$('quick-speak'), input=$('instant-text'), toggle=$('quick-toggle'), content=$('quick-content');
    const starters=$('board-quick-starters'), area=$('compose-expression');
    const label=make('label','Speech expression '), select=make('select'); select.id='expression-select';
    const placeholder=make('option','Choose an expression');placeholder.value='';placeholder.disabled=true;select.append(placeholder);
    for(const [value,title] of [['normal','😐 Normal'],['happy','😊 Happy'],['sad','😢 Sad'],['angry','😠 Angry']]){
      const option=make('option',title);option.value=value;select.append(option);
    }
    select.value='';select.onchange=()=>{chosenExpression=select.value||null;};
    label.append(select);
    const preview=make('button','Preview');preview.type='button';
    preview.onclick=()=>{if(chosenExpression)B.previewExpression(input.value.trim()||B.sentence()||'Please help me.',chosenExpression);};
    area.append(label,preview,make('small','Pace and pitch depend on the device voice.'));
    function update(){
      const hasText=!!input.value.trim();
      panel.classList.toggle('has-text',hasText);
      area.hidden=!(hasText||!!B.sentence());
      preview.disabled=!chosenExpression;
    }
    select.addEventListener('change',update);
    input.addEventListener('input',update);
    document.addEventListener('echomind:sentence',update);
    toggle.onclick=()=>{
      const expanded=toggle.getAttribute('aria-expanded')==='true';
      toggle.setAttribute('aria-expanded',String(!expanded));content.hidden=expanded;
      const t=copy[B.language()]||copy.en;toggle.textContent=expanded?t[7]:t[6];
      if(expanded)panel.scrollIntoView({block:'start',behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
    };
    const copy={
      en:['Quick Speak','Quick starters','Speech expression','Choose an expression','Preview','Pace and pitch depend on the device voice.','Collapse ↑','Expand ↓','Normal','Happy','Sad','Angry'],
      es:['Habla rápida','Frases rápidas','Expresión de voz','Elige una expresión','Vista previa','El ritmo y tono dependen de la voz del dispositivo.','Contraer ↑','Expandir ↓','Normal','Feliz','Triste','Enojado'],
      fr:['Parole rapide','Phrases rapides','Expression vocale','Choisir une expression','Écouter','Le rythme et la hauteur dépendent de la voix.','Réduire ↑','Développer ↓','Normal','Joyeux','Triste','En colère'],
      hi:['त्वरित बोलें','त्वरित वाक्य','आवाज़ का भाव','भाव चुनें','सुनें','गति और स्वर डिवाइस की आवाज़ पर निर्भर हैं।','समेटें ↑','खोलें ↓','सामान्य','खुश','दुखी','क्रोधित'],
      te:['త్వరగా మాట్లాడండి','త్వరిత వాక్యాలు','స్వరం భావం','భావాన్ని ఎంచుకోండి','వినండి','వేగం, స్వరం పరికరంలోని వాయిస్‌పై ఆధారపడతాయి.','మడవండి ↑','తెరవండి ↓','సాధారణం','సంతోషం','బాధ','కోపం']
    };
    function localize(){
      const t=copy[B.language()]||copy.en;
      $('quick-title').textContent=t[0];$('starter-title').textContent=t[1];
      label.firstChild.textContent=t[2]+' ';placeholder.textContent=t[3];
      preview.textContent=t[4];area.querySelector('small').textContent=t[5];
      toggle.textContent=toggle.getAttribute('aria-expanded')==='true'?t[6]:t[7];
      [...select.options].slice(1).forEach((o,i)=>o.textContent=['😐 ','😊 ','😢 ','😠 '][i]+t[8+i]);
    }
    function renderStarters(){
      localize();starters.replaceChildren();
      B.quickStarters().forEach(text=>{
        const button=make('button',text,'starter-chip');button.type='button';
        button.onclick=()=>{input.value=text;input.dispatchEvent(new Event('input',{bubbles:true}));input.focus({preventScroll:true});};
        starters.append(button);
      });
    }
    document.addEventListener('echomind:language',renderStarters);
    renderStarters();update();
  }
  initQuickSpeak();
  const rejected=new Map();
  function correction(field,read,accept){
    const box=make('div',undefined,'v3-correction');box.setAttribute('aria-live','polite');
    field.after(box);
    function render(){
      box.replaceChildren();
      const text=read(); const suggestions=window.EchoCorrection.suggest(text,B.language(),B.words());
      const s=suggestions.find(x=>!rejected.has(text+'|'+x.start));
      if(!s)return;
      box.append(make('span','Correction: “'+s.original+'” → “'+s.replacement+'”'));
      const yes=make('button','Accept'), no=make('button','Keep original');
      yes.type=no.type='button';
      yes.onclick=()=>{accept(s);rejected.clear();render();};
      no.onclick=()=>{rejected.set(text+'|'+s.start,true);render();};
      box.append(yes,no);
    }
    return render;
  }
  function inputCorrection(id){
    const field=$(id);const render=correction(field,()=>field.value,s=>{
      field.setRangeText(s.replacement,s.start,s.end,'end');field.dispatchEvent(new Event('input',{bubbles:true}));field.focus();
    });field.addEventListener('input',render);document.addEventListener('echomind:language',render);
  }
  inputCorrection('instant-text');inputCorrection('custom-text-input');
  const sentenceAnchor=make('div',undefined,'v3-sentence-correction');$('sentence-builder-card').after(sentenceAnchor);
  const sentenceRender=correction(sentenceAnchor,()=>B.sentence(),s=>B.correctSentence(s.start,s.end,s.replacement));
  document.addEventListener('echomind:sentence',sentenceRender);
  document.addEventListener('echomind:language',sentenceRender);
  // Browser metadata does not reliably identify age or gender. Categories are user assignments.
  const voiceArea=make('section',undefined,'v3-voices');voiceArea.append(make('h3','Voice personalities'),make('small','Assign available device voices to categories. Preview before choosing.'));
  $('voice-select').closest('.setting-group').after(voiceArea);
  let assignments={};
  try {const x=JSON.parse(localStorage.getItem('echomind_voice_categories_v3')||'{}');if(x&&typeof x==='object'&&!Array.isArray(x))assignments=x;}catch{}
  const cats=['Man','Woman','Boy','Girl'];
  function voices(){
    const all=window.speechSynthesis?window.speechSynthesis.getVoices():[];
    voiceArea.querySelectorAll('details').forEach(e=>e.remove());
    const groups=[...cats,'Other available voices'];
    for(const group of groups){
      const d=make('details'), list=all.filter(v=>(assignments[v.voiceURI]||'Other available voices')===group);
      d.append(make('summary',group+' ('+list.length+')'));
      if(!list.length)d.append(make('small','No matching voice assigned on this device.'));
      for(const v of list){
        const row=make('div',undefined,'v3-voice-row');row.append(make('span',v.name+' · '+v.lang));
        const preview=make('button','Preview'), choose=make('button',B.voice()===v.voiceURI?'Selected':'Use voice');
        preview.type=choose.type='button';
        preview.onclick=()=>{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance('Hello, this is my voice.');u.voice=v;u.lang=v.lang;speechSynthesis.speak(u);};
        choose.onclick=()=>{B.selectVoice(v.voiceURI);voices();};
        const assign=make('select');assign.setAttribute('aria-label','Category for '+v.name);
        for(const cat of ['Other available voices',...cats]){const o=make('option',cat);o.value=cat;assign.append(o);}
        assign.value=group;assign.onchange=()=>{assignments[v.voiceURI]=assign.value;try{localStorage.setItem('echomind_voice_categories_v3',JSON.stringify(assignments));}catch{} voices();};
        row.append(preview,choose,assign);d.append(row);
      }
      voiceArea.append(d);
    }
  }
  if(window.speechSynthesis) speechSynthesis.addEventListener('voiceschanged',voices);
  voices();
  // SOS is independent of correction and speech.
  const sos=make('button','SOS','v3-sos');sos.type='button';sos.setAttribute('aria-label','SOS — request emergency help');
  document.querySelector('.topbar-actions').append(sos);
  const dialog=make('dialog',undefined,'v3-dialog');dialog.setAttribute('aria-labelledby','sos-title');
  dialog.innerHTML='<h2 id="sos-title">Request emergency help</h2><p>Choose a phone app below, or confirm a server alert if configured.</p><div id="sos-status" role="status" aria-live="polite"></div><div class="v3-actions"><button id="sos-cancel" type="button">Cancel</button><button id="sos-confirm" type="button">Send via server</button></div><p>If you are in immediate danger, contact local emergency services directly.</p>';
  document.body.append(dialog);
  const settings=make('section',undefined,'v3-guardian setting-group');
  settings.innerHTML='<h3>Guardian / Emergency Contacts</h3><p>Connect to the secure server to manage verified contacts.</p><label>Authorized mobile number <input id="login-phone" type="tel" autocomplete="tel" placeholder="+12345678901"></label><button id="login-send" type="button">Send sign-in code</button><div id="login-check-area" hidden><label>Sign-in code <input id="login-code" inputmode="numeric" autocomplete="one-time-code"></label><button id="guardian-login" type="button">Verify and connect</button></div><div id="guardian-config" hidden><label>Guardian name <input id="guardian-name" maxlength="80"></label><label>Phone with country code <input id="guardian-phone" type="tel" placeholder="+12345678901"></label><label><input id="guardian-consent" type="checkbox"> Guardian has agreed to receive SOS alerts</label><button id="guardian-verify" type="button">Send verification code</button><label>Code <input id="guardian-code" inputmode="numeric" autocomplete="one-time-code"></label><button id="guardian-check" type="button">Verify and save contact</button><label>Contact slot <select id="guardian-slot"><option value="primary">Primary</option><option value="secondary">Secondary</option></select></label><label>Emergency message <textarea id="guardian-message" maxlength="500"></textarea></label><fieldset><legend>Preferred channels</legend><label><input type="checkbox" value="sms" checked> SMS</label><label><input type="checkbox" value="whatsapp" checked> WhatsApp</label><label><input type="checkbox" value="call" checked> Phone call</label></fieldset><button id="guardian-save" type="button">Save preferences</button></div><p id="guardian-status" role="status" aria-live="polite"></p>';
  $('settings-popover').append(settings);
  const defaultMessage='EchoMind Emergency Alert: The user has activated SOS and may need assistance. Please contact the user and check their safety.';
  $('guardian-message').value=defaultMessage;

  // Offline options use the device's own apps. Nothing is sent automatically.
  const offline=make('section',undefined,'v3-guardian setting-group');
  offline.innerHTML='<h3>Offline SOS contact</h3><p>Saved on this browser. Anyone using this browser may see it.</p><label>Trusted contact number <input id="offline-phone" type="tel" placeholder="+12345678901" autocomplete="off"></label><label>Message <textarea id="offline-message" maxlength="500"></textarea></label><label><input id="offline-consent" type="checkbox"> This contact agrees to receive SOS messages</label><button id="offline-save" type="button">Save offline contact</button><button id="offline-clear" type="button">Remove saved contact</button><p id="offline-feedback" role="status"></p>';
  $('settings-popover').append(offline);
  const offlineKey='echomind_offline_sos_v1';
  let offlineContact=null;
  try {
    const saved=JSON.parse(localStorage.getItem(offlineKey)||'null');
    if(saved&&/^\+[1-9]\d{7,14}$/.test(saved.phone)&&typeof saved.message==='string'&&saved.message.length<=500&&saved.consent===true)offlineContact=saved;
  }catch{}
  $('offline-message').value=offlineContact?offlineContact.message:defaultMessage;
  $('offline-phone').value=offlineContact?offlineContact.phone:'';
  $('offline-consent').checked=!!offlineContact;
  $('offline-save').onclick=()=>{
    const phone=$('offline-phone').value.trim(), message=$('offline-message').value.trim();
    if(!/^\+[1-9]\d{7,14}$/.test(phone)||!message||!$('offline-consent').checked){
      $('offline-feedback').textContent='Enter a country-code number, message and contact consent.';return;
    }
    const contact={phone,message,consent:true};
    try{localStorage.setItem(offlineKey,JSON.stringify(contact));offlineContact=contact;
      $('offline-feedback').textContent='Offline contact saved on this browser.';}
    catch{$('offline-feedback').textContent='Browser storage is unavailable. Contact was not saved.';}
  };
  $('offline-clear').onclick=()=>{try{localStorage.removeItem(offlineKey);offlineContact=null;$('offline-phone').value='';$('offline-consent').checked=false;$('offline-feedback').textContent='Saved contact removed.';}catch{$('offline-feedback').textContent='Could not remove saved contact.';}};
  const manual=make('section',undefined,'v3-offline');
  dialog.insertBefore(manual,dialog.querySelector('.v3-actions'));
  function renderOffline(){
    manual.replaceChildren(make('h3','Use phone apps'));
    if(!offlineContact){manual.append(make('p','Set an offline SOS contact in Settings first.'));return;}
    manual.append(make('p','Choose an app, then confirm sending or calling there. Delivery is not tracked.'));
    const p=offlineContact.phone, msg=encodeURIComponent(offlineContact.message);
    const ios=/iPad|iPhone|iPod/.test(navigator.userAgent);
    const links=[['Open SMS','sms:'+p+(ios?'&body=':'?body=')+msg],
      ['Open WhatsApp','https://wa.me/'+p.slice(1)+'?text='+msg],['Open dialer','tel:'+p]];
    for(const [label,href] of links){
      const link=make('a',label,'v3-offline-link');link.href=href;
      if(href.startsWith('https:')){link.target='_blank';link.rel='noopener noreferrer';}
      manual.append(link);
    }
  }

  async function api(path,body){
    const unavailable='Server sign-in and automatic alerts require the EchoMind server. For offline SOS, use Settings → Offline SOS contact.';
    if(location.protocol==='file:')throw Error(unavailable);
    let r;
    try{r=await fetch('/api/'+path,{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify(body||{})});}
    catch{throw Error(unavailable);}
    if(!r.headers.get('content-type')?.includes('application/json'))throw Error(unavailable);
    const data=await r.json();if(!r.ok)throw Error(data.error||'Request failed');return data;
  }
  function report(e){$('guardian-status').textContent=e.message||'Secure server unavailable.';}
  let loginChallenge='';
  $('login-send').onclick=async()=>{try{
    loginChallenge='';$('login-check-area').hidden=true;
    const r=await api('login/start',{phone:$('login-phone').value.trim()});
    loginChallenge=r.challenge;$('login-check-area').hidden=false;$('login-code').focus();
    $('guardian-status').textContent='If this is the authorized number, a sign-in code was sent by SMS.';
  }catch(e){report(e);}};
  $('guardian-login').onclick=async()=>{try{
    const r=await api('login/check',{challenge:loginChallenge,code:$('login-code').value.trim()});
    loginChallenge='';$('login-code').value='';$('login-phone').value='';$('login-check-area').hidden=true;
    $('guardian-config').hidden=false;
    if(r.message)$('guardian-message').value=r.message;
    $('guardian-status').textContent='Connected. Verified contacts: '+(r.contacts||[]).map(x=>x.slot+' '+x.masked).join(', ');
  }catch(e){report(e);}};
  function contact(){return {name:$('guardian-name').value,phone:$('guardian-phone').value,slot:$('guardian-slot').value,consent:$('guardian-consent').checked};}
  $('guardian-verify').onclick=async()=>{try{await api('verify/start',contact());$('guardian-status').textContent='Verification requested. Enter the code provided by the guardian.';}catch(e){report(e);}};
  $('guardian-check').onclick=async()=>{try{await api('verify/check',{...contact(),code:$('guardian-code').value});$('guardian-code').value='';$('guardian-phone').value='';$('guardian-status').textContent='Guardian verified and saved.';}catch(e){report(e);}};
  $('guardian-save').onclick=async()=>{try{await api('preferences',{message:$('guardian-message').value,channels:[...settings.querySelectorAll('fieldset input:checked')].map(e=>e.value)});$('guardian-status').textContent='Preferences saved.';}catch(e){report(e);}};
  sos.onclick=()=>{ renderOffline(); $('sos-status').textContent='';$('sos-confirm').disabled=false;dialog.showModal();$('sos-cancel').focus(); };
  $('sos-cancel').onclick=()=>dialog.close();
  $('sos-confirm').onclick=async()=>{
    $('sos-confirm').disabled=true;$('sos-status').textContent='Requesting each channel…';
    try{const r=await api('sos');showStatus(r);if(r.id)poll(r.id,0);}catch(e){$('sos-status').textContent='Alert not sent. '+e.message+' Contact a trusted person directly.';}
  };
  function showStatus(r){const box=$('sos-status');box.replaceChildren();for(const x of r.statuses||[])box.append(make('p',x.channel+' · '+x.contact+': '+x.status));}
  async function poll(id,n){if(n>=8)return;setTimeout(async()=>{try{const r=await api('status',{id});showStatus(r);if(r.pending)poll(id,n+1);}catch{}},5000);}
})();
