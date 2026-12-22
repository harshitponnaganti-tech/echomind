/* Local, conservative spelling suggestions. No network requests. */
(function(root) {
  'use strict';
  const extras = {
    en: 'I want need help water food please thank you the a am is are to go home feel feeling happy sad angry normal understand can have my me yes no stop more today now give take some and but for with in on it this that what where when why how speak tired pain doctor family eat drink good bad'.split(' '),
    es: 'quiero necesito ayuda agua comida por favor gracias estoy feliz triste casa entiendo puedo tengo me una el la de y para hoy'.split(' '),
    fr: 'je veux besoin aide eau nourriture merci vous plaît suis heureux triste maison comprends peux ai de le la et pour'.split(' '),
    hi: 'मैं मुझे चाहिए मदद पानी खाना कृपया घर खुश दुखी समझ नहीं है और आप'.split(' '),
    te: 'నేను మీరు కావాలి సహాయం నీరు ఆహారం దయచేసి ఇల్లు సంతోషం బాధ అవును కాదు'.split(' ')
  };
  const common = { en: { wnat:'want', watre:'water', hepl:'help', teh:'the', dont:"don't", undestand:'understand', hapy:'happy', nedd:'need', pleaze:'please', tihs:'this' },
    es:{ nesecito:'necesito', agau:'agua' }, fr:{ boison:'boisson', merciii:'merci' }, hi:{} };
  const key = s => s.normalize('NFC').toLocaleLowerCase().replace(/’/g,"'");
  function distance(a,b) {
    const d = Array.from({length:a.length+1},(_,i)=>[i]);
    for(let j=1;j<=b.length;j++) d[0][j]=j;
    for(let i=1;i<=a.length;i++) for(let j=1;j<=b.length;j++) {
      d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));
      if(i>1 && j>1 && a[i-1]===b[j-2] && a[i-2]===b[j-1]) d[i][j]=Math.min(d[i][j],d[i-2][j-2]+1);
    }
    return d[a.length][b.length];
  }
  function suggest(text,lang,words) {
    if(typeof text!=='string' || text.length>2000) return [];
    const dict = new Set([...(extras[lang]||extras.en), ...words].filter(x=>typeof x==='string').flatMap(x=>x.match(/[\p{L}\p{M}]+(?:['’][\p{L}\p{M}]+)*/gu)||[]).map(key));
    const out=[];
    for(const m of text.matchAll(/[\p{L}\p{M}]+(?:['’][\p{L}\p{M}]+)*/gu)) {
      const original=m[0], w=key(original);
      if(dict.has(w) || w.length<3 || /^[A-Z]{2,}$/.test(original)) continue;
      let replacement=(common[lang]||{})[w];
      if(!replacement && w.length>=5 && w.length<=32) {
        const matches=[...dict].filter(v=>Math.abs(v.length-w.length)<=1).map(v=>[v,distance(w,v)]).filter(x=>x[1]===1);
        if(matches.length===1) replacement=matches[0][0];
      }
      if(!replacement) continue;
      if(/^[A-Z]/.test(original)) replacement=replacement[0].toUpperCase()+replacement.slice(1);
      out.push({start:m.index,end:m.index+original.length,original,replacement});
    }
    return out;
  }
  const api={suggest,distance};
  if(typeof module==='object' && module.exports) module.exports=api;
  else root.EchoCorrection=api;
})(typeof globalThis!=='undefined'?globalThis:this);
