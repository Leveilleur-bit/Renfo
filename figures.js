/* Schémas d'exercices : petit squelette animé (position A ↔ position B). */
(function(){
const BONE='#e8dcc0', BAND='#c0392b', PROP='#7a6650', FLOOR='#4a3c2e';
const V=(x,y)=>({x,y});
const P=(a)=>Array.isArray(a)?V(a[0],a[1]):a;

function line(a,b,w,c,o){return `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="${c||BONE}" stroke-width="${w||3.2}" stroke-linecap="round"${o?` opacity="${o}"`:''}/>`}
function dot(a,r,c,o){return `<circle cx="${a.x}" cy="${a.y}" r="${r||2.2}" fill="${c||BONE}"${o?` opacity="${o}"`:''}/>`}
function q(a,c,b,t){const u=1-t;return V(u*u*a.x+2*u*t*c.x+t*t*b.x,u*u*a.y+2*u*t*c.y+t*t*b.y)}

const IV='#efe0bd', IV2='#d8c39a', OUT='#3b2718', CART='#b7c2c4', LEA='#6e4328', HOLE='#1c120c';
function seg(a,b,w,op){ // os : contour brun, ivoire, reflet
  const o=op?` opacity="${op}"`:'';const dx=b.x-a.x,dy=b.y-a.y,L=Math.hypot(dx,dy)||1,nx=-dy/L,ny=dx/L;
  return `<g${o}><line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="${OUT}" stroke-width="${w+2.2}" stroke-linecap="round"/><line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="${IV}" stroke-width="${w}" stroke-linecap="round"/><line x1="${a.x+nx*w*.22}" y1="${a.y+ny*w*.22}" x2="${b.x+nx*w*.22}" y2="${b.y+ny*w*.22}" stroke="#fff6dd" stroke-width="${w*.28}" stroke-linecap="round" opacity=".55"/></g>`}
function seg2(a,b,w,op){ // deux os parallèles (avant-bras, jambe)
  const dx=b.x-a.x,dy=b.y-a.y,L=Math.hypot(dx,dy)||1,nx=-dy/L*w*.55,ny=dx/L*w*.55;
  return seg(V(a.x+nx,a.y+ny),V(b.x+nx,b.y+ny),w*.62,op)+seg(V(a.x-nx,a.y-ny),V(b.x-nx,b.y-ny),w*.48,op)}
function knob(a,r,op,c){return `<circle cx="${a.x}" cy="${a.y}" r="${r}" fill="${c||IV}" stroke="${OUT}" stroke-width="1.1"${op?` opacity="${op}"`:''}/>`}
/* Pièces illustrées (img/sk) : [largeur, hauteur] en px ; os : [l, h, haut, bas] = centres d'articulation */
const SK='img/sk/',SKI={'h-face':[110,140],'h-prof':[123,140],'cage-p':[85,150],'cage-f':[122,150],'bassin-p':[72,90],'bassin-f':[100,74],main:[57,70],pied:[90,75],
  humerus:[42,150,11,10],avbras:[53,150,8,9],femur:[46,150,12,10],tibia:[48,150,11,5]};
const R2D=180/Math.PI;
// place une image : point d'ancrage (ax,ay) en px → A, rotation (deg), échelle, miroir
function put(n,ax,ay,A,ang,sx,sy,op){const [w,h]=SKI[n];return `<image href="${SK}${n}.webp" width="${w}" height="${h}" transform="translate(${A.x.toFixed(2)} ${A.y.toFixed(2)}) rotate(${ang.toFixed(1)}) scale(${sx.toFixed(4)} ${sy.toFixed(4)}) translate(${-ax} ${-ay})"${op?` opacity="${op}"`:''}/>`}
function xf(ax,ay,A,ang,sx,sy,px,py){const x=(px-ax)*sx,y=(py-ay)*sy,c=Math.cos(ang/R2D),s=Math.sin(ang/R2D);return V(A.x+x*c-y*s,A.y+x*s+y*c)}
function bone(n,A,B,fl,op,wsc){const [w,h,t,b]=SKI[n],L=Math.hypot(B.x-A.x,B.y-A.y)||1;const ang=Math.atan2(B.y-A.y,B.x-A.x)*R2D-90;
  return put(n,w/2,t,A,ang,(wsc||.16)*fl,L/(h-t-b),1,op)}
function headSvg(H,N,fd){
  const ux=H.x-N.x,uy=H.y-N.y,L=Math.hypot(ux,uy)||1;const ang=Math.atan2(ux/L,-uy/L)*R2D;const s=24.5/140;
  if(fd===0)return put('h-face',55,72,H,ang,s,s);
  return put('h-prof',56,72,H,ang,s*(fd<0?-1:1),s);
}
function skeleton(p){
  const g=k=>p[k]?P(p[k]):null;const dir=p.dir??1,o2=.5;
  const H=g('H'),N=g('N'),Pl=g('P'),C=p.C?P(p.C):V((N.x+Pl.x)/2,(N.y+Pl.y)/2);
  const fd=dir==='up'?1:dir==='down'?-1:dir; // sens de l'avant du corps
  const fl=fd<0?-1:1;
  const sp=(t)=>q(N,C,Pl,t);
  const tang=t=>{const a=sp(Math.max(0,t-.02)),b=sp(Math.min(1,t+.02));const L=Math.hypot(b.x-a.x,b.y-a.y)||1;return V((b.x-a.x)/L,(b.y-a.y)/L)};
  const front=t=>{const v=tang(t);return fd===0?V(1,0):fd>0?V(v.y,-v.x):V(-v.y,v.x)};
  // cage thoracique : haut de la colonne → N, bas → sp(.64)
  const cb=sp(.64),cL=Math.hypot(cb.x-N.x,cb.y-N.y)||1,cAng=Math.atan2(cb.y-N.y,cb.x-N.x)*R2D-90;
  const cs=cL/(fd===0?146:140);
  const perp=V(Math.cos(cAng/R2D),Math.sin(cAng/R2D)); // vers la droite de l'image
  // bassin
  const vt=tang(.97),pAng=Math.atan2(vt.y,vt.x)*R2D-90,ps=cs*.9;
  const side=(X,def)=>{X=g(X);if(!X)return def;return ((X.x-Pl.x)*perp.x+(X.y-Pl.y)*perp.y)>=0?1:-1};
  const hip=k=>fd===0?V(Pl.x+perp.x*27*ps*side(k,1),Pl.y+perp.y*27*ps*side(k,1)):Pl;
  const shoulder=e=>{if(fd===0){const d=side(e,1)*54*cs;return V(N.x+perp.x*d+(cb.x-N.x)*.1,N.y+perp.y*d+(cb.y-N.y)*.1)}const a=sp(.08),f=front(.08);return V(a.x+f.x*3,a.y+f.y*3)};
  let s='';
  const arm=(E,Wk,op)=>{const e=g(E),w=g(Wk);if(!e||!w)return '';const sh=shoulder(E);
    const d=Math.atan2(w.y-e.y,w.x-e.x)*R2D+90;
    return bone('humerus',sh,e,fl,op,.15)+bone('avbras',e,w,fl,op,.15)+put('main',28,66,w,d,.13*fl,.13,op)};
  const leg=(K,F,T,op)=>{const k=g(K),f=g(F);if(!k||!f)return '';let r=bone('femur',hip(K),k,fl,op,.17)+bone('tibia',k,f,fl,op,.165);
    const tt=g(T)||(fd===0?null:V(f.x+fd*7,f.y));
    if(tt){const ff=tt.x<f.x?-1:1;const a=Math.atan2(tt.y-f.y,tt.x-f.x)*R2D+(ff<0?180:0);r+=put('pied',24,54,f,a,.165*ff,.165,op)}
    else r+=`<ellipse cx="${f.x}" cy="${f.y-.5}" rx="3.2" ry="2.4" fill="${IV}" stroke="${OUT}" stroke-width="1"${op?` opacity="${op}"`:''}/>`;
    return r};
  // côté éloigné (estompé)
  s+=arm('E2','W2',o2)+leg('K2','F2','T2',o2);
  // colonne lombaire → sacrum
  const sac=fd===0?xf(50,13,Pl,pAng,ps,ps,50,13):xf(42,57,Pl,pAng,ps*fl,ps,15,27);
  {const a=sp(.6),c=sp(.8);const d=`M${a.x} ${a.y} Q${c.x} ${c.y} ${sac.x} ${sac.y}`;
   s+=`<path d="${d}" fill="none" stroke="${OUT}" stroke-width="5.4" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${IV}" stroke-width="3.4" stroke-dasharray="2.4 1"/>`}
  // bassin puis cage
  s+=fd===0?put('bassin-f',50,45,Pl,pAng,ps,ps):put('bassin-p',42,57,Pl,pAng,ps*fl,ps);
  s+=fd===0?put('cage-f',61,2,N,cAng,cs,cs):put('cage-p',35,5,N,cAng,cs*fl,cs);
  // côté proche
  s+=leg('K','F','T')+arm('E','W');
  // crâne
  s+=headSvg(H,N,fd);
  // élastique
  (p.band||[]).forEach(([a,b])=>{a=typeof a==='string'?g(a):P(a);b=typeof b==='string'?g(b):P(b);s+=line(a,b,2,BAND)});
  (p.loop||[]).forEach(([a,b])=>{a=g(a);b=g(b);s+=`<ellipse cx="${(a.x+b.x)/2}" cy="${(a.y+b.y)/2}" rx="${Math.abs(a.x-b.x)/2+3}" ry="${Math.abs(a.y-b.y)/2+3}" fill="none" stroke="${BAND}" stroke-width="2"/>`});
  return s;
}

/* Décors */
const floor=(y=110)=>line(V(8,y),V(192,y),1.5,FLOOR);
const mat=`<rect x="14" y="108" width="172" height="4" rx="2" fill="#3a2d22"/>`;
const chair=(h=76)=>`<g stroke="${PROP}" stroke-width="2.5" stroke-linecap="round" fill="none"><line x1="68" y1="${h}" x2="96" y2="${h}"/><line x1="68" y1="${h}" x2="68" y2="${h-34}"/><line x1="70" y1="${h}" x2="70" y2="110"/><line x1="94" y1="${h}" x2="94" y2="110"/></g>`;
const wall=(x=66)=>`<rect x="${x-8}" y="6" width="8" height="104" fill="#2c231b"/>`+line(V(x,6),V(x,110),1.5,PROP);
const post=(x,y)=>`<rect x="${x-3}" y="${y-4}" width="6" height="${110-y+4}" fill="#3a2d22"/>`+dot(V(x,y),3,PROP);
const treadmill=`<g fill="none" stroke="${PROP}" stroke-width="2.5" stroke-linecap="round"><rect x="40" y="110" width="120" height="7" rx="3.5"/><line x1="152" y1="110" x2="160" y2="56"/><line x1="160" y1="56" x2="140" y2="58"/></g>`;
const rower=`<g fill="none" stroke="${PROP}" stroke-width="2.5" stroke-linecap="round"><line x1="22" y1="104" x2="178" y2="104"/><line x1="40" y1="104" x2="40" y2="112"/><line x1="170" y1="104" x2="170" y2="112"/><line x1="150" y1="104" x2="156" y2="86"/><circle cx="170" cy="84" r="13"/></g>`;
const towel=(x,y)=>`<circle cx="${x}" cy="${y}" r="4.5" fill="#6d5a8a"/>`;
const arrow=(a,b)=>{a=P(a);b=P(b);const dx=b.x-a.x,dy=b.y-a.y,L=Math.hypot(dx,dy),ux=dx/L,uy=dy/L;const h1=V(b.x-ux*6-uy*4,b.y-uy*6+ux*4),h2=V(b.x-ux*6+uy*4,b.y-uy*6-ux*4);
  return `<g stroke="var(--gold,#c9a24a)" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".85"><path d="M${a.x} ${a.y} L${b.x} ${b.y}" stroke-dasharray="3 3"/><path d="M${h1.x} ${h1.y} L${b.x} ${b.y} L${h2.x} ${h2.y}"/></g>`};
const clock=`<g transform="translate(176 18)" stroke="var(--gold,#c9a24a)" fill="none" stroke-width="1.6"><circle r="8"/><path d="M0 -4 V0 L3 2"/></g>`;

/* Postures types */
const lyingBack={H:[28,100],N:[40,103],P:[76,103],dir:'up'};
const quad={H:[46,58],N:[58,64],P:[112,64],E:[58,86],W:[58,107],E2:[60,86],W2:[60,107],K:[114,107],F:[142,107],K2:[116,107],F2:[144,107],dir:-1};
const stand={H:[100,20],N:[100,30],P:[100,63],E:[100,49],W:[101,66],E2:[100,49],W2:[99,66],K:[101,86],F:[101,108],K2:[99,86],F2:[99,108],T:[109,108],T2:[107,108],dir:1};
const M=(base,ch)=>Object.assign({},base,ch);

const FIG={
  tapis:{props:treadmill,a:M(stand,{H:[92,20],N:[92,30],P:[92,63],K:[99,86],F:[106,108],T:[114,108],K2:[87,87],F2:[78,106],T2:[85,108],E:[86,47],W:[84,62],E2:[98,47],W2:[104,61]}),
         b:M(stand,{H:[92,20],N:[92,30],P:[92,63],K2:[99,86],F2:[106,108],T2:[114,108],K:[87,87],F:[78,106],T:[85,108],E2:[86,47],W2:[84,62],E:[98,47],W:[104,61]})},
  rameur:{props:rower,a:{H:[121,46],N:[115,56],P:[100,96],K:[124,74],F:[150,98],K2:[126,75],F2:[152,99],E:[132,66],W:[150,76],E2:[134,67],W2:[150,77],dir:1,band:[['W',[160,84]]]},
          b:{H:[66,49],N:[71,58],P:[78,96],K:[114,93],F:[150,98],K2:[116,94],F2:[152,99],E:[62,80],W:[88,72],E2:[64,81],W2:[88,73],dir:1,band:[['W',[160,84]]]},arrow:[[95,112],[70,112]]},
  quadset:{props:mat+towel(98,104),a:{H:[58,60],N:[60,70],P:[64,102],E:[52,86],W:[46,106],E2:[54,86],W2:[48,106],K:[98,99],F:[134,103],T:[136,95],K2:[98,103],F2:[134,105],dir:1},
           b:{H:[58,60],N:[60,70],P:[64,102],E:[52,86],W:[46,106],E2:[54,86],W2:[48,106],K:[98,101],F:[134,99],T:[137,91],K2:[98,103],F2:[134,105],dir:1},arrow:[[98,86],[98,95]],hold:1},
  slr:{props:mat,a:M(lyingBack,{E:[56,105],W:[72,106],K:[102,103],F:[128,104],T:[131,97],K2:[96,84],F2:[110,106]}),
       b:M(lyingBack,{E:[56,105],W:[72,106],K:[99,90],F:[121,77],T:[127,72],K2:[96,84],F2:[110,106]}),arrow:[[134,100],[130,80]]},
  heelslide:{props:mat,a:M(lyingBack,{E:[56,105],W:[72,106],K:[102,103],F:[128,104],T:[131,97],K2:[102,105],F2:[128,106]}),
             b:M(lyingBack,{E:[56,105],W:[72,106],K:[94,82],F:[106,104],T:[113,103],K2:[102,105],F2:[128,106]}),arrow:[[128,112],[108,112]]},
  pont:{props:mat,a:M(lyingBack,{E:[56,105],W:[72,106],K:[100,82],F:[116,106],T:[123,106],K2:[102,83],F2:[118,107]}),
        b:M(lyingBack,{P:[80,84],C:[60,92],E:[56,105],W:[72,106],K:[104,80],F:[116,106],T:[123,106],K2:[106,81],F2:[118,107]}),arrow:[[62,96],[66,84]]},
  clam:{props:mat,a:{H:[26,94],N:[40,100],P:[78,102],E:[30,104],W:[22,98],K:[96,98],F:[112,104],K2:[96,104],F2:[112,106],dir:0,band:[['K','K2']]},
        b:{H:[26,94],N:[40,100],P:[78,102],E:[30,104],W:[22,98],K:[92,80],F:[112,103],K2:[96,104],F2:[112,106],dir:0,band:[['K','K2']]},arrow:[[104,96],[100,80]]},
  abd:{props:mat,a:{H:[26,94],N:[40,100],P:[78,102],E:[30,104],W:[22,98],K:[104,101],F:[130,101],T:[134,97],K2:[104,104],F2:[130,106],dir:0},
       b:{H:[26,94],N:[40,100],P:[78,102],E:[30,104],W:[22,98],K:[102,90],F:[126,78],T:[131,75],K2:[104,104],F2:[130,106],dir:0},arrow:[[138,96],[134,78]]},
  squat:{props:chair(76),a:{H:[95,38],N:[91,47],P:[84,74],E:[101,58],W:[92,54],E2:[100,58],W2:[91,54],K:[109,79],F:[110,108],T:[118,108],K2:[107,80],F2:[108,108],T2:[116,108],dir:1},
         b:{H:[104,20],N:[103,30],P:[101,63],E:[110,42],W:[101,40],E2:[109,42],W2:[100,40],K:[104,86],F:[110,108],T:[118,108],K2:[102,86],F2:[108,108],T2:[116,108],dir:1},arrow:[[124,78],[124,58]]},
  tke:{props:post(34,86),a:M(stand,{H:[97,22],N:[97,32],P:[95,65],K:[110,86],F:[100,108],T:[108,108],band:[[[34,86],'K']]}),
       b:M(stand,{band:[[[34,86],'K']]}),arrow:[[116,86],[107,86]]},
  lateral:{props:'',a:{H:[100,22],N:[100,32],P:[100,64],E:[90,48],W:[88,64],E2:[110,48],W2:[112,64],K:[110,84],F:[112,108],K2:[90,84],F2:[88,108],dir:0,loop:[['K2','K']]},
           b:{H:[108,22],N:[108,32],P:[108,64],E:[98,48],W:[96,64],E2:[118,48],W2:[120,64],K:[124,84],F:[132,108],K2:[98,84],F2:[92,108],dir:0,loop:[['K2','K']]},arrow:[[120,112],[148,112]]},
  mollet:{props:wall(150),a:M(stand,{W:[118,52],E:[110,48],W2:[118,54],E2:[110,49]}),
          b:M(stand,{H:[100,13],N:[100,23],P:[100,56],E:[110,42],W:[118,46],E2:[110,43],W2:[118,48],K:[101,79],F:[101,101],T:[108,108],K2:[99,79],F2:[99,101],T2:[106,108]}),arrow:[[86,104],[86,92]]},
  mur:{props:wall(66),a:{H:[74,20],N:[73,30],P:[72,63],E:[74,48],W:[76,64],K:[76,86],F:[80,108],T:[88,108],K2:[74,86],F2:[78,108],dir:1},
       b:{H:[74,34],N:[73,44],P:[73,76],E:[76,62],W:[80,76],K:[99,88],F:[102,108],T:[110,108],K2:[97,89],F2:[100,108],dir:1},hold:1},
  equilibre:{props:'',a:M(stand,{K2:[94,84],F2:[86,98],T2:[92,100],E:[90,52],W:[86,66],E2:[110,52],W2:[114,66]}),
             b:M(stand,{K2:[94,84],F2:[86,98],T2:[92,100],E:[88,50],W:[80,58],E2:[112,50],W2:[120,58]}),hold:1},
  deadbug:{props:mat,a:M(lyingBack,{E:[42,82],W:[44,62],E2:[44,82],W2:[46,62],K:[78,76],F:[102,76],T:[104,70],K2:[80,77],F2:[104,77]}),
           b:M(lyingBack,{E:[26,90],W:[10,96],E2:[44,82],W2:[46,62],K:[78,76],F:[102,76],T:[104,70],K2:[104,92],F2:[130,100]}),arrow:[[30,70],[14,86]]},
  rowing:{props:post(176,52),a:M(stand,{E:[118,46],W:[138,50],E2:[117,47],W2:[137,51],band:[['W',[176,52]]]}),
          b:M(stand,{E:[86,54],W:[106,50],E2:[87,55],W2:[107,51],band:[['W',[176,52]]]}),arrow:[[140,40],[110,40]]},
  pullapart:{props:'',a:{H:[100,22],N:[100,32],P:[100,64],E:[92,44],W:[96,46],E2:[108,44],W2:[104,46],K:[106,86],F:[108,108],K2:[94,86],F2:[92,108],dir:0,band:[['W','W2']]},
             b:{H:[100,22],N:[100,32],P:[100,64],E:[78,40],W:[58,42],E2:[122,40],W2:[142,42],K:[106,86],F:[108,108],K2:[94,86],F2:[92,108],dir:0,band:[['W','W2']]},arrow:[[90,26],[62,26]]},
  pallof:{props:post(40,48),a:M(stand,{E:[110,52],W:[104,46],E2:[109,53],W2:[103,47],band:[['W',[40,48]]]}),
          b:M(stand,{E:[120,46],W:[138,46],E2:[119,47],W2:[137,47],band:[['W',[40,48]]]}),arrow:[[110,32],[136,32]]},
  superman:{props:mat,a:{H:[28,100],N:[40,104],P:[78,104],E:[22,106],W:[6,106],E2:[24,106],W2:[8,106],K:[104,106],F:[130,106],K2:[104,106],F2:[130,106],dir:'down'},
            b:{H:[28,98],N:[40,103],P:[78,104],E:[22,98],W:[6,92],E2:[24,106],W2:[8,106],K:[104,106],F:[130,106],K2:[104,102],F2:[130,94],dir:'down'},arrow:[[140,104],[140,92]]},
  hinge:{props:'',a:M(stand,{band:[[[101,108],'W']]}),
         b:{H:[134,42],N:[126,46],P:[96,62],E:[124,64],W:[122,80],E2:[123,64],W2:[121,80],K:[102,85],F:[101,108],T:[109,108],K2:[100,85],F2:[99,108],T2:[107,108],dir:1,band:[[[101,108],'W']]},arrow:[[134,30],[148,40]]},
};

/* --- étirements --- */
Object.assign(FIG,{
  etMollet:{props:wall(156),a:{H:[136,30],N:[130,38],P:[108,66],E:[142,44],W:[154,46],E2:[141,45],W2:[154,48],K:[126,86],F:[130,108],T:[138,108],K2:[92,88],F2:[78,107],T2:[86,108],dir:1},
            b:{H:[139,31],N:[133,39],P:[112,66],E:[144,45],W:[154,46],E2:[143,46],W2:[154,48],K:[129,86],F:[130,108],T:[138,108],K2:[94,88],F2:[78,107],T2:[86,108],dir:1},hold:1},
  etIschio:{props:mat,a:M(lyingBack,{E:[52,88],W:[70,80],E2:[53,89],W2:[71,81],K:[94,82],F:[106,60],T:[112,57],K2:[98,84],F2:[112,106],band:[['W','F']]}),
            b:M(lyingBack,{E:[50,86],W:[66,74],E2:[51,87],W2:[67,75],K:[88,78],F:[96,54],T:[102,50],K2:[98,84],F2:[112,106],band:[['W','F']]}),hold:1},
  etPsoas:{props:'',a:{H:[103,22],N:[103,32],P:[102,64],E:[96,50],W:[100,64],E2:[109,50],W2:[106,64],K:[118,86],F:[124,108],T:[132,108],K2:[88,87],F2:[74,106],T2:[82,108],dir:1},
           b:{H:[105,23],N:[105,33],P:[106,66],E:[98,51],W:[103,65],E2:[111,51],W2:[109,65],K:[121,87],F:[124,108],T:[132,108],K2:[90,88],F2:[74,106],T2:[82,108],dir:1},arrow:[[96,76],[108,76]],hold:1},
  genouPoitrine:{props:mat,a:M(lyingBack,{E:[54,92],W:[70,84],K:[82,78],F:[100,80],K2:[98,84],F2:[112,106]}),
                 b:M(lyingBack,{E:[52,90],W:[66,80],K:[72,74],F:[92,74],K2:[98,84],F2:[112,106]}),arrow:[[92,66],[76,64]],hold:1},
  rotation:{props:mat,a:M(lyingBack,{E:[56,105],W:[72,106],K:[98,80],F:[112,106],K2:[100,81],F2:[114,107]}),
            b:M(lyingBack,{E:[56,105],W:[72,106],K:[102,98],F:[114,106],K2:[104,95],F2:[116,104]}),arrow:[[110,74],[112,92]],hold:1},
  decharge:{props:mat+`<g stroke="#7a6650" stroke-width="2.5" stroke-linecap="round" fill="none"><line x1="104" y1="82" x2="136" y2="82"/><line x1="136" y1="82" x2="136" y2="48"/><line x1="106" y1="82" x2="106" y2="110"/><line x1="134" y1="82" x2="134" y2="110"/></g>`,
            a:M(lyingBack,{E:[56,105],W:[72,106],K:[84,80],F:[124,79],K2:[86,81],F2:[126,80]}),hold:1},
  pectoraux:{props:`<rect x="116" y="8" width="7" height="102" fill="#2c231b"/>`,a:{H:[100,22],N:[100,32],P:[99,64],E:[118,32],W:[118,14],E2:[96,50],W2:[96,64],K:[110,86],F:[114,108],T:[122,108],K2:[92,87],F2:[86,108],T2:[94,108],dir:1},
             b:{H:[106,23],N:[104,33],P:[101,64],E:[118,32],W:[118,14],E2:[100,50],W2:[100,64],K:[112,86],F:[114,108],T:[122,108],K2:[93,87],F2:[86,108],T2:[94,108],dir:1},arrow:[[90,40],[104,40]],hold:1},
  hautDos:{props:'',a:M(stand,{E:[114,44],W:[128,46],E2:[113,45],W2:[127,47]}),
           b:M(stand,{H:[108,28],N:[103,36],C:[90,48],E:[116,48],W:[132,50],E2:[115,49],W2:[131,51],K:[103,86],K2:[101,86]}),arrow:[[86,30],[80,44]],hold:1},
  lateralDos:{props:'',a:{H:[100,24],N:[100,34],P:[100,64],E2:[90,50],W2:[88,64],E:[112,20],W:[110,6],K:[106,86],F:[108,108],K2:[94,86],F2:[92,108],dir:0},
              b:{H:[90,26],N:[94,35],C:[98,48],P:[100,64],E2:[92,52],W2:[90,66],E:[96,16],W:[80,8],K:[106,86],F:[108,108],K2:[94,86],F2:[92,108],dir:0},arrow:[[118,14],[96,4]],hold:1},
  bascule:{props:mat,a:M(lyingBack,{C:[58,96],E:[56,105],W:[72,106],K:[100,82],F:[116,106],T:[123,106],K2:[102,83],F2:[118,107]}),
           b:M(lyingBack,{C:[58,106],E:[56,105],W:[72,106],K:[100,82],F:[116,106],T:[123,106],K2:[102,83],F2:[118,107]}),arrow:[[58,86],[58,96]]},
});

const table=`<g stroke="#7a6650" stroke-width="2.5" stroke-linecap="round" fill="none"><line x1="132" y1="62" x2="186" y2="62"/><line x1="138" y1="62" x2="138" y2="110"/><line x1="180" y1="62" x2="180" y2="110"/></g>`;
Object.assign(FIG,{
  chat:{props:'',a:{H:[124,40],N:[117,46],C:[96,40],P:[94,66],E:[116,62],W:[110,76],E2:[115,63],W2:[109,77],K:[106,86],F:[100,108],T:[108,108],K2:[104,86],F2:[98,108],T2:[106,108],dir:1},
        b:{H:[126,34],N:[118,42],C:[110,58],P:[94,64],E:[116,60],W:[110,76],E2:[115,61],W2:[109,77],K:[106,86],F:[100,108],T:[108,108],K2:[104,86],F2:[98,108],T2:[106,108],dir:1},arrow:[[104,30],[104,40]]},
  birddog:{props:table,a:{H:[130,38],N:[122,44],P:[96,64],E:[128,54],W:[136,62],E2:[127,55],W2:[135,62],K:[99,86],F:[100,108],T:[108,108],K2:[97,86],F2:[98,108],T2:[106,108],dir:1},
           b:{H:[130,38],N:[122,44],P:[96,64],E:[140,38],W:[158,32],E2:[127,55],W2:[135,62],K:[99,86],F:[100,108],T:[108,108],K2:[76,68],F2:[54,64],dir:1},arrow:[[70,52],[50,50]]},
  planche:{props:table,a:{H:[132,46],N:[124,54],P:[84,80],E:[128,62],W:[146,62],E2:[129,62],W2:[147,62],K:[62,94],F:[42,108],T:[48,108],K2:[63,94],F2:[43,108],dir:1},hold:1},
  lat:{props:wall(152),a:{H:[136,22],N:[130,30],P:[104,70],E:[146,34],W:[150,16],E2:[124,50],W2:[110,62],K:[86,88],F:[70,108],K2:[87,88],F2:[71,108],dir:0},
       b:{H:[134,22],N:[128,30],P:[98,62],E:[146,34],W:[150,16],E2:[118,46],W2:[104,58],K:[84,86],F:[70,108],K2:[85,86],F2:[71,108],dir:0},arrow:[[108,80],[100,70]],hold:1},
  etAdduct:{props:mat,a:{H:[100,58],N:[100,68],P:[100,100],E:[90,84],W:[94,102],E2:[110,84],W2:[106,102],K:[70,104],F:[42,106],K2:[130,104],F2:[158,106],dir:0},
            b:{H:[100,68],N:[100,76],P:[100,100],E:[86,88],W:[86,104],E2:[114,88],W2:[114,104],K:[70,104],F:[42,106],K2:[130,104],F2:[158,106],dir:0},arrow:[[124,62],[118,74]],hold:1},
});

/* --- coach global --- */
const stepBox=`<rect x="110" y="92" width="60" height="18" fill="#3a2d22" stroke="#7a6650" stroke-width="2"/>`;
Object.assign(FIG,{
  stepUp:{props:stepBox,a:{H:[104,20],N:[103,30],P:[102,62],E:[102,48],W:[103,64],E2:[101,48],W2:[100,64],K:[124,74],F:[128,92],T:[136,92],K2:[100,86],F2:[98,108],T2:[106,108],dir:1},
          b:{H:[126,8],N:[125,17],P:[124,48],E:[124,32],W:[125,48],E2:[123,32],W2:[122,48],K:[127,70],F:[128,92],T:[136,92],K2:[122,70],F2:[120,92],T2:[128,92],dir:1},arrow:[[96,40],[112,22]]},
  pompesInc:{props:table,a:{H:[130,36],N:[122,44],P:[88,74],E:[130,54],W:[138,62],E2:[129,55],W2:[137,62],K:[70,90],F:[52,108],T:[58,108],K2:[71,90],F2:[53,108],dir:1},
             b:{H:[138,46],N:[130,54],P:[92,80],E:[124,46],W:[138,62],E2:[123,47],W2:[137,62],K:[72,94],F:[52,108],T:[58,108],K2:[73,94],F2:[53,108],dir:1},arrow:[[150,30],[150,44]]},
  devEpaules:{props:'',a:{H:[100,20],N:[100,30],P:[100,63],E:[84,44],W:[86,30],E2:[116,44],W2:[114,30],K:[94,86],F:[92,108],K2:[106,86],F2:[108,108],dir:0,band:[['F','W'],['F2','W2']]},
              b:{H:[100,20],N:[100,30],P:[100,63],E:[88,16],W:[92,4],E2:[112,16],W2:[108,4],K:[94,86],F:[92,108],K2:[106,86],F2:[108,108],dir:0,band:[['F','W'],['F2','W2']]},arrow:[[70,40],[70,14]]},
  curl:{props:'',a:M(stand,{E:[101,49],W:[103,66],band:[[[101,108],'W']]}),b:M(stand,{E:[101,49],W:[114,38],band:[[[101,108],'W']]}),arrow:[[124,62],[124,42]]},
  triceps:{props:`<rect x="128" y="4" width="8" height="106" fill="#2c231b"/>`,a:M(stand,{E:[100,50],W:[114,44],E2:[99,50],W2:[113,45],band:[[[130,8],'W']]}),b:M(stand,{E:[100,50],W:[108,68],E2:[99,50],W2:[107,69],band:[[[130,8],'W']]}),arrow:[[120,50],[118,66]]},
  facePull:{props:post(176,30),a:M(stand,{E:[118,34],W:[138,32],E2:[117,35],W2:[137,33],band:[['W',[176,30]]]}),b:M(stand,{E:[90,28],W:[108,22],E2:[91,29],W2:[109,23],band:[['W',[176,30]]]}),arrow:[[140,20],[114,16]]},
  pressePec:{props:'',a:M(stand,{E:[90,46],W:[108,40],E2:[91,47],W2:[109,41],band:[[[92,36],'W']]}),b:M(stand,{E:[118,38],W:[138,38],E2:[117,39],W2:[137,39],band:[[[92,36],'W']]}),arrow:[[112,28],[138,28]]},
});
FIG.tapisInc={props:`<g transform="rotate(-5 100 110)">${treadmill}</g>`,a:FIG.tapis.a,b:FIG.tapis.b,tilt:-5};
FIG.rameurInt=FIG.rameur;FIG.rameurFort=FIG.rameur;FIG.rameurCalme=FIG.rameur;

/* Mouvement continu : interpolation des articulations entre A et B (angles et longueurs) */
const CHAINS=[['P','N'],['N','H'],['N','E'],['E','W'],['N','E2'],['E2','W2'],['P','K'],['K','F'],['F','T'],['P','K2'],['K2','F2'],['F2','T2']];
function lerpPose(a,b,t){
  if(t<=0)return a;if(t>=1)return b;
  const L=(x,y)=>x+(y-x)*t,o=Object.assign({},t<.5?a:b),pa=P(a.P),pb=P(b.P);o.P=[L(pa.x,pb.x),L(pa.y,pb.y)];
  for(const [par,ch] of CHAINS){const A=a[ch]&&a[par]?P(a[ch]):null,B=b[ch]&&b[par]?P(b[ch]):null;if(!o[par]||(!A&&!B)){if(!A||!B)delete o[ch];continue}
    const op=P(o[par]);let va,vb;
    if(A){const q0=P(a[par]);va=V(A.x-q0.x,A.y-q0.y)}if(B){const q1=P(b[par]);vb=V(B.x-q1.x,B.y-q1.y)}
    va=va||vb;vb=vb||va;
    const aa=Math.atan2(va.y,va.x);let d=Math.atan2(vb.y,vb.x)-aa;d=Math.atan2(Math.sin(d),Math.cos(d));
    const an=aa+d*t,ln=L(Math.hypot(va.x,va.y),Math.hypot(vb.x,vb.y));o[ch]=[op.x+Math.cos(an)*ln,op.y+Math.sin(an)*ln]}
  if(a.C||b.C){const mid=p=>{const n=P(p.N),q=P(p.P);return V((n.x+q.x)/2,(n.y+q.y)/2)};const off=p=>{const m=mid(p),c=p.C?P(p.C):m;return V(c.x-m.x,c.y-m.y)};
    const fa=off(a),fb=off(b),m=mid(o);o.C=[m.x+L(fa.x,fb.x),m.y+L(fa.y,fb.y)]}
  if(a.band&&b.band&&a.band.length===b.band.length)o.band=a.band.map((pr,i)=>pr.map((e,j)=>{const f=b.band[i][j];return Array.isArray(e)&&Array.isArray(f)?[L(e[0],f[0]),L(e[1],f[1])]:(t<.5?e:f)}));
  return o;
}
const ease=x=>x*x*(3-2*x);
function phase(u){return u<.2?0:u<.5?ease((u-.2)/.3):u<.7?1:ease(1-(u-.7)/.3)}
const CYCLE=4200,live=new Set(),tpl=document.createElement('template');
const reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
const io='IntersectionObserver' in window?new IntersectionObserver(es=>es.forEach(e=>e.isIntersecting?live.add(e.target):live.delete(e.target))):null;
function patch(g,s){
  tpl.innerHTML=`<svg xmlns="http://www.w3.org/2000/svg">${s}</svg>`;const src=tpl.content.firstChild;
  const a=g.children,b=src.children;
  if(a.length!==b.length){g.innerHTML=s;return}
  for(let i=0;i<a.length;i++){const x=a[i],y=b[i];if(x.tagName!==y.tagName){g.innerHTML=s;return}
    for(const at of y.attributes)if(x.getAttribute(at.name)!==at.value)x.setAttribute(at.name,at.value);
    if(y.children.length){if(x.children.length!==y.children.length){g.innerHTML=s;return}patchKids(x,y)}}
}
function patchKids(x,y){for(let i=0;i<y.children.length;i++){const p=x.children[i],q=y.children[i];for(const at of q.attributes)if(p.getAttribute(at.name)!==at.value)p.setAttribute(at.name,at.value)}}
let lastT=0;
function frame(now){
  requestAnimationFrame(frame);
  if(now-lastT<33||document.hidden||!live.size)return;lastT=now;
  for(const svg of live){if(!svg.isConnected){live.delete(svg);continue}
    const f=FIG[svg.dataset.fig];if(!f||!f.b)continue;const g=svg.querySelector('g.sk');if(!g)continue;
    const t=phase(((now+(+svg.dataset.off||0))%CYCLE)/CYCLE);
    if(Math.abs(t-(svg._t??-1))<.004)continue;svg._t=t;
    try{patch(g,skeleton(lerpPose(f.a,f.b,t)))}catch(e){live.delete(svg)}}
}
if(!reduce&&io){setInterval(()=>{document.querySelectorAll('svg.fig[data-fig]:not([data-on])').forEach(s=>{s.setAttribute('data-on','');io.observe(s)})},500);requestAnimationFrame(frame)}

let uid=0;
window.figureSVG=function(id,opts){
  const f=FIG[id];if(!f)return '';uid++;
  const tilt=f.tilt?` transform="rotate(${f.tilt} 100 110)"`:'';
  return `<svg class="fig"${f.b?` data-fig="${id}" data-off="${(uid*937)%CYCLE}"`:''} viewBox="0 0 200 122" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  ${floor()}${f.props||''}
  <g${tilt}><g class="sk">${skeleton(f.a)}</g></g>
  ${f.arrow?arrow(...f.arrow):''}${f.hold?clock:''}</svg>`;
};
window.figurePose=(id,t)=>{const f=FIG[id];return f?skeleton(f.b?lerpPose(f.a,f.b,t):f.a):''};
/* ---- Mobilité & détente ---- */
const seated={H:[81,30],N:[80,40],P:[78,73],E:[84,56],W:[96,70],E2:[83,57],W2:[95,71],K:[104,74],F:[106,106],T:[114,106],K2:[102,75],F2:[104,107],T2:[112,107],dir:1};
const lyingKnees=M(lyingBack,{E:[56,105],W:[72,106],K:[100,82],F:[116,106],T:[123,106],K2:[102,83],F2:[118,107]});
Object.assign(FIG,{
  hipCercle:{props:wall(150),a:M(stand,{E:[116,46],W:[140,50],E2:[115,47],W2:[139,51],K:[118,72],F:[112,94],T:[120,94]}),b:M(stand,{E:[116,46],W:[140,50],E2:[115,47],W2:[139,51],K:[110,80],F:[98,100],T:[104,104]}),arrow:[[124,64],[112,80]]},
  hipBalancier:{props:wall(150),a:M(stand,{E:[116,46],W:[140,50],E2:[115,47],W2:[139,51],K:[110,84],F:[124,102],T:[131,99]}),b:M(stand,{E:[116,46],W:[140,50],E2:[115,47],W2:[139,51],K:[94,85],F:[82,104],T:[89,106]}),arrow:[[86,96],[128,94]]},
  piriforme:{props:mat,a:M(lyingKnees,{K2:[98,80],F2:[112,104],K:[104,74],F:[96,82],T:[93,76],E:[66,96],W:[92,86]}),b:M(lyingKnees,{K2:[92,74],F2:[106,96],K:[98,68],F:[90,78],T:[87,72],E:[64,92],W:[86,80]}),hold:1},
  chevCercle:{props:chair(76),a:M(seated,{K:[106,72],F:[124,88],T:[131,82]}),b:M(seated,{K:[106,72],F:[124,88],T:[128,95]}),arrow:[[138,80],[136,96]]},
  alphabetPied:{props:chair(76),a:M(seated,{K:[106,72],F:[124,88],T:[131,84]}),b:M(seated,{K:[106,72],F:[125,87],T:[133,88]}),arrow:[[136,76],[142,92]]},
  genouMur:{props:wall(156),a:{H:[112,22],N:[112,32],P:[108,64],E:[124,44],W:[146,50],E2:[123,45],W2:[145,51],K:[128,86],F:[132,108],T:[140,108],K2:[96,86],F2:[86,108],T2:[94,108],dir:1},b:{H:[116,22],N:[116,32],P:[112,66],E:[128,44],W:[148,50],E2:[127,45],W2:[147,51],K:[140,88],F:[132,108],T:[140,108],K2:[98,88],F2:[86,108],T2:[94,108],dir:1},arrow:[[128,78],[142,80]]},
  bascTalons:{props:wall(150),a:M(stand,{E:[116,46],W:[140,50],E2:[115,47],W2:[139,51],H:[100,16],N:[100,26],P:[100,59],K:[101,82],F:[101,103],T:[109,108],K2:[99,82],F2:[99,103],T2:[107,108]}),b:M(stand,{E:[114,46],W:[140,50],E2:[113,47],W2:[139,51],H:[97,20],N:[97,30],P:[97,63],T:[108,101],T2:[106,101]})},
  basculeDebout:{props:wall(88),a:M(stand,{H:[98,20],N:[96,30],C:[92,46],P:[96,63],E:[98,49],W:[102,64],E2:[97,49],W2:[101,64]}),b:M(stand,{H:[98,20],N:[96,30],C:[100,46],P:[94,63],E:[98,49],W:[102,64],E2:[97,49],W2:[101,64]}),arrow:[[110,58],[110,66]]},
  horloge:{props:mat,a:M(lyingKnees,{C:[58,98]}),b:M(lyingKnees,{C:[58,104],P:[76,101]}),arrow:[[70,90],[84,90]]},
  hancheHausse:{props:'',a:{H:[100,22],N:[100,32],P:[100,64],E:[90,48],W:[88,64],E2:[110,48],W2:[112,64],K:[106,86],F:[107,108],K2:[94,86],F2:[93,108],dir:0},b:{H:[100,22],N:[100,32],P:[100,62],E:[90,48],W:[88,64],E2:[110,48],W2:[112,64],K:[107,84],F:[108,103],K2:[94,86],F2:[93,108],dir:0},arrow:[[122,104],[122,94]]},
  rotBuste:{props:chair(76),a:M(seated,{E:[90,50],W:[80,46],E2:[89,51],W2:[79,47]}),b:M(seated,{H:[79,30],E:[78,52],W:[90,46],E2:[77,53],W2:[89,47]}),arrow:[[66,40],[98,40]]},
  extThorax:{props:chair(76),a:M(seated,{E:[90,50],W:[80,46],E2:[89,51],W2:[79,47]}),b:M(seated,{H:[70,34],N:[73,43],C:[74,58],E:[84,52],W:[74,48],E2:[83,53],W2:[73,49]}),arrow:[[88,30],[70,24]]},
  inclinaison:{props:'',a:{H:[100,22],N:[100,32],P:[100,64],E:[90,48],W:[88,64],E2:[110,48],W2:[112,64],K:[106,86],F:[108,108],K2:[94,86],F2:[92,108],dir:0},b:{H:[88,26],N:[93,35],C:[98,50],P:[100,64],E:[84,52],W:[86,70],E2:[104,46],W2:[108,60],K:[106,86],F:[108,108],K2:[94,86],F2:[92,108],dir:0},arrow:[[112,22],[94,18]]},
  epaulesCercles:{props:'',a:M(stand,{E:[102,48],W:[104,65],E2:[101,48],W2:[103,65]}),b:M(stand,{N:[99,28],E:[96,46],W:[98,63],E2:[95,46],W2:[97,63]}),arrow:[[114,30],[94,24]]},
  omoplates:{props:'',a:M(stand,{E:[103,49],W:[105,66],E2:[102,49],W2:[104,66]}),b:M(stand,{E:[95,49],W:[97,66],E2:[94,49],W2:[96,66]}),arrow:[[86,42],[78,44]]},
  glisseMur:{props:wall(88),a:M(stand,{H:[98,20],N:[96,30],P:[96,63],E:[94,42],W:[96,26],E2:[93,43],W2:[95,27]}),b:M(stand,{H:[98,20],N:[96,30],P:[96,63],E:[94,22],W:[95,6],E2:[93,23],W2:[94,7]}),arrow:[[108,30],[108,12]]},
  pendule:{props:table,a:{H:[130,38],N:[122,44],P:[96,64],E:[120,62],W:[119,80],E2:[128,54],W2:[136,62],K:[99,86],F:[100,108],T:[108,108],K2:[97,86],F2:[98,108],T2:[106,108],dir:1},b:{H:[130,38],N:[122,44],P:[96,64],E:[124,61],W:[130,78],E2:[128,54],W2:[136,62],K:[99,86],F:[100,108],T:[108,108],K2:[97,86],F2:[98,108],T2:[106,108],dir:1},arrow:[[112,88],[134,88]]},
  brasCroise:{props:'',a:{H:[100,22],N:[100,32],P:[100,64],E:[104,44],W:[86,40],E2:[90,48],W2:[96,44],K:[106,86],F:[108,108],K2:[94,86],F2:[92,108],dir:0},b:{H:[100,22],N:[100,32],P:[100,64],E:[100,44],W:[80,40],E2:[90,48],W2:[98,42],K:[106,86],F:[108,108],K2:[94,86],F2:[92,108],dir:0},hold:1},
  respVentre:{props:mat,a:M(lyingKnees,{E:[52,94],W:[62,96],E2:[54,96],W2:[66,98]}),b:M(lyingKnees,{C:[58,98],E:[52,92],W:[62,93],E2:[54,94],W2:[66,95]}),arrow:[[64,80],[64,70]]},
  coherence:{props:chair(76),a:M(seated,{}),b:M(seated,{H:[81,29],N:[80,39]}),hold:1},
  levres:{props:chair(76),a:M(seated,{}),b:M(seated,{H:[82,31],N:[80,41]}),arrow:[[94,30],[110,30]]},
  relaxProg:{props:mat,a:M(lyingBack,{E:[56,105],W:[72,106],E2:[56,106],W2:[72,107],K:[102,104],F:[128,104],T:[131,97],K2:[102,105],F2:[128,106],T2:[131,99]}),hold:1}
});

window.FIGURES=FIG;
})();
