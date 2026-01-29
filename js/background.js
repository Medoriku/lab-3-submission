(()=>{
const c=document.getElementById('site-bg');if(!c)return;const g=c.getContext('2d');
const cfg={s:140,tw:0.002,orbits:3,sat:3,ss:2.6,ms:1.2};
if(window.matchMedia('(prefers-reduced-motion: reduce)').matches||window.matchMedia('(max-width:600px)').matches){c.style.display='none';return}
let W=0,H=0,D= Math.max(1,devicePixelRatio||1),stars=[],orbits=[],T=0,last=0;
const R=(a,b)=>Math.random()*(b-a)+a;
function sz(){W=innerWidth;H=innerHeight;c.width=Math.floor(W*D);c.height=Math.floor(H*D);c.style.width=W+'px';c.style.height=H+'px';g.setTransform(D,0,0,D,0,0);init()}
function init(){stars=[];for(let i=0;i<cfg.s;i++)stars.push({x:R(0,W),y:R(0,H),r:R(0,cfg.ms),a:0.25+Math.random()*0.75,tw:Math.random()<0.2,vx:R(-0.003,0.003),vy:R(-0.0015,0.0015)});
orbits=[];for(let i=0;i<cfg.orbits;i++){const ry=H*(0.15+i*0.18)+R(-40,40);orbits.push({ry,amp:R(100,300),spd:R(0.00012,0.00045)*(i%2?1:-1),ph:R(0,Math.PI*2)})}}
function neb(){const lg=g.createLinearGradient(0,0,W,H);lg.addColorStop(0,'#07030a');lg.addColorStop(.4,'#12061a');lg.addColorStop(.7,'#2a0820');g.fillStyle=lg;g.fillRect(0,0,W,H);
for(let i=0;i<3;i++){const bx=W*(0.15+i*0.3+Math.sin(T*0.0003+i)*0.03),by=H*(0.25+i*0.15+Math.cos(T*0.0002+i)*0.02),br=Math.min(W,H)*(0.35-i*0.08);const rg=g.createRadialGradient(bx,by,br*0.04,bx,by,br);rg.addColorStop(0,'rgba(247,182,224,0.14)');rg.addColorStop(.4,'rgba(166,106,201,0.08)');rg.addColorStop(1,'rgba(20,10,20,0)');g.globalCompositeOperation='lighter';g.fillStyle=rg;g.beginPath();g.arc(bx,by,br,0,6.28);g.fill();g.globalCompositeOperation='source-over'}}
function starsDraw(){for(const s of stars){let a=s.a;if(s.tw&&Math.random()<cfg.tw)a=Math.min(1,a+Math.random()*0.8);g.fillStyle=`rgba(255,255,255,${a})`;g.beginPath();g.arc(s.x,s.y,s.r,0,6.28);g.fill()}}
function orbs(){g.lineWidth=1;g.strokeStyle='rgba(166,106,201,0.06)';for(let i=0;i<orbits.length;i++){const o=orbits[i];g.beginPath();for(let x=0;x<=W;x+=12){const y=o.ry+Math.sin((x/W)*6.283185+o.ph)*o.amp*0.25;if(x===0)g.moveTo(x,y);else g.lineTo(x,y)}g.stroke();for(let s=0;s<cfg.sat;s++){const prog=((T*o.spd*0.9)+s*(1/cfg.sat)+i*0.17)%1;const x=prog*W;const y=o.ry+Math.sin((x/W)*6.283185+o.ph)*o.amp*0.25;g.fillStyle='rgba(247,182,224,0.95)';g.beginPath();g.arc(x,y,cfg.ss,0,6.28);g.fill();const gr=g.createRadialGradient(x,y,0,x,y,10);gr.addColorStop(0,'rgba(247,182,224,0.14)');gr.addColorStop(1,'rgba(255,200,230,0)');g.fillStyle=gr;g.beginPath();g.arc(x,y,12,0,6.28);g.fill()}}}
function tick(now){T=now||performance.now();if(!last)last=T;const dt=Math.min(40,T-last);for(const s of stars){s.x+=s.vx*dt;s.y+=s.vy*dt;if(s.x<0)s.x+=W;if(s.x>W)s.x-=W;if(s.y<0)s.y+=H;if(s.y>H)s.y-=H}last=T;g.clearRect(0,0,W,H);neb();starsDraw();orbs();requestAnimationFrame(tick)}
sz();addEventListener('resize',sz);requestAnimationFrame(tick);
})();
