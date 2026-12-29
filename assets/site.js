(function(){
  var d=document.body.dataset, wa=d.wa||'', api=d.cotacao||'', bot=d.bot||wa;
  // v1.102 (D-192): origem de todas as redes (?via= ou utm_source, com apelidos); guardada só nesta aba, para o pedido feito em outra página também levar
  var viaNotes={"instagram":"Veio pelo Instagram.","tiktok":"Veio pelo TikTok.","facebook":"Veio pelo Facebook.","threads":"Veio pelo Threads.","youtube":"Veio pelo YouTube.","linkedin":"Veio pelo LinkedIn.","gbp":"Veio pelo Google Perfil da Empresa.","whatsapp":"Veio pelo WhatsApp.","x":"Veio pelo X (Twitter).","pinterest":"Veio pelo Pinterest."}, viaAlias={"ig":"instagram","insta":"instagram","fb":"facebook","tt":"tiktok","yt":"youtube","li":"linkedin","gmb":"gbp","perfil":"gbp","google-perfil":"gbp","wpp":"whatsapp","wa":"whatsapp","zap":"whatsapp","twitter":"x","pin":"pinterest"}, via='';try{var vq=new URLSearchParams(location.search),vk=String(vq.get('via')||vq.get('utm_source')||'').toLowerCase().trim(),vs=null;try{vs=window.sessionStorage}catch(e){}if(!vk&&vs)vk=vs.getItem('dbx-via')||'';var own=function(o,x){return Object.prototype.hasOwnProperty.call(o,x)?o[x]:''};vk=own(viaAlias,vk)||vk;if(!own(viaNotes,vk)){vk=vk.split(/[-_]/)[0];vk=own(viaAlias,vk)||vk}via=own(viaNotes,vk)||'';if(via&&vs)vs.setItem('dbx-via',vk)}catch(e){}
  // v1.60 (D-140) A11: origem da visita (utm_source, ?via= ou o site de onde veio), guardada só nesta aba (sem cookie)
  var src='';try{var qs=new URLSearchParams(location.search),rh=document.referrer?new URL(document.referrer).hostname:'';src=String(qs.get('utm_source')||qs.get('via')||(rh&&rh!==location.hostname?rh.replace(/^www\./,''):'')||'').toLowerCase().replace(/[^a-z0-9_.-]/g,'').slice(0,30);var ss=window.sessionStorage;if(ss){if(src)ss.setItem('dbx-src',src);else src=ss.getItem('dbx-src')||''}}catch(e){}
  function waText(f){var v=function(n){var e=f.elements[n];return e?String(e.value||'').trim():''};var t=['Olá! Quero uma cotação'+(v('service')?' de '+v('service').toLowerCase():' de passagem')+'.','De: '+v('origin'),'Para: '+v('destination'),'Ida: '+br(v('depart_date'))];if(v('return_date'))t.push('Volta: '+br(v('return_date')));if(/encomend/i.test(v('service'))){t[3]='Envio: '+br(v('depart_date'));t.push('O que vai: '+v('parcel_item'));t.push('Tamanho ou peso: '+v('parcel_size'))}else t.push('Passageiros: '+(v('pax')||'1'));var ps=pers(f);if(ps.length)t.push('Horário: '+ps.map(function(x){return x[1]}).join(', '));pkv(f).forEach(function(x){t.push(x[0]+': '+x[1])});t.push('Nome: '+v('name'));if(via)t.push(via);return t.join('\n')}
  // v1.123 (D-216): perguntas do pacote e da hospedagem, criadas só quando o serviço pede
  var PK=[{"k":"transport","l":"Como vai viajar","o":["Ônibus","Carro próprio","Avião","Ainda não sei"],"y":"pacote"},{"k":"lodging","l":"Tipo de hospedagem","o":["Pousada","Hotel","Resort","Tanto faz"]},{"k":"meals","l":"Refeições","o":["Só café da manhã","Meia pensão","Pensão completa","Tudo incluído","Tanto faz"]},{"k":"budget","l":"Valor por pessoa","o":["Até R$ 500","R$ 500 a R$ 1.000","R$ 1.000 a R$ 2.000","Acima de R$ 2.000","Prefiro ver opções"]},{"k":"flex","l":"Datas flexíveis?","o":["Sim","Não"]},{"k":"near","l":"Perto da praia ou do centro faz diferença?","o":["Sim","Não"],"x":1},{"k":"occasion","l":"Ocasião especial","o":["Aniversário","Lua de mel","Férias em família","Outra"],"x":1,"y":"pacote"},{"k":"kids","l":"Crianças (quantas e idades)","t":60,"x":1}],PKD=["Recebemos o seu pedido.","Até o próximo dia útil, mandamos até 3 opções no seu WhatsApp.","Cada opção vem com o preço e a taxa de serviço separada.","Atendimento: de segunda a sexta, das 8h às 19h, e sábado, das 8h às 13h."];
  function pks(f){var e=f.elements.service,v=e?String(e.value||''):'';return /pacote/i.test(v)?'pacote':/hosped|hotel/i.test(v)?'hospedagem':''}
  function pkv(f){var o=[];if(!pks(f))return o;PK.forEach(function(q){var e=f.elements['pk_'+q.k];if(e&&!e.disabled&&String(e.value||'').trim())o.push([q.l.replace(/[?]$/,''),String(e.value).trim(),q.k])});return o}
  function qsa(r,s){return r&&r.querySelectorAll?Array.prototype.slice.call(r.querySelectorAll(s)):[]}
  function pers(f){var L={manha:'Manhã',tarde:'Tarde',noite:'Noite',madrugada:'Madrugada'},o=[];qsa(f,'.qf-per input:checked').forEach(function(e){if(!e.disabled&&L[e.value])o.push([e.value,L[e.value]])});return o}
  function pkSet(f){var s=pks(f),box=f.querySelector('.qf-pk'),pf=f.querySelector('.qf-per');
    if(pf){qsa(pf,'input').forEach(function(e){e.disabled=!!s||f.classList.contains('is-parcel')});pf.style.display=s?'none':''}
    if(box&&box.getAttribute('data-s')!==s){box.parentNode.removeChild(box);box=null}
    if(!s||box)return s;
    var h='';PK.forEach(function(q){if(q.y&&q.y!==s)return;h+='<label>'+q.l+(q.x?' <small>(opcional)</small>':'')+(q.t?'<input name="pk_'+q.k+'" maxlength="'+q.t+'" placeholder="Ex.: 2, de 4 e 7 anos">':'<select name="pk_'+q.k+'"'+(q.x?'':' required')+'><option value="">'+(q.x?'Se quiser, escolha':'Escolha')+'</option>'+q.o.map(function(o){return '<option>'+o+'</option>'}).join('')+'</select>')+'</label>'});
    box=document.createElement('div');box.className='g qf-pk';box.setAttribute('data-s',s);box.innerHTML=h;f.insertBefore(box,f.querySelector('.hp'));return s}
  function pkDone(f){var b=document.createElement('div');b.className='msg ok';b.setAttribute('role','status');b.innerHTML=PKD.join('<br>');f.innerHTML='<b class="t" style="font-size:1.7rem;color:var(--navy)">Pedido enviado</b>';f.appendChild(b);if(f.scrollIntoView)f.scrollIntoView({block:'start'})}
  function br(s){var m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(s);return m?m[3]+'/'+m[2]+'/'+m[1]:s}
  function toWa(f){ping('quote','wa');if(wa)location.href='https://wa.me/55'+wa+'?text='+encodeURIComponent(waText(f))}
  function show(f,cls,txt){var m=f.querySelector('.msg');if(m){m.className='msg '+cls;m.textContent=txt}}
  // v1.41 (D-117): contagem de acessos sem cookie e sem dado de quem visita (página, domínio de origem, celular ou computador)
  // v1.49 (D-128): a rede do link clicado (a mesma regra de networkOf, em parceiros.mjs)
  function net(u){var h='';try{h=new URL(u,location.href).hostname.toLowerCase()}catch(e){return 'outro'}if(/(^|\.)stay22\.com$/.test(h))return 'stay22';if(/(^|\.)awin1?\.com$/.test(h))return 'awin';if(/(^|\.)melhorenvio\.com\.br$/.test(h))return 'melhorenvio';if(/(^|\.)justtraveltour\.com$/.test(h))return 'justtravel';if(/(^|\.)eduzz\.com$/.test(h))return 'eduzz';if(/(^|\.)(anrdoezrs\.net|jdoqocy\.com|tkqlhce\.com|dpbolvw\.net|kqzyfj\.com|emjcd\.com|apmebf\.com|ftjcfx\.com|lduhtrp\.net|qksrv\.net|tqlkg\.com|afcyhf\.com)$/.test(h))return 'cj';if(/lomadee|(^|\.)lmd\./.test(h))return 'lomadee';if(/(^|\.)(tp\.media|tpo\.\w+)$|travelpayouts/.test(h))return 'travelpayouts';if(/(^|\.)(meli\.la|mercadolivre\.com\.br|mercadolibre\.com)$/.test(h))return 'mercadolivre';if(/(^|\.)(shopee\.com\.br|shope\.ee|s\.shopee\.com\.br)$/.test(h))return 'shopee';if(/(^|\.)(amazon\.com\.br|amazon\.com|amzn\.to)$/.test(h))return 'amazon';return 'outro'}
  // v1.53 (D-133): conversões no Google (só o tipo do clique; nenhum dado do pedido vai para o Google)
  var gcv={};try{gcv=JSON.parse(document.body.getAttribute('data-gconv')||'{}')}catch(e){}
  var GEV={quote:'pedido_cotacao',wa:'clique_whatsapp',buy:'comprar_passagem'};
  // v1.60 (D-140) A11: o clique no WhatsApp separa o Descontão (assistente) do agente (uma pessoa), com a página e a origem
  function gt(t,a){try{if(window.dbxMp)window.dbxMp(t);if(typeof window.gtag!=='function'||!GEV[t])return;var n=t==='wa'?(a==='bot'?'clique_whatsapp_descontao':'clique_whatsapp_agente'):GEV[t];window.gtag('event',n,{page_path:location.pathname,origem:src||'direto',transport_type:'beacon'});if(gcv[t])window.gtag('event','conversion',{send_to:gcv[t],transport_type:'beacon'})}catch(e){}}
  function waKind(u){var m=/wa\.me\/55(\d+)/.exec(u),n=m?m[1]:'';if(n&&n===bot&&n!==wa)return 'bot';if(n&&n===wa&&n!==bot)return 'agent';var t='';try{t=decodeURIComponent((u.split('text=')[1]||'').replace(/\+/g,' '))}catch(e){}return /Descont[aã]o|comprar uma passagem pelo WhatsApp/i.test(t)?'bot':'agent'}
  function ping(t,a){try{if(navigator.webdriver||/bot|crawl|spider|slurp|headless|lighthouse|pagespeed|preview|facebookexternalhit|python|curl|wget|scrapy|phantom|selenium|puppeteer|playwright/i.test(navigator.userAgent||''))return}catch(e){}gt(t,a);try{if(!api||!navigator.sendBeacon)return;var r='';try{var h=document.referrer?new URL(document.referrer).hostname:'';if(h&&h!==location.hostname)r=h}catch(e){}var v=src;navigator.sendBeacon(api+'/api/visita',new Blob([JSON.stringify({t:t,p:location.pathname,r:r,d:matchMedia('(max-width:768px)').matches?'m':'d',v:v,a:a||''})],{type:'text/plain'}))}catch(e){}}
  ping('pv');
  // v1.69.0 (D-151) C7: cada preço sai com o último dia em que vale (data-pv); passado esse dia (horário de Brasília), vira "Consulte"
  try{var hoje=new Date(Date.now()-108e5).toISOString().slice(0,10);Array.prototype.forEach.call(document.querySelectorAll('[data-pv]'),function(e){if(hoje>String(e.getAttribute('data-pv')||''))e.outerHTML=e.getAttribute('data-pvx')||''})}catch(e){}
  // v1.67.0 (D-148): toque na busca da Buson. Ao clicar dentro da moldura, a janela perde o foco e o foco vai para ela;
  // conta uma vez por página, sem nenhum dado de quem toca (o que acontece dentro da moldura o site não vê)
  // v1.67.1 (D-149): a moldura cresce quando o cliente usa (calendário) e volta ao tamanho da busca quando sai; nada de ler a moldura
  // v1.67.2: só abre com clique ou toque dentro dela (a janela perde o foco para a moldura), nunca ao passar o mouse; fecha com
  // clique, toque ou foco fora, Esc ou a página de volta em foco; ao abrir, rola só o necessário para o fundo ficar à vista
  // v1.128.1 (D-224): no computador (tela larga e mouse) o widget entra logo que a página termina de abrir; no celular segue
  // esperando o primeiro toque, para não pesar na nota do PageSpeed do celular.
  // v1.87 (D-174): o widget da Buson (pesado, com os rastreadores dela) entra quando a pessoa mexe na página (v1.87.1: ou 12 s depois;
  // com 3,5 s ele ainda entrava na medição do PageSpeed)
  // de a página abrir. Antes ele carregava junto e atrasava o site inteiro no celular.
  // v1.228.0 (D-345): sem moldura com data-src (a busca leve cria a moldura no toque); na página de compra o aviso sai em 8 s
  // v1.228.0 (D-345): a moldura nasce sob demanda (busca leve), então o ajuste de tamanho e a contagem viram funções
  function bzWrap(w){var f=w.querySelector('.buson-frame');if(!f||!w.classList)return;var bt=false;window.addEventListener('blur',function(){setTimeout(function(){if(!bt&&document.activeElement===f){bt=true;var bx=w.closest&&w.closest('.bz[data-pg]');ping('buy',bx?'bz-'+bx.getAttribute('data-pg'):'buson')}},0)});var rm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;var cl=function(){w.classList.remove('is-open')};var op=function(){if(w.classList.contains('is-open'))return;w.classList.add('is-open');if(rm)return;setTimeout(function(){var r=w.getBoundingClientRect();if(r.bottom>(window.innerHeight||document.documentElement.clientHeight)&&w.scrollIntoView)w.scrollIntoView({block:'nearest',behavior:'smooth'})},270)};window.addEventListener('blur',function(){setTimeout(function(){if(document.activeElement===f)op()},0)});window.addEventListener('focus',cl);document.addEventListener('click',function(e){if(!w.contains(e.target))cl()});document.addEventListener('focusin',function(e){if(!w.contains(e.target))cl()});document.addEventListener('keydown',function(e){if(e.key==='Escape'||e.key==='Esc')cl()})}
  Array.prototype.forEach.call(document.querySelectorAll('.bz-wrap'),bzWrap);
  // v1.217.7 (D-335): amplia a busca da Buson (modelo em coluna, 760 px) até a largura do cartão, no máximo 1,05x (v1.217.8: 1,5x ficou grande; v1.218.1: 1,2x ainda grande, CEO pediu 1,05x)
  var bzFit=function(){};(function(){if(typeof window==='undefined'||!document.querySelectorAll||!window.getComputedStyle)return;function fit(){Array.prototype.forEach.call(document.querySelectorAll('.bz-wrap'),function(w){var p=w.parentNode;if(!p)return;var cs=getComputedStyle(p);var a=p.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight);var z=Math.min(1.05,a/760);w.style.zoom=z>1.02?String(Math.floor(z*100)/100):''})}bzFit=fit;fit();window.addEventListener('resize',fit)})();
  // v1.229.0 (D-346): o widget oficial volta a abrir junto com a página (o CEO achou a busca leve feia). Se ele não carregar em
  // 12 s, a ajuda mostra a busca da Buson em outra aba e o pós-compra (.bz-fail). O botão da rota conta como go-rota.
  // v1.232.0 (D-349): ?via= da visita vai junto para a Buson (utm_medium=site e utm_campaign=<via>), só nesta aba (sessionStorage,
  // sem cookie e sem dado pessoal): no formulário dos horários, na moldura da busca e nos botões "Abrir a busca da Buson".
  var bzVia='';try{bzVia=String(new URLSearchParams(location.search).get('via')||'').toLowerCase().replace(/[^a-z0-9-]/g,'').slice(0,40);var bvs=window.sessionStorage;if(bvs){if(bzVia)bvs.setItem('dbx-bzvia',bzVia);else bzVia=String(bvs.getItem('dbx-bzvia')||'').replace(/[^a-z0-9-]/g,'').slice(0,40)}}catch(e){}
  var bzUrl=function(u){if(!bzVia||!u)return u;try{var x=new URL(u,location.href);if(!/\.buson\.com\.br$/.test(x.hostname))return u;x.searchParams.set('utm_medium','site');x.searchParams.set('utm_campaign',bzVia);return x.href}catch(e){return u}};
  if(bzVia&&document.querySelectorAll){Array.prototype.forEach.call(document.querySelectorAll('a.bz-open'),function(a){a.href=bzUrl(a.href)});Array.prototype.forEach.call(document.querySelectorAll('form.bz-go'),function(f){[['utm_medium','site'],['utm_campaign',bzVia]].forEach(function(p){var i=f.querySelector('input[name='+p[0]+']');if(!i){i=document.createElement('input');i.type='hidden';i.name=p[0];f.appendChild(i)}i.value=p[1]})})}
  // v1.232.0 (D-349) item 3: no celular a busca da Buson (com os rastreadores dela) travava a rolagem nos primeiros segundos.
  // Ela entra quando a página termina de abrir e fica 1,2 s sem rolar, com a busca perto da tela; ou na hora, se a pessoa
  // toca no esqueleto. No computador entra logo, como antes. Sem abrir em 12 s, a ajuda mostra o botão e o WhatsApp (.bz-fail).
  // Na página de compra (a busca é o conteúdo) a moldura já vem com src: sai do esqueleto em 8 s mesmo sem o load e leva a via.
  if(document.querySelectorAll)Array.prototype.forEach.call(document.querySelectorAll('.bz-wait>iframe.buson-frame[src]'),function(f){if(bzVia)f.setAttribute('src',bzUrl(f.getAttribute('src')));setTimeout(function(){f.parentNode.classList.remove('bz-wait')},8000)});
  (function(){if(!document.querySelectorAll)return;var fs=Array.prototype.slice.call(document.querySelectorAll('iframe.buson-frame[data-src]'));if(!fs.length)return;
    var go=function(fr){if(fr.getAttribute('src'))return;fr.setAttribute('src',bzUrl(fr.getAttribute('data-src')));setTimeout(function(){if(!fr.getAttribute('data-ok')){var b=fr.closest&&fr.closest('.bz');if(b&&!/bz-fail/.test(b.className))b.className+=' bz-fail';if(fr.parentNode)fr.parentNode.classList.remove('bz-wait')}},12000)};
    fs.forEach(function(fr){var w=fr.parentNode;if(w&&w.addEventListener)['pointerdown','focusin'].forEach(function(e){w.addEventListener(e,function(){go(fr)},{passive:true})})});
    var wide=window.matchMedia&&matchMedia('(min-width:761px) and (hover:hover)').matches;
    if(wide){fs.forEach(function(fr){if(!fr.getAttribute('data-lazy'))go(fr)})}
    var near=function(fr){if(fr.closest&&fr.closest('details:not([open])'))return false;var r=fr.getBoundingClientRect(),h=window.innerHeight||document.documentElement.clientHeight;return r.bottom>-h&&r.top<2*h&&r.height>0};
    document.addEventListener('toggle',function(e){var d=e.target;if(d&&d.open&&d.querySelector){var fr=d.querySelector('iframe.buson-frame[data-src]');if(fr)go(fr)}},true);
    var ready=document.readyState==='complete',last=Date.now(),t=0;
    var check=function(){clearTimeout(t);if(!ready)return;var wait=1200-(Date.now()-last);if(wait>0){t=setTimeout(check,wait);return}fs.forEach(function(fr){if(!fr.getAttribute('src')&&near(fr))go(fr)})};
    window.addEventListener('scroll',function(){last=Date.now();check()},{passive:true});window.addEventListener('touchmove',function(){last=Date.now()},{passive:true});
    if(ready)check();else window.addEventListener('load',function(){ready=true;last=Math.max(last,Date.now());check()})})();
  if(document.querySelectorAll)Array.prototype.forEach.call(document.querySelectorAll('form.bz-go'),function(f){f.addEventListener('submit',function(){ping('buy','go-'+(f.getAttribute('data-pg')||'rota'))})});
  // v1.232.0 (D-349) item 4: o botão Ajuda da barra do celular abre as dúvidas (o mesmo da Descontona)
  if(document.addEventListener)document.addEventListener('click',function(e){var b=e.target&&e.target.closest&&e.target.closest('[data-chat-open]');if(!b)return;var f=document.querySelector('.chat-fab');if(f)f.click()});
  // v1.229.0 (D-346): seções que abrem e fecham (Mais serviços e Peça a sua cotação). Nascem fechadas (sem pulo no celular);
  // no computador o script abre. Link para a seção (ex.: #cotar) abre na hora, nesta página ou ao chegar de outra.
  (function(){if(!document.querySelectorAll)return;var ds=document.querySelectorAll('details.clp');if(!ds.length)return;if(!(window.matchMedia&&matchMedia('(max-width:760px)').matches))Array.prototype.forEach.call(ds,function(d){d.open=true});function openFor(h){if(!h||h.length<2)return;var t=null;try{t=document.getElementById(decodeURIComponent(h.slice(1)))}catch(e){}if(!t)return;var d=(t.closest&&t.closest('details.clp'))||(t.querySelector&&t.querySelector('details.clp'));if(d&&!d.open){d.open=true;if(t.scrollIntoView)setTimeout(function(){t.scrollIntoView({block:'start'})},0)}}openFor(location.hash);window.addEventListener('hashchange',function(){openFor(location.hash)});document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href*="#"]');if(!a)return;var u=null;try{u=new URL(a.href)}catch(x){return}if(u.pathname===location.pathname&&u.hash)openFor(u.hash)},true)})();
  // v1.50: o menu de serviços fecha ao clicar fora ou num link (antes do contador de cliques)
  if(document.querySelectorAll&&document.addEventListener)document.addEventListener('click',function(e){Array.prototype.forEach.call(document.querySelectorAll('details.dd[open]'),function(d){if(!d.contains(e.target)||(e.target.closest&&e.target.closest('.ddm a')))d.removeAttribute('open')})});
  if(document.addEventListener)document.addEventListener('click',function(e){var a=e.target&&e.target.closest&&e.target.closest('a[href]');if(!a)return;var u=a.getAttribute('href')||'';if(u.indexOf('https://wa.me/')===0)ping('wa',waKind(u));else if(/sponsored/.test(a.getAttribute('rel')||''))ping('aff',net(u));else if(a.closest('.prod,.lj-card'))ping('shop',net(u))},true);
  // v1.65.0 (D-146): destaques do topo (desliza sozinho a cada 7 s; para com o mouse, o foco ou o toque; nada sozinho para quem pediu menos movimento)
  Array.prototype.forEach.call(document.querySelectorAll('.hcar'),function(c){var t=c.querySelector('.hc-track'),ds=c.querySelectorAll('.hc-dots button'),n=ds.length,i=0,paused=false;if(!t||!n)return;var go=function(k){i=(k+n)%n;t.scrollTo({left:i*t.clientWidth,behavior:rm?'auto':'smooth'})};t.addEventListener('scroll',function(){i=Math.round(t.scrollLeft/(t.clientWidth||1));Array.prototype.forEach.call(ds,function(d,j){d.className=j===i?'on':''})},{passive:true});Array.prototype.forEach.call(ds,function(d,j){d.addEventListener('click',function(){paused=true;go(j)})});var rm=typeof matchMedia!=='undefined'&&matchMedia('(prefers-reduced-motion: reduce)').matches;if(n>1){var stop=false;['mouseenter','focusin','touchstart'].forEach(function(e){c.addEventListener(e,function(){paused=true},{passive:true})});c.addEventListener('mouseleave',function(){if(!stop)paused=false});['pointerdown','keydown','focusin'].forEach(function(e){document.addEventListener(e,function(){stop=paused=true},{passive:true,capture:true})});window.addEventListener('blur',function(){stop=paused=true});setInterval(function(){if(!paused&&!document.hidden)go(i+1)},7000)}});
  // v1.65.0 (D-146): abas da página (montadas das seções com data-tab), barra fixa de compra e galeria com contador
  Array.prototype.forEach.call(document.querySelectorAll('nav.ptabs'),function(nav){var secs=document.querySelectorAll('[data-tab][id]');if(secs.length<2){nav.parentNode.removeChild(nav);return}var f=nav.getAttribute('data-first'),h='';if(f&&document.querySelector(f))h+='<a href="'+f+'">'+nav.getAttribute('data-label')+'</a>';Array.prototype.forEach.call(secs,function(x){h+='<a href="#'+x.id+'">'+x.getAttribute('data-tab')+'</a>'});nav.innerHTML='<div class="wrap">'+h+'</div>';var hd=document.querySelector('.hd');if(hd)nav.style.top=hd.offsetHeight+'px';if(typeof IntersectionObserver!=='undefined'){var links=nav.querySelectorAll('a'),io=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;Array.prototype.forEach.call(links,function(a){a.className=a.getAttribute('href')==='#'+e.target.id?'on':''})})},{rootMargin:'-40% 0px -55% 0px'});Array.prototype.forEach.call(secs,function(x){io.observe(x)})}});
  // v1.228.0 (D-345): a barra do celular some quando a busca da página está na tela (sem dois botões iguais)
  var mb=document.querySelector?document.querySelector('.mbar'):null;if(mb){var mt=document.querySelector('#horarios')||document.querySelector('#comprar');if(mt&&typeof IntersectionObserver!=='undefined'){new IntersectionObserver(function(es){mb.className='mbar'+(es[0].isIntersecting?' off':'')}).observe(mt)}else mb.className='mbar'}
  var bb=document.querySelector?document.querySelector('.buybar'):null;if(bb&&typeof IntersectionObserver!=='undefined'){document.body.className+=' has-bb';var top=document.querySelector('main > section');if(top){new IntersectionObserver(function(es){bb.className='buybar'+(es[0].isIntersecting?'':' on')}).observe(top)}}
  Array.prototype.forEach.call(document.querySelectorAll('.gal-ctl'),function(c){var sec=c.closest?c.closest('section'):null,g=sec&&sec.querySelector('.gal'),n=c.querySelector('.gal-n');if(!g)return;var items=g.children,tot=items.length,pad=function(x){return(x<10?'0':'')+x};var cur=function(){var w=items[0].getBoundingClientRect().width||1;return Math.min(tot-1,Math.round(g.scrollLeft/w))};g.addEventListener('scroll',function(){if(n)n.textContent=pad(cur()+1)+' / '+pad(tot)},{passive:true});Array.prototype.forEach.call(c.querySelectorAll('.gal-b'),function(b){b.addEventListener('click',function(){var i=Math.max(0,Math.min(tot-1,cur()+Number(b.getAttribute('data-dir'))));g.scrollTo({left:items[i].offsetLeft-g.offsetLeft,behavior:'smooth'})})})});
  // v1.64.0 (D-145): vídeo do YouTube só ao tocar (modo de privacidade reforçada)
  Array.prototype.forEach.call(document.querySelectorAll('a[data-yt]'),function(a){a.addEventListener('click',function(ev){if(!document.createElement)return;ev.preventDefault();var f=document.createElement('iframe');f.src='https://www.youtube-nocookie.com/embed/'+a.getAttribute('data-yt')+'?autoplay=1&rel=0';f.title='Vídeo da Descontobus';f.setAttribute('allow','autoplay; encrypted-media; picture-in-picture');f.setAttribute('allowfullscreen','');a.innerHTML='';a.appendChild(f);a.removeAttribute('href')})});
  // v1.64.0 (D-145): mapa de hotéis só ao tocar; filtro de assuntos do blog
  Array.prototype.forEach.call(document.querySelectorAll('a[data-map]'),function(a){a.addEventListener('click',function(ev){var box=a.parentNode;if(!box||!document.createElement)return;ev.preventDefault();var f=document.createElement('iframe');f.src=a.getAttribute('data-map');f.title='Mapa de hotéis em '+(a.getAttribute('data-place')||'');f.loading='lazy';f.setAttribute('allowfullscreen','');f.setAttribute('referrerpolicy','strict-origin-when-cross-origin');box.style.backgroundImage='none';box.innerHTML='';box.appendChild(f)})});
  Array.prototype.forEach.call(document.querySelectorAll('.bcats button'),function(b){b.addEventListener('click',function(){var c=b.getAttribute('data-cat');Array.prototype.forEach.call(document.querySelectorAll('.bcats button'),function(x){x.className=x===b?'on':''});Array.prototype.forEach.call(document.querySelectorAll('.bgrid [data-cat]'),function(x){x.hidden=!!c&&x.getAttribute('data-cat')!==c})})});
  // v1.62.0 (D-143): no celular, as seções do rodapé começam fechadas
  try{if(window.matchMedia&&matchMedia('(max-width:640px)').matches)Array.prototype.forEach.call(document.querySelectorAll('details.fc'),function(d){d.removeAttribute('open')})}catch(e){}
  // v1.61.0 (D-142): botão "Menu" do celular
  var hd=document.querySelector?document.querySelector('.hd'):null,tg=hd&&hd.querySelector('.mtog');
  if(tg&&hd.classList){document.body.className+=' js-nav';
    var setNav=function(o){hd.classList.toggle('open',o);tg.setAttribute('aria-expanded',o?'true':'false');tg.setAttribute('aria-label',o?'Fechar o menu':'Abrir o menu');var t=tg.querySelector('span');if(t)t.textContent=o?'Fechar':'Menu'};
    tg.addEventListener('click',function(){setNav(!hd.classList.contains('open'))});
    document.addEventListener('keydown',function(e){if(e.key==='Escape'&&hd.classList.contains('open')){setNav(false);tg.focus()}});
    document.addEventListener('click',function(e){if(!hd.classList.contains('open'))return;var a=e.target&&e.target.closest&&e.target.closest('a[href]');if(!hd.contains(e.target)||(a&&hd.contains(a)))setNav(false)});
  }
  // v1.36: trocar origem e destino; atalhos Hoje e Amanhã
  Array.prototype.forEach.call(document.querySelectorAll('form.sc'),function(s){
    var sw=s.querySelector('.swap');if(sw)sw.addEventListener('click',function(){var a=s.elements.origin,b=s.elements.destination,t=a.value;a.value=b.value;b.value=t});
    Array.prototype.forEach.call(s.querySelectorAll('[data-d]'),function(b){b.addEventListener('click',function(ev){ev.preventDefault();var d=new Date();d.setDate(d.getDate()+Number(b.getAttribute('data-d')));var z=function(n){return(n<10?'0':'')+n};s.elements.depart_date.value=d.getFullYear()+'-'+z(d.getMonth()+1)+'-'+z(d.getDate())})});
  });
  // v1.35: "Comprar passagem" abre o WhatsApp do Descontão (assistente) com a rota, a data e os passageiros
  Array.prototype.forEach.call(document.querySelectorAll('form.sb'),function(s){
    s.addEventListener('submit',function(ev){
      ev.preventDefault();if(!s.reportValidity())return;ping('buy');
      if(!bot){var q=document.querySelector('#cotar form.qf');if(!q)return;['origin','destination','depart_date','pax'].forEach(function(n){var a=s.elements[n],b=q.elements[n];if(a&&b&&a.value)b.value=a.value});document.getElementById('cotar').scrollIntoView({behavior:'smooth'});return}
      var v=function(n){var e=s.elements[n];return e?String(e.value||'').trim():''};var p=Number(v('pax')||1);
      var t='Olá, Descontão! Quero comprar passagem de '+v('origin')+' para '+v('destination')+', ida em '+br(v('depart_date'))+(v('return_date')?', volta em '+br(v('return_date')):'')+', '+p+(p>1?' passageiros':' passageiro')+'.';
      if(via)t+='\n'+via;
      location.href='https://wa.me/55'+bot+'?text='+encodeURIComponent(t);
    });
  });
  // v1.46 (D-123): página de trechos · busca pelo nome da cidade e "Comprar" abre o WhatsApp com o trecho
  var trq=document.querySelector?document.querySelector('.trq'):null;
  if(trq){var nk=function(x){return String(x||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().trim()};
    var run=function(){var q=nk(trq.value),fu=document.querySelector('.trf-uf'),fc=document.querySelector('.trf-co'),uf=fu?fu.value:'',co=fc?nk(fc.value):'',any=false,cnt=0;
      Array.prototype.forEach.call(document.querySelectorAll('.trh'),function(h){var hv=false;
        Array.prototype.forEach.call(h.querySelectorAll('.tru'),function(g){var n=0;Array.prototype.forEach.call(g.querySelectorAll('li'),function(li){var ok=(!q||li.getAttribute('data-q').indexOf(q)>=0||nk(g.getAttribute('data-uf')).indexOf(q)>=0)&&(!uf||g.getAttribute('data-code')===uf)&&(!co||('|'+(li.getAttribute('data-co')||'')+'|').indexOf('|'+co+'|')>=0);li.hidden=!ok;if(ok){n++;cnt++}});g.hidden=!n;g.open=!!((q||uf||co)&&n);if(n)hv=true});
        h.hidden=!hv;if(hv)any=true});
      var no=document.querySelector('.trno');if(no)no.className='trno'+(any?'':' on');var tn=document.querySelector('.trf-n');if(tn)tn.textContent=(q||uf||co)?cnt+(cnt===1?' trecho':' trechos'):''};
    trq.addEventListener('input',run);Array.prototype.forEach.call(document.querySelectorAll('.trf select'),function(x){x.addEventListener('change',run)})}
  Array.prototype.forEach.call(document.querySelectorAll('a[data-tr-o]'),function(a){a.addEventListener('click',function(ev){if(!bot)return;ev.preventDefault();ping('buy');var t='Olá, Descontão! Quero comprar passagem de '+a.getAttribute('data-tr-o')+' para '+a.getAttribute('data-tr-d')+'.';if(via)t+='\n'+via;location.href='https://wa.me/55'+bot+'?text='+encodeURIComponent(t)})});
  // v1.50 (D-130): cartões entram suavemente ao aparecer na tela; o menu de serviços fecha ao clicar fora ou num link
  if(document.querySelectorAll&&typeof IntersectionObserver!=='undefined'&&!(typeof matchMedia!=='undefined'&&matchMedia('(prefers-reduced-motion: reduce)').matches)){var rvs=document.querySelectorAll('.rv');if(rvs.length){document.body.className+=' js-rv';var io=new IntersectionObserver(function(es){es.forEach(function(x){if(x.isIntersecting){x.target.className+=' on';io.unobserve(x.target)}})},{rootMargin:'0px 0px -40px 0px'});Array.prototype.forEach.call(rvs,function(el){io.observe(el)})}}
  // v1.122.0 (D-215): Origem e Destino da cotação sugerem cidades: primeiro as das rotas que já vendemos (no próprio formulário),
  // depois as do Brasil com UF (assets/cidades.json, baixado uma vez, só quando o cliente toca no campo). Digitar livre continua valendo.
  Array.prototype.forEach.call(document.querySelectorAll('form.qf[data-rc]'),function(f){
    var rc=[];try{rc=JSON.parse(f.getAttribute('data-rc')||'[]')}catch(e){}
    var fd=function(s){return String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,' ').trim().toLowerCase()};
    var url=f.getAttribute('data-cities'),all=null,allF=null,ld=null;
    var load=function(){if(ld||!url||typeof fetch!=='function')return ld||Promise.resolve();ld=fetch(url).then(function(r){return r.ok?r.json():[]}).then(function(l){all=Array.isArray(l)?l:[];allF=all.map(fd)}).catch(function(){all=[];allF=[]});return ld};
    var match=function(q){var k=fd(q),out=[],seen={},max=8;
      rc.forEach(function(c){var x=fd(c);if(out.length<max&&!seen[x]&&(!k||x.indexOf(k)===0||x.indexOf(' '+k)>=0)){seen[x]=1;out.push(c)}});
      if(k.length<2||!all)return out;var p=[],s2=[];
      for(var i=0;i<all.length&&out.length+p.length<max;i++){var x=allF[i];if(seen[x]||seen[x.split(' - ')[0]])continue;if(x.indexOf(k)===0)p.push(all[i]);else if(s2.length<max&&x.indexOf(' '+k)>=0)s2.push(all[i])}
      return out.concat(p,s2).slice(0,max)};
    var small=function(){return window.matchMedia&&matchMedia('(max-width:640px)').matches};
    // v1.140 (D-239): a cidade precisa ser uma da lista (a mesma da Buson); se a lista não abriu, vale o texto
    f.__cityOk=function(v){var x=fd(v);if(!x)return false;if(rc.some(function(c){return fd(c)===x}))return true;if(!allF||!allF.length)return true;return allF.indexOf(x)>=0};
    if(url)['origin','destination'].forEach(function(n){var t=f.elements[n];if(t&&t.addEventListener)t.addEventListener('change',function(){load()})});
    ['origin','destination'].forEach(function(n){var t=f.elements[n],ul=t&&document.getElementById(t.getAttribute('aria-controls')||'');if(!ul)return;
      var hide=function(){ul.hidden=true;t.setAttribute('aria-expanded','false');t.removeAttribute('aria-activedescendant')};
      var show=function(){if(document.activeElement!==t)return;var it=match(t.value);ul.innerHTML='';it.forEach(function(c,i){var li=document.createElement('li');li.setAttribute('role','option');li.id=ul.id+'-'+i;li.setAttribute('aria-selected','false');li.setAttribute('data-v',c);li.textContent=c;ul.appendChild(li)});if(!it.length||(it.length===1&&fd(it[0])===fd(t.value)))return hide();ul.hidden=false;t.setAttribute('aria-expanded','true')};
      var pick=function(v){t.value=v;hide()};
      t.addEventListener('focus',function(){show();load().then(show);if(small()&&t.scrollIntoView)setTimeout(function(){if(document.activeElement===t)t.scrollIntoView({block:'start'})},300)});
      t.addEventListener('input',function(){show();if(!all)load().then(show)});
      t.addEventListener('blur',function(){setTimeout(function(){if(document.activeElement!==t)hide()},150)});
      t.addEventListener('keydown',function(e){var o=ul.hidden?[]:ul.querySelectorAll('li');if(!o.length)return;var i=-1;Array.prototype.forEach.call(o,function(x,j){if(x.className==='on')i=j});
        if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();i=e.key==='ArrowDown'?(i+1)%o.length:(i<=0?o.length-1:i-1);Array.prototype.forEach.call(o,function(x,j){x.className=j===i?'on':'';x.setAttribute('aria-selected',j===i?'true':'false')});t.setAttribute('aria-activedescendant',o[i].id);if(o[i].scrollIntoView)o[i].scrollIntoView({block:'nearest'})}
        else if(e.key==='Enter'&&i>=0){e.preventDefault();pick(o[i].getAttribute('data-v'))}
        else if(e.key==='Escape'||e.key==='Esc'){e.preventDefault();hide()}});
      ul.addEventListener('mousedown',function(e){e.preventDefault()});
      ul.addEventListener('click',function(e){e.preventDefault();var li=e.target&&e.target.closest&&e.target.closest('li[data-v]');if(li)pick(li.getAttribute('data-v'))})});
  });
  Array.prototype.forEach.call(document.querySelectorAll('form.qf'),function(f){
    // v1.101 (D-191): encomenda tem campos próprios; trocar o serviço troca os campos (e o que é obrigatório)
    var sel=f.elements&&f.elements.service;
    function parcel(){var p=!!(sel&&/encomend/i.test(sel.value||''));if(f.classList)f.classList.toggle('is-parcel',p);['parcel_item','parcel_size'].forEach(function(n){var e=f.elements[n];if(e)e.disabled=!p});['return_date','pax'].forEach(function(n){var e=f.elements[n];if(e)e.disabled=p});qsa(f,'.qf-per input').forEach(function(e){e.disabled=p});return p}
    if(sel&&sel.tagName==='SELECT'&&sel.addEventListener)sel.addEventListener('change',function(){parcel();pkSet(f)});
    pkSet(f);
    f.addEventListener('submit',function(ev){
      ev.preventDefault();
      if(!f.reportValidity())return;
      var get=function(n){var e=f.elements[n];return e?String(e.value||'').trim():''};
      var pc=parcel(),pk=pkSet(f),pkl=pkv(f),pl=pers(f);
      // v1.140 (D-239): passagem pede o período (um ou mais) e a cidade como está na Buson (escolhida na lista)
      if(!pc&&!pk&&f.querySelector('.qf-per')&&!pl.length&&/rodovi|ônibus|onibus/i.test(get('service'))){show(f,'err','Marque em que horário quer viajar: manhã, tarde, noite ou madrugada.');var p0=f.querySelector('.qf-per input');if(p0&&p0.focus)p0.focus();return}
      var badC=f.__cityOk?['origin','destination'].filter(function(n){return f.elements[n]&&f.elements[n].type!=='hidden'&&!f.__cityOk(get(n))}):[];
      if(badC.length){show(f,'err','Escolha '+(badC[0]==='origin'?'a origem':'o destino')+' na lista que aparece ao digitar. Assim buscamos exatamente a cidade certa.');f.elements[badC[0]].focus();return}
      var body={name:get('name'),phone:get('phone'),origin:get('origin'),destination:get('destination'),depart_date:get('depart_date'),return_date:pc?null:(get('return_date')||null),pax:pc?1:Number(get('pax')||1),periods:pc||pk?[]:pl.map(function(x){return x[0]}),site:get('website')};if(pk){body.pkg={};pkl.forEach(function(x){body.pkg[x[2]]=x[1]})}
      if(get('service'))body.service=get('service');if(location.pathname)body.page=location.pathname;if(pc)body.parcel={item:get('parcel_item'),size:get('parcel_size')};
      var obs=[get('service')?'Serviço: '+get('service'):'',pc?'Encomenda: '+[get('parcel_item'),get('parcel_size')].filter(Boolean).join(', '):'',pk&&pkl.length?'Pacote: '+pkl.map(function(x){return x[1]}).join(', '):'',via].filter(Boolean).join(' · ');if(obs)body.obs=obs.slice(0,300);
      if(!api){toWa(f);return}
      var b=f.querySelector('button[type=submit]');if(b){b.disabled=true;b.textContent='Enviando...'}
      fetch(api+'/api/solicitar',{method:'POST',headers:{'Content-Type':'text/plain;charset=UTF-8'},body:JSON.stringify(body)})
        .then(function(r){return r.json().then(function(j){return {ok:r.ok,status:r.status,j:j}})})
        .then(function(x){
          if(x.ok&&x.j.link&&pk){ping('quote','site');pkDone(f);return}
          if(x.ok&&x.j.link){ping('quote','site');show(f,'ok','Pedido recebido! Abrindo a sua página da cotação...');location.href=api+x.j.link;return}
          if(x.status===404||x.status===403||x.status===429){toWa(f);return}
          show(f,'err',(x.j&&x.j.error)||'Não deu para enviar agora. Tente de novo ou fale pelo WhatsApp.');
          if(b){b.disabled=false;b.textContent=b.dataset.label}
        })
        .catch(function(){toWa(f)});
    });
  });
})();
