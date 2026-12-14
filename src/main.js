// Page behaviour: delivery animation, pipeline walkthrough, skill search, filters and look switches.
(function(){
var $=function(i){return document.getElementById(i)},root=document.documentElement,NS='http://www.w3.org/2000/svg';
var I={pr:'A developer opens a pull request.',review:'The pull request is reviewed and approved.',merge:'The approved change is merged to main, which starts the pipeline.',
build:'Build, tests and SonarCloud quality gates must pass.',adev:'A successful build deploys to Dev automatically.',dast:'Invicti scans the deployed application for runtime vulnerabilities. Findings go to the backlog and are re-scanned after fixes.',commit:'A developer commits a Bicep or infrastructure change.',
plan:'What-if previews the resource changes before anything is deployed.',valid:'What-if analysis, template validation and policy checks must pass.',idev:'If the checks pass, the change deploys to Dev automatically.',
dev:'Dev is deployed automatically, with no manual gate.',tst:'Application releases need 2 approvals. The request expires after about 2 hours. Infrastructure runs what-if first.',
uat:'A manual approval gate.',prod:'A manual approval gate before production.'};
var R={app:['pr','review','merge','build','adev','dev','dast','tst','uat','prod'],infra:['commit','plan','valid','idev','dev','tst','uat','prod']},FAIL={app:'build',infra:'valid'};
var run=null,at=0,timer=null;
function nd(n){return document.querySelector('.st[data-n="'+n+'"]')}
function say(t){$('info').textContent=t}
function clear(){clearTimeout(timer);run=null;$('gatebtns').hidden=true;document.querySelectorAll('.st').forEach(function(e){e.classList.remove('done','now','bad','wait','sel')});document.querySelectorAll('.lane[data-l]').forEach(function(l){l.classList.remove('off')})}
function go(){var n=R[run][at],e=nd(n);
if(n==='tst'||n==='uat'||n==='prod'){e.classList.add('wait');$('gatebtns').hidden=false;$('expire').hidden=(run==='app'&&n!=='tst');
say((run==='infra'?'What-if for '+nd(n).querySelector('b').textContent+' is ready. ':'')+'Waiting for approval to deploy to '+e.querySelector('b').textContent+(run==='app'&&n==='tst'?' (2 approvers needed).':'.'));return}
e.classList.add('now');say(I[n]);
timer=setTimeout(function(){e.classList.remove('now');if($('fail').checked&&n===FAIL[run]){e.classList.add('bad');say('A check failed, so the pipeline stops here. Nothing is deployed.');return}e.classList.add('done');next()},1100)}
function next(){at++;if(at>=R[run].length){say('The change reached production, through every gate.');return}go()}
function start(id){clear();run=id;at=0;document.querySelector('.lane[data-l="'+(id==='app'?'infra':'app')+'"]').classList.add('off');go()}
document.querySelectorAll('[data-run]').forEach(function(b){b.onclick=function(){start(b.dataset.run)}});
$('reset').onclick=function(){clear();say('Pick a run above to watch a change move through.')};
$('approve').onclick=function(){var e=nd(R[run][at]);e.classList.remove('wait');e.classList.add('done');$('gatebtns').hidden=true;say('Approved and deployed to '+e.querySelector('b').textContent+'.');timer=setTimeout(next,900)};
$('expire').onclick=function(){var e=nd(R[run][at]);e.classList.remove('wait');e.classList.add('bad');$('gatebtns').hidden=true;say('No approval arrived in time. The request expires and nothing is deployed to '+e.querySelector('b').textContent+'.')};
document.querySelectorAll('.st').forEach(function(e){e.onclick=function(){document.querySelectorAll('.st').forEach(function(x){x.classList.remove('sel')});e.classList.add('sel');say(I[e.dataset.n])}});
function save(k,v){try{localStorage.setItem(k,v)}catch(e){/* ignore */}}
function setLook(key,value){root.dataset[key]=value;save(key,value);
var light=root.dataset.theme==='light';$('themeToggle').setAttribute('aria-pressed',String(light));
var meta=document.querySelector('meta[name="theme-color"]');if(meta)meta.setAttribute('content',css('--bg'))}
$('themeToggle').onclick=function(){setLook('theme',root.dataset.theme==='light'?'dark':'light')};
$('skin').onchange=function(e){setLook('skin',e.target.value);setLook('theme',e.target.value==='olive'?'dark':'light')};
$('font').onchange=function(e){setLook('font',e.target.value)};
['skin','font'].forEach(function(k){var i=document.querySelector('input[name="'+k+'"][value="'+root.dataset[k]+'"]');if(i)i.checked=true});
setLook('theme',root.dataset.theme);
$('year').textContent=String(new Date().getFullYear());
$('q').oninput=function(){var q=this.value.trim().toLowerCase(),any=false;document.querySelectorAll('.group').forEach(function(g){var n=0;g.querySelectorAll('.pill').forEach(function(p){var h=!q||p.textContent.toLowerCase().indexOf(q)>-1;p.hidden=!h;p.classList.toggle('hit',!!q&&h);n+=h});g.hidden=!n;any=any||n>0});$('none').hidden=any};
$('filters').onclick=function(e){var f=e.target.dataset.f;if(!f)return;[].forEach.call(this.children,function(b){b.setAttribute('aria-pressed',b.dataset.f===f)});document.querySelectorAll('.card').forEach(function(c){c.hidden=f!=='all'&&c.dataset.g!==f})};
/* hero animation: changes travel to Prod and pause before each gate */
new IntersectionObserver(function(e){$('brand').classList.toggle('named',!e[0].isIntersecting)},{rootMargin:'-64px 0px 0px 0px'}).observe(document.querySelector('.hero h1'));
var c=$('flow'),x=c.getContext('2d'),W=0,H=190,Y=92,dots=[],rings=[],hot=[0,0,0,0,0],last=0,spawn=0,clock=0,still=matchMedia('(prefers-reduced-motion: reduce)').matches;
var CK=[].slice.call(document.querySelectorAll('.chk')),made=0,failed=0;
var S=[['Build','Test & scan'],['Dev','Auto deploy'],['Tst','Approval gate'],['Uat','Approval gate'],['Prod','Approval gate']];
var IC=['M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16','M12 2c3.5 2.5 5 6 5 10l-2 4H9l-2-4c0-4 1.500-7.500 5-10zM9 16l-3 4M15 16l3 4M12 9.500a1.500 1.500 0 1 0 .01 0','M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3M7.500 15h9','M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21c0-4 3-6 7-6s7 2 7 6M16 3.500a4 4 0 0 1 0 7M18 15c2.500.5 4 2.500 4 6','M12 2l8 3v6c0 5-3.500 9-8 11-4.500-2-8-6-8-11V5zM8.500 12l2.500 2.500 4.500-5'].map(function(d){return new Path2D(d)});
function px(i){var m=W<520?38:64;return m+i*(W-2*m)/4}
function size(){var r=devicePixelRatio||1;W=c.clientWidth;c.width=W*r;c.height=H*r;x.setTransform(r,0,0,r,0,0)}
addEventListener('resize',size);size();
function approve(){dots.forEach(function(d){if(d.wait>0){d.wait=0;rings.push({i:d.gate,t:0})}})}
c.onclick=approve;$('okall').onclick=approve;
function css(n){return getComputedStyle(root).getPropertyValue(n).trim()}
function box(a,b,w,h,r){x.beginPath();x.moveTo(a+r,b);x.arcTo(a+w,b,a+w,b+h,r);x.arcTo(a+w,b+h,a,b+h,r);x.arcTo(a,b+h,a,b,r);x.arcTo(a,b,a+w,b,r);x.closePath()}
function lock(a,b,col,card,open){x.fillStyle=card;x.strokeStyle=col;x.lineWidth=1.5;x.beginPath();x.arc(a,b,10,0,7);x.fill();x.stroke();x.beginPath();x.arc(a+(open?3:0),b-2,3,Math.PI,0);x.stroke();x.fillStyle=col;box(a-4.500,b-1.500,9,7,1.500);x.fill()}
function draw(t){var dt=Math.min((t-last)/1000,.05);last=t;clock+=still?0:dt;x.clearRect(0,0,W,H);
var acc=css('--acc'),line=css('--line'),gate=css('--gate'),mute=css('--mute'),ink=css('--ink'),card=css('--card'),small=W<520,T=small?40:52,bf=css('--bf')+',sans-serif';
if(!still){spawn-=dt;if(spawn<=0&&dots.length<6){made++;dots.push({p:0,wait:0,gate:0,next:2,v:.5,fail:made%5===3,fall:0});spawn=1.500}
dots.forEach(function(d){if(d.wait>0){d.wait-=dt;if(d.wait<=0)rings.push({i:d.gate,t:0});return}if(d.fail&&d.p>=.42){d.fall+=dt;failed=Math.max(failed,2.200);return}var was=d.p;d.p+=dt*d.v;
if(d.next<=4&&d.p>=d.next-.45){d.p=d.next-.45;d.gate=d.next;d.next++;d.wait=2.600}
var at=Math.floor(d.p);if(at>Math.floor(was))hot[Math.min(at,4)]=1});
dots=dots.filter(function(d){return d.p<4&&d.fall<1.200});failed=Math.max(0,failed-dt)}
var a=px(0),z=px(4),g=x.createLinearGradient(a,0,z,0);g.addColorStop(0,acc);g.addColorStop(.3,acc);g.addColorStop(1,gate);
x.lineCap='round';x.globalAlpha=.16;x.strokeStyle=g;x.lineWidth=10;x.beginPath();x.moveTo(a,Y);x.lineTo(z,Y);x.stroke();
x.globalAlpha=.75;x.lineWidth=2;x.setLineDash([2,10]);x.lineDashOffset=-clock*26;x.stroke();x.setLineDash([]);x.globalAlpha=1;
var q={};dots.forEach(function(d){var X=px(d.p),w=d.wait>0,col=w?gate:acc;
if(d.fall>0){x.globalAlpha=Math.max(0,1-d.fall/1.200);x.fillStyle='#d9534f';x.shadowColor='#d9534f';x.shadowBlur=14;x.beginPath();x.arc(X,Y+d.fall*30,6,0,7);x.fill();x.shadowBlur=0;x.globalAlpha=1;return}
if(w){var n=q[d.gate]=(q[d.gate]||0)+1;X-=(n-1)*7}
else{var tail=x.createLinearGradient(X-34,0,X,0);tail.addColorStop(0,acc+'00');tail.addColorStop(1,acc);x.strokeStyle=tail;x.lineWidth=5;x.beginPath();x.moveTo(Math.max(a,X-34),Y);x.lineTo(X,Y);x.stroke()}
x.shadowColor=col;x.shadowBlur=14;x.fillStyle=col;x.beginPath();x.arc(X,Y,w?5.500+Math.sin(clock*6)*1.200:5.500,0,7);x.fill();x.shadowBlur=0});
rings=rings.filter(function(r){r.t+=dt*1.600;if(r.t>=1)return false;x.globalAlpha=1-r.t;x.strokeStyle=acc;x.lineWidth=2.500;var e=r.t*20;box(px(r.i)-T/2-e,Y-T/2-e,T+2*e,T+2*e,16+e/2);x.stroke();x.globalAlpha=1;return true});
S.forEach(function(s,i){var X=px(i),waiting=q[i]||0,col=i>1?gate:acc,h=hot[i];hot[i]=Math.max(0,h-dt*1.800);
var lift=still?0:h*4,top=Y-T/2-lift;
x.shadowColor=col+'80';x.shadowBlur=10+h*18;x.shadowOffsetY=4;var f=x.createLinearGradient(0,top,0,top+T);f.addColorStop(0,card);f.addColorStop(1,card);x.fillStyle=f;box(X-T/2,top,T,T,15);x.fill();x.shadowBlur=0;x.shadowOffsetY=0;
x.fillStyle=col+(h>.05?'30':'14');x.fill();x.strokeStyle=col;x.lineWidth=waiting?2.500:1.500;x.stroke();
var k=(T*.5)/24;x.save();x.translate(X-12*k,top+T/2-12*k);x.scale(k,k);x.strokeStyle=col;x.lineWidth=1.800;x.lineCap='round';x.lineJoin='round';x.stroke(IC[i]);x.restore();
if(i>1)lock(X+T/2-2,top+2,gate,card,!waiting&&h>.05);
if(waiting){var label=waiting+' waiting',tw;x.font='600 11px '+bf;tw=x.measureText(label).width+18;var by=top-32+Math.sin(clock*4)*1.500;x.fillStyle=gate;box(X-tw/2,by,tw,20,10);x.fill();x.beginPath();x.moveTo(X-5,by+19);x.lineTo(X,by+25);x.lineTo(X+5,by+19);x.fill();x.fillStyle=card;x.textAlign='center';x.fillText(label,X,by+14)}
x.textAlign='center';x.fillStyle=ink;x.font='600 '+(small?13:15)+'px '+bf;x.fillText(s[0],X,Y+T/2+24);x.fillStyle=mute;x.font=(small?10:12)+'px '+bf;x.fillText(small&&i>1?"Gate":s[1],X,Y+T/2+41)});
var lead=null;dots.forEach(function(d){if(d.p<1&&(!lead||d.p<lead.p))lead=d});
var bad=failed>0,passed=bad?1:lead?Math.min(4,Math.floor(lead.p*5)+1):4,dast=dots.some(function(d){return d.p>=1&&d.p<1.600});
CK.forEach(function(el,i){var cls='chk'+(i<4?(bad&&i===1?' no':i<passed?' ok':''):(dast?' ok':''));if(el.className!==cls)el.className=cls});
if(bad){x.globalAlpha=Math.min(1,failed);x.font='600 11px '+bf;x.textAlign='center';var fw=x.measureText('Gate failed').width+18,fx=Math.max(fw/2+4,px(.42));x.fillStyle='#d9534f';box(fx-fw/2,Y-T/2-32,fw,20,10);x.fill();x.fillStyle='#fff';x.fillText('Gate failed',fx,Y-T/2-18);x.globalAlpha=1}
var n=dots.filter(function(d){return d.wait>0}).length,b=$('okall'),txt=n?'Approve '+n+' waiting':'Gates clear';if(b.textContent!==txt){b.textContent=txt;b.classList.toggle('on',!!n)}
requestAnimationFrame(draw)}
requestAnimationFrame(draw);
})();
