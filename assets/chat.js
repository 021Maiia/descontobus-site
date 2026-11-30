(function(){
  if(window.dbxChat)return;
  var search=function chatSearch(flows, q, max) {
  var norm = function (s) { return String(s == null ? '' : s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').replace(/^ +| +$/g, ''); };
  var text = norm(q); if (!text) return [];
  var pad = ' ' + text + ' ', words = text.split(' ').filter(function (w) { return w.length >= 3; }), out = [];
  (flows || []).forEach(function (f, i) {
    var score = 0;
    (f.k || []).forEach(function (k) {
      if (!k) return;
      if (pad.indexOf(' ' + k + ' ') >= 0) { score += 3 * k.split(' ').length; return; }
      k.split(' ').forEach(function (kw) { if (kw.length < 3) return; words.forEach(function (w) { if (w === kw) score += 2; else if (w.length >= 4 && kw.length >= 4 && (kw.indexOf(w) === 0 || w.indexOf(kw) === 0)) score += 1; }); });
    });
    if (score > 0) out.push({ id: f.id, l: f.l, s: f.s, score: score, i: i });
  });
  out.sort(function (a, b) { return b.score - a.score || a.i - b.i; });
  return out.slice(0, max || 3).map(function (x) { return { id: x.id, l: x.l, s: x.s }; });
};
  var offHours=function chatOffHours(h, nowMs) {
  var d = new Date((nowMs == null ? Date.now() : nowMs) - 3 * 3600000), day = d.getUTCDay(), m = d.getUTCHours() * 60 + d.getUTCMinutes();
  var r = day >= 1 && day <= 5 ? h && h.w : day === 6 ? h && h.s : null;
  return !(r && m >= r[0] && m < r[1]);
};
  var cleanQ=function chatCleanQuery(q) {
  var s = String(q == null ? '' : q).replace(/\S+@\S+/g, ' ');
  s = s.replace(/\d[\d\s.,\-\/()]*\d|\d/g, function (m) { return m.replace(/\D/g, '').length >= 5 ? ' ' : m; });
  return s.replace(/\(\s*\)|[()]/g, ' ').replace(/\s+([,.;:!?])/g, '$1').replace(/\s+/g, ' ').replace(/^[ ,.;:]+|[ ,.;:]+$/g, '').toLowerCase().slice(0, 100).replace(/ +$/, '');
};
  var norm=function chatNorm(s) {
  return String(s == null ? '' : s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').replace(/^ +| +$/g, '');
};
  var fab=document.querySelector('.chat-fab'),jsonUrl=fab?fab.getAttribute('data-chat-json'):'',api=document.body.getAttribute('data-cotacao')||'';
  var D=null,box=null,log=null,input=null,mode='',busy=false;
  // contagem sem dado de quem usa (o mesmo canal dos acessos do site): nó aberto, saída final e busca sem resposta
  function ping(o){try{if(navigator.webdriver||/bot|crawl|spider|slurp|headless|lighthouse|pagespeed|preview|facebookexternalhit|python|curl|wget|scrapy|phantom|selenium|puppeteer|playwright/i.test(navigator.userAgent||''))return;if(!api||!navigator.sendBeacon)return;o.p=location.pathname;o.d=window.matchMedia&&matchMedia('(max-width:768px)').matches?'m':'d';navigator.sendBeacon(api+'/api/visita',new Blob([JSON.stringify(o)],{type:'text/plain'}))}catch(e){}}
  function el(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e}
  function paras(t){var w=el('div');String(t||'').split(/\n\s*\n/).forEach(function(p){var x=el('p');p.split('\n').forEach(function(l,i){if(i)x.appendChild(el('br'));x.appendChild(document.createTextNode(l))});w.appendChild(x)});return w}
  function scroll(){try{log.scrollTop=log.scrollHeight}catch(e){}}
  function say(t,cls,focus){var m=el('div','cb-msg'+(cls?' '+cls:''));m.appendChild(paras(t));log.appendChild(m);if(focus){m.setAttribute('tabindex','-1');try{m.focus({preventScroll:true})}catch(e){}}scroll();return m}
  function clearOpts(){Array.prototype.slice.call(log.querySelectorAll('.cb-opts')).forEach(function(o){o.parentNode.removeChild(o)})}
  function exitKey(id,l){return(id+'>'+norm(l).replace(/ /g,'-')).slice(0,90)}
  function opts(list,id){var w=el('div','cb-opts');w.setAttribute('role','group');w.setAttribute('aria-label','Opções');list.forEach(function(b){var o;if(b.n){o=el('button','cb-opt',b.l);o.type='button';o.addEventListener('click',function(){go(b.n,b.l)})}else{o=el('a','cb-opt'+(b.w?' cb-wa':''),b.l);o.href=b.w?'https://wa.me/'+b.w+(b.x?'?text='+encodeURIComponent(b.x):''):b.u;if(b.w||(/^https:/.test(b.u||'')&&String(b.u).indexOf('https://descontobus.com.br')!==0&&String(b.u).indexOf('https://www.descontobus.com.br')!==0)){o.target='_blank';o.rel='noopener'}o.addEventListener('click',function(){ping({t:'chatout',o:exitKey(id,b.l)})})}w.appendChild(o)});log.appendChild(w);scroll()}
  function go(id,choice){var n=D.nodes[id];if(!n)return;clearOpts();if(choice)say(choice,'cb-me');say(n.t,'',true);if(D.notice&&n.b.some(function(b){return b.w})&&offHours(D.h,Date.now()))say(D.notice,'cb-warn');opts(n.b,id);ping({t:'chat',n:id})}
  function ask(q){var t=String(q||'').replace(/^\s+|\s+$/g,'');if(!t)return;clearOpts();say(t.slice(0,100),'cb-me');var r=search(D.flows,t,3);if(r.length){say('Veja se um destes assuntos ajuda:','',true);opts(r.map(function(f){return{l:f.l,n:f.s}}),'busca')}else{say('Não achei um assunto com essas palavras.\n\nToque num assunto abaixo.','',true);opts(D.nodes[D.start].b,'busca');var c=cleanQ(t);if(c)ping({t:'chatq',q:c})}}
  function restart(){log.innerHTML='';go(D.start)}
  function build(host,inline){
    if(!document.getElementById('cb-css')){var s=el('style');s.id='cb-css';s.textContent=".cb{font:400 16px/1.45 Barlow,Arial,sans-serif;color:var(--ink,#0B1633);background:#fff;display:flex;flex-direction:column;min-height:0}\n.cb-float{position:fixed;left:18px;bottom:18px;z-index:70;width:380px;max-width:calc(100vw - 36px);height:min(620px,calc(100vh - 36px));border-radius:16px;box-shadow:0 18px 50px rgba(1,6,43,.35);overflow:hidden}\n.cb-inl{border:1px solid var(--line,#DCE3EE);border-radius:16px;height:min(620px,80vh);overflow:hidden}\n.cb-hd{display:flex;align-items:center;gap:8px;background:var(--navy,#01062B);color:#fff;padding:10px 12px}\n.cb-hd b{flex:1;font:800 1.15rem/1 'Barlow Condensed',Arial Narrow,sans-serif;text-transform:uppercase;letter-spacing:.02em}\n.cb-hd button{background:transparent;color:#fff;border:1px solid rgba(255,255,255,.4);border-radius:999px;padding:6px 12px;font:600 14px Barlow,Arial,sans-serif;cursor:pointer;min-height:36px}\n.cb-hd button:focus-visible,.cb button:focus-visible,.cb a:focus-visible,.cb input:focus-visible{outline:3px solid var(--cyan,#1EB0D0);outline-offset:2px}\n.cb-log{flex:1;overflow-y:auto;padding:12px;background:var(--surface,#F3F6FA);display:flex;flex-direction:column;gap:10px;overscroll-behavior:contain}\n.cb-msg{background:#fff;border:1px solid var(--line,#DCE3EE);border-radius:14px 14px 14px 4px;padding:10px 12px;max-width:92%;align-self:flex-start}\n.cb-msg:focus{outline:none}\n.cb-msg p{margin:0 0 8px}.cb-msg p:last-child{margin:0}\n.cb-me{align-self:flex-end;background:var(--royal,#044BAC);color:#fff;border-color:var(--royal,#044BAC);border-radius:14px 14px 4px 14px}\n.cb-warn{background:#FFF8E5;border-color:#F0D58A}\n.cb-opts{display:flex;flex-wrap:wrap;gap:8px}\n.cb-opt{display:inline-flex;align-items:center;min-height:44px;padding:8px 14px;border-radius:999px;border:1px solid var(--royal,#044BAC);background:#fff;color:var(--royal,#044BAC);font:600 15px Barlow,Arial,sans-serif;text-decoration:none;cursor:pointer;text-align:left}\n.cb-opt:hover{background:var(--royal,#044BAC);color:#fff}\n.cb-wa{border-color:var(--ok,#1C6B3E);color:var(--ok,#1C6B3E)}.cb-wa:hover{background:var(--ok,#1C6B3E);color:#fff}\n.cb-q{display:flex;gap:8px;padding:10px 12px;border-top:1px solid var(--line,#DCE3EE);background:#fff}\n.cb-q input{flex:1;min-width:0;border:1px solid var(--line,#DCE3EE);border-radius:999px;padding:10px 14px;font:500 16px Barlow,Arial,sans-serif;color:var(--ink,#0B1633)}\n.cb-q button{border:0;border-radius:999px;background:var(--navy,#01062B);color:#fff;font:700 15px Barlow,Arial,sans-serif;padding:0 16px;min-height:44px;cursor:pointer}\n.cb-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}\n@media (max-width:560px){.cb-float{left:8px;right:8px;bottom:8px;width:auto;max-width:none;height:calc(100vh - 16px);height:calc(100dvh - 16px)}}\n@media (prefers-reduced-motion:no-preference){.cb-float{animation:cbIn .18s ease-out}@keyframes cbIn{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}}";document.head.appendChild(s)}
    box=el('div','cb '+(inline?'cb-inl':'cb-float'));box.id='dbx-chat';if(!inline){box.setAttribute('role','dialog');box.setAttribute('aria-modal','false')}box.setAttribute('aria-labelledby','cb-t');
    var hd=el('div','cb-hd'),t=el('b','','Tirar dúvida');t.id='cb-t';hd.appendChild(t);var rs=el('button','','Início');rs.type='button';rs.setAttribute('aria-label','Voltar ao início das dúvidas');rs.addEventListener('click',restart);hd.appendChild(rs);
    if(!inline){var x=el('button','','Fechar');x.type='button';x.setAttribute('aria-label','Fechar as dúvidas');x.addEventListener('click',close);hd.appendChild(x)}
    log=el('div','cb-log');log.setAttribute('role','log');log.setAttribute('aria-live','polite');
    var f=el('form','cb-q');f.setAttribute('role','search');var lb=el('label','cb-sr','Digite sua dúvida');lb.htmlFor='cb-in';input=el('input');input.id='cb-in';input.type='text';input.maxLength=100;input.autocomplete='off';input.placeholder='Digite sua dúvida (sem nome, CPF ou telefone)';var sb=el('button','','Buscar');sb.type='submit';f.appendChild(lb);f.appendChild(input);f.appendChild(sb);
    f.addEventListener('submit',function(e){e.preventDefault();ask(input.value);input.value=''});
    box.appendChild(hd);box.appendChild(log);box.appendChild(f);
    if(!inline)box.addEventListener('keydown',function(e){if(e.key==='Escape'||e.key==='Esc')close()});
    if(inline)host.appendChild(box);else document.body.appendChild(box);
    mode=inline?'inline':'float';go(D.start);
  }
  function close(){if(mode!=='float'||!box)return;box.parentNode.removeChild(box);box=null;mode='';if(fab){fab.setAttribute('aria-expanded','false');try{fab.focus()}catch(e){}}}
  function load(cb){if(D)return cb();if(busy)return;busy=true;fetch(jsonUrl,{credentials:'omit'}).then(function(r){if(!r.ok)throw new Error(r.status);return r.json()}).then(function(d){D=d;busy=false;cb()}).catch(function(){busy=false;if(fab)fab.setAttribute('aria-expanded','false');alert('Não deu para abrir as dúvidas agora. Fale com a gente pelo WhatsApp.')})}
  function open(o){o=o||{};load(function(){var host=document.querySelector('[data-chat-inline]');if(host){if(!box)build(host,true);if(o.fab){try{box.scrollIntoView({block:'start'})}catch(e){}if(input)try{input.focus({preventScroll:true})}catch(e){}}return}if(box)return;if(fab)fab.setAttribute('aria-expanded','true');build(null,false)})}
  window.dbxChat={open:open,close:close};
})();