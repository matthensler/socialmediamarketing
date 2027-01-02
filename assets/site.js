/* Shared behavior for all agency sites. Pages read fine without it. */
(function(){'use strict';
var S=window.SITE||{};
function get(k){try{return sessionStorage.getItem(k)}catch(e){return null}}
function put(k,v){try{v===null?sessionStorage.removeItem(k):sessionStorage.setItem(k,v)}catch(e){}}
var qs=new URLSearchParams(location.search),utm={};
['utm_source','utm_medium','utm_campaign','utm_term','utm_content'].forEach(function(k){var v=qs.get(k)||get(k);if(v){utm[k]=v;put(k,v)}});
var F={usd:function(n){return (n<0?'-$':'$')+Math.abs(Math.round(n)).toLocaleString('en-US')},usd2:function(n){return '$'+n.toFixed(2)},pct:function(n){return Math.round(n).toLocaleString('en-US')+'%'},pct1:function(n){return n.toFixed(1)+'%'},num:function(n){return (Math.round(n*10)/10).toLocaleString('en-US')}};
function init(root){
 var $=function(s,r){return (r||root).querySelector(s)},$$=function(s,r){return [].slice.call((r||root).querySelectorAll(s))};
 $$('[data-calc]').forEach(function(c){var ins=$$('[data-k]',c),m=$('.msg',c),last={};
  function run(){var v={},bad='';ins.forEach(function(i){var n=parseFloat(i.value),x=isNaN(n)||n<0||(i.max&&n>+i.max);i.setAttribute('aria-invalid',x);if(x&&!bad)bad=i.max?'Use a number from 0 to '+i.max+' for “'+i.closest('.field').querySelector('label').textContent+'”.':'Add a number, zero or more, for “'+i.closest('.field').querySelector('label').textContent+'”.';v[i.dataset.k]=n});
   m.textContent=bad;m.className='msg'+(bad?' bad':'');var o={};if(!bad)Object.keys(CALC.o).forEach(function(k){var n=CALC.o[k][1](v);o[k]=isFinite(n)?F[CALC.o[k][0]](n):'n/a'});
   $$('[data-o]',c).forEach(function(e){e.textContent=bad?'–':o[e.dataset.o];if(e.className==='big')e.style.setProperty('--n',e.textContent.length)});last=bad?null:{inputs:v,result:o}}
  ins.forEach(function(i){i.addEventListener('input',run)});
  $('[data-reset]',c).addEventListener('click',function(){ins.forEach(function(i){i.value=i.dataset.d});run()});
  $('[data-share]',c).addEventListener('click',function(){put('tool',last?JSON.stringify({id:this.dataset.share,text:CALC.share.replace(/\{(\w+)\}/g,function(m,k){return last.result[k]}),data:last}):null)});run()});
 $$('[data-check]').forEach(function(c){var b=$$('input[type=checkbox]',c);
  function run(){var n=b.filter(function(x){return x.checked}).length,miss=b.filter(function(x){return !x.checked})[0];
   $('[data-o=score]',c).textContent=n;$('[data-o=say]',c).textContent=n===0?'Tick what is true to see where you stand.':n===b.length?'All done. You are easy to find.':n>=8?'Good shape. A few loose ends.':n>=4?'A fair start, with easy wins left.':'Plenty of room to get easier to find.';
   $('[data-o=next]',c).textContent=n&&miss?'Do this next: '+miss.nextElementSibling.textContent.toLowerCase().replace(/^you /,'make sure you ')+'.':''}
  b.forEach(function(x){x.addEventListener('change',run)});$('[data-reset]',c).addEventListener('click',function(){b.forEach(function(x){x.checked=false});run()});
  $('[data-share]',c).addEventListener('click',function(){var n=b.filter(function(x){return x.checked}).length;put('tool',JSON.stringify({id:this.dataset.share,text:n+' of '+b.length+' on the checklist',data:{missing:b.filter(function(x){return !x.checked}).map(function(x){return x.nextElementSibling.textContent})}}))});run()});
 var find=$('[data-find]');if(find)find.addEventListener('input',function(){var q=find.value.trim().toLowerCase(),n=0;$$('[data-state]').forEach(function(s){var any=0;$$('[data-city]',s).forEach(function(l){var ok=l.dataset.city.indexOf(q)>-1;l.hidden=!ok;if(ok){any++;n++}});s.hidden=!any});$('[data-found]').textContent=q?(n?n+(n===1?' match':' matches'):'Not listed, but we may still be able to help. Ask us.'):''});
 var q=$('[data-q]');if(q){var topic='';var filt=function(){var t=q.value.trim().toLowerCase(),n=0;$$('[data-topic]').forEach(function(l){var ok=(!topic||l.dataset.topic===topic)&&l.dataset.text.indexOf(t)>-1;l.hidden=!ok;n+=ok});$('[data-count]').textContent=n?(t||topic?n+(n===1?' article':' articles'):''):'No articles match. Try another word.'};
  q.addEventListener('input',filt);$$('.chips button').forEach(function(b){b.addEventListener('click',function(){topic=b.dataset.t;$$('.chips button').forEach(function(x){x.setAttribute('aria-pressed',x===b)});filt()})})}
 var sh=$('[data-shared]'),tool=null;try{tool=JSON.parse(get('tool'))}catch(e){}
 if(sh&&tool){sh.hidden=false;sh.textContent='We will include your result: '+tool.text+'. ';var rm=document.createElement('button');rm.type='button';rm.textContent='Leave it out';rm.className='btn line small';rm.onclick=function(){put('tool',null);tool=null;sh.hidden=true};sh.appendChild(rm)}
 $$('form[data-lead]').forEach(function(f){f.addEventListener('submit',function(ev){ev.preventDefault();var m=$('.msg',f),b=$('button[type=submit]',f),d={};
  if(f.hp.value)return;var bad=null;[].forEach.call(f.elements,function(x){if(!x.name)return;var v=x.type==='checkbox'?(x.checked?'yes':''):x.value.trim(),no=(x.required&&!v)||(x.type==='email'&&v&&!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v));x.setAttribute('aria-invalid',no);if(no&&!bad)bad=x;if(x.name!=='hp'&&v)d[x.name]=v});
  if(bad){m.className='msg bad';m.textContent=bad.type==='checkbox'?'Please tick the box so we can reply to you.':bad.type==='email'?'Please enter a full email address.':'Please fill in the marked field.';bad.focus();return}
  d.agency=S.brand;d.form_id=f.dataset.lead;d.source_domain=location.hostname;d.source_url=location.origin+location.pathname;d.page_title=document.title;if(f.dataset.market&&!d.market)d.market=f.dataset.market;d.utm=utm;d.submitted_at=new Date().toISOString();d.lead_id=(window.crypto&&crypto.randomUUID)?crypto.randomUUID():String(Date.now());
  if(sh&&tool){d.tool_id=tool.id;d.tool_result=tool.text;d.results=tool.data}
  if(window.PREVIEW){m.className='msg';m.textContent='Preview only. Nothing was sent.';return}
  if(!S.leadEndpoint){location.href='mailto:'+S.email+'?'+(S.cc?'cc='+encodeURIComponent(S.cc)+'&':'')+'subject='+encodeURIComponent(S.brand+': '+(d.business||d.name))+'&body='+encodeURIComponent(Object.keys(d).filter(function(k){return typeof d[k]!=='object'}).map(function(k){return k+': '+d[k]}).join('\n'));m.className='msg';m.textContent='Your email app should open. If not, write to '+S.email+'.';return}
  b.disabled=true;m.className='msg';m.textContent='Sending';
  fetch(S.leadEndpoint,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(d)}).then(function(r){return r.json()}).then(function(j){if(!j||!j.ok)throw 0;put('tool',null);location.href='/thank-you/'}).catch(function(){b.disabled=false;m.className='msg bad';m.textContent='That did not send. Please email '+S.email+' and we will pick it up.'})})})}
var ga=S.ga4&&!document.querySelector("[data-app=candidate],[data-app=team]")&&!window.PREVIEW&&location.hostname.indexOf('localhost')<0&&location.hostname!=='127.0.0.1';
window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}
if(ga)window.addEventListener('load',function(){var s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id='+S.ga4;document.head.appendChild(s);gtag('consent','default',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',region:['GB','CH','IS','LI','NO','AT','BE','BG','HR','CY','CZ','DK','EE','FI','FR','DE','GR','HU','IE','IT','LV','LT','LU','MT','NL','PL','PT','RO','SK','SI','ES','SE']});gtag('consent','default',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});gtag('js',new Date());gtag('config',S.ga4);if(location.pathname==='/thank-you/')gtag('event','generate_lead')});
window.initSite=function(r){init(r);if(window.brandInit)brandInit(r)};if(!window.PREVIEW)initSite(document);
})();
