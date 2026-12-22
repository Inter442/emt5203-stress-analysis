(function(root){'use strict';
const D=root.Stress.rad;
const col={blue:'#63b7ef',green:'#83edb1',amber:'#ffbd6c',rose:'#ff7c99',muted:'#819bb1',grid:'#294357',text:'#d6eaf5'};
const f=(v,d=2)=>Math.abs(v)<1e-10?'0':Number(v).toFixed(d).replace(/\.00$/,'');
const line=(x1,y1,x2,y2,c=col.muted,w=1,dash='')=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}" ${dash?`stroke-dasharray="${dash}"`:''}/>`;
const text=(x,y,s,color=col.text,size=12,anchor='middle')=>`<text x="${x}" y="${y}" fill="${color}" font-size="${size}" text-anchor="${anchor}">${s}</text>`;
const circ=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="#0b1725" stroke-width="2"/>`;
const arrow=(x1,y1,x2,y2,c,width=2)=>{const a=Math.atan2(y2-y1,x2-x1),l=9;return line(x1,y1,x2,y2,c,width)+`<path d="M${x2} ${y2} L${x2-l*Math.cos(a-.5)} ${y2-l*Math.sin(a-.5)} L${x2-l*Math.cos(a+.5)} ${y2-l*Math.sin(a+.5)} Z" fill="${c}"/>`};
function mohr(s,unit='MPa',factor=1,zoom=1){
 const W=660,H=400,left=65,right=630,top=24,bottom=350,cx=(left+right)/2,cy=(top+bottom)/2;
 const extent=(s.R>1e-9?s.R*1.35:Math.max(1,Math.abs(s.avg)*0.1))/zoom;
 // keep calculated points visible at fit; when zoomed, clips to plot
 const px=v=>cx+(v-s.avg)*(bottom-top)/2/extent,py=v=>cy-v*(bottom-top)/2/extent;
 const x0=px(s.avg),y0=py(0),rr=s.R*(bottom-top)/2/extent;
 let h=`<defs><clipPath id="mohrClip"><rect x="${left}" y="${top}" width="${right-left}" height="${bottom-top}"/></clipPath></defs><rect x="${left}" y="${top}" width="${right-left}" height="${bottom-top}" rx="8" fill="#0b1929"/>`;
 const step=extent/2;for(let k=-4;k<=4;k++){const y=py(k*step),x=px(s.avg+k*step);if(y>=top&&y<=bottom)h+=line(left,y,right,y,col.grid,1,'3 5');if(x>=left&&x<=right)h+=line(x,top,x,bottom,col.grid,1,'3 5');}
 h+=`<g clip-path="url(#mohrClip)">`+line(left,y0,right,y0,'#60809b',1.5)+line(px(0),top,px(0),bottom,'#60809b',1.5);
 h+=`<circle cx="${x0}" cy="${y0}" r="${rr}" fill="none" stroke="${col.blue}" stroke-width="2.8"/>`;
 const selected=[px(s.n),py(s.shear)],orig=[px(s.x),py(s.t)];
 h+=line(x0,y0,...orig,col.blue,1.4,'5 3')+line(x0,y0,...selected,col.amber,2);
 const points=[{v:s.x,t:s.t,c:col.blue,n:'X',dx:12,dy:-11},{v:s.y,t:-s.t,c:col.blue,n:'Y',dx:12,dy:17},{v:s.s1,t:0,c:col.green,n:'σ₁',dx:12,dy:-12},{v:s.s2,t:0,c:col.green,n:'σ₂',dx:-13,dy:-12},{v:s.avg,t:s.R,c:col.rose,n:'+τmax',dx:32,dy:-10},{v:s.avg,t:-s.R,c:col.rose,n:'−τmax',dx:32,dy:16},{v:s.n,t:s.shear,c:col.amber,n:'θ',dx:0,dy:-16}];
 for(const p of points){const x=px(p.v),y=py(p.t);h+=circ(x,y,5,p.c)+text(x+p.dx,y+p.dy,p.n,p.c,11)}
 h+=circ(x0,y0,4,col.text)+`</g>`;
 h+=text(cx,386,`Normal stress σ (${unit}) →`,col.text,13)+`<text x="19" y="190" transform="rotate(-90 19 190)" text-anchor="middle" fill="${col.text}" font-size="13">Shear τ (${unit}), positive up</text>`;
 h+=text(left+1,top-7,`C = ${f(s.avg/factor,3)} ${unit}; R = ${f(s.R/factor,3)} ${unit}`,col.green,11,'start');
 h+=text(right,bottom+18,`θ = ${f(s.theta,2)}°; Mohr sweep = ${f(-2*s.theta,2)}°`,col.amber,11,'end');
 h+=text(left,bottom+18,`X (${f(s.x/factor,2)}, ${f(s.t/factor,2)})`,col.blue,10,'start');
 return h;
}
function element(s,unit='MPa',factor=1){
 // All physical arrows rendered showing signed traction components on positive faces.
 let h='';
 function plate(cx,cy,angle,x,y,t,title,level){const a=D(angle),u=[Math.cos(a),-Math.sin(a)],v=[-Math.sin(a),-Math.cos(a)];
 const P=(i,j)=>[cx+u[0]*i+v[0]*j,cy+u[1]*i+v[1]*j];
 const vertices=[P(-44,-44),P(44,-44),P(44,44),P(-44,44)].map(p=>p.join(',')).join(' ');
 let z=line(cx-78,cy,cx+78,cy,col.grid,1,'4 4')+line(cx,cy-78,cx,cy+78,col.grid,1,'4 4');
 z+=`<polygon points="${vertices}" fill="#1b3446" fill-opacity=".8" stroke="${col.green}" stroke-width="2"/>`;
 for(const face of [[1,0],[0,1],[-1,0],[0,-1]]){
  const [i,j]=face,center=P(i*44,j*44),norm=[u[0]*i+v[0]*j,u[1]*i+v[1]*j],tan=[v[0]*i+u[0]*j,v[1]*i+u[1]*j];
  // x face shear along +y, y face shear along +x; opposite faces reverse
  const sn=i!==0?x:y,st=t;
  if(Math.abs(sn)>1e-12){const sign=Math.sign(sn),p1=[center[0]-norm[0]*sign*2,center[1]-norm[1]*sign*2],p2=[center[0]+norm[0]*sign*29,center[1]+norm[1]*sign*29];z+=arrow(...p1,...p2,col.blue,2.5)}
  if(Math.abs(st)>1e-12){const shearDirection=i!==0?[v[0]*Math.sign(i),v[1]*Math.sign(i)]:[u[0]*Math.sign(j),u[1]*Math.sign(j)];const sign=Math.sign(st),start=[center[0]-shearDirection[0]*sign*17,center[1]-shearDirection[1]*sign*17],end=[center[0]+shearDirection[0]*sign*17,center[1]+shearDirection[1]*sign*17];z+=arrow(...start,...end,col.amber,2)}
 }
 z+=text(cx,cy-111,title,col.text,15)+text(cx,cy+115,`σx′ ${f(x/factor,2)}   σy′ ${f(y/factor,2)}`,col.blue,12)+text(cx,cy+134,`τx′y′ ${f(t/factor,2)} ${unit}`,col.amber,12);
 return z;
 }
 h+=`<defs><marker id="axesarrow" markerWidth="5" markerHeight="5" refX="2" refY="2" orient="auto"><path d="M0 0L4 2L0 4" fill="#8ca4b9"/></marker></defs>`;
 h+=plate(138,184,0,s.x,s.y,s.t,'ORIGINAL x–y')+plate(404,184,s.theta,s.n,s.ny,s.shear,'ROTATED x′–y′');
 h+=text(270,35,`Counterclockwise θ = ${f(s.theta,2)}°`,col.green,13);
 h+=text(270,370,'Blue: signed normal traction     •     Orange: signed shear traction',col.muted,12);
 return h;
}
function rosette(r){const ang=r.type==='rect'?[0,45,90]:[0,60,120],vals=[r.e0,r.eMid,r.eLast],cx=260,cy=183;let h='';
 for(let angle=0;angle<180;angle+=30){const a=D(angle);h+=line(cx-140*Math.cos(a),cy+140*Math.sin(a),cx+140*Math.cos(a),cy-140*Math.sin(a),col.grid,1,'4 6')}
 h+=circ(cx,cy,9,col.text);
 ang.forEach((angle,i)=>{const a=D(angle),ux=Math.cos(a),uy=-Math.sin(a),clr=[col.blue,col.amber,col.green][i];h+=line(cx-105*ux,cy-105*uy,cx+105*ux,cy+105*uy,clr,7)+line(cx-105*ux,cy-105*uy,cx+105*ux,cy+105*uy,'#0b1929',1.5,'6 5');let lx=cx+148*ux,ly=cy+148*uy; if(angle===90){lx+=25;ly-=5}h+=text(lx,ly,`ε${angle} = ${f(vals[i],2)} με`,clr,12)});
 h+=text(270,351,'Gauge orientations measured counterclockwise from +x',col.muted,11);return h;
}
function principal(r){const cx=270,cy=173;let h=line(90,cy,450,cy,col.grid,1.5,'5 5')+line(cx,23,cx,322,col.grid,1.5,'5 5')+circ(cx,cy,7,col.text);
 if(r.ep===null){h+=text(cx,65,'Isotropic in-plane strain: all axes are principal',col.green,13)}else{const a=D(r.ep),axis=(deg,c,label)=>{const a=D(deg),u=Math.cos(a),v=-Math.sin(a);h+=line(cx-129*u,cy-129*v,cx+129*u,cy+129*v,c,4)+arrow(cx,cy,cx+120*u,cy+120*v,c,3)+text(cx+145*u,cy+145*v,label,c,13)};axis(r.ep,col.green,`ε₁ ${f(r.e1,2)}`);axis(r.ep+90,col.amber,`ε₂ ${f(r.e2,2)}`);h+=text(270,348,`Principal θ₁ = ${f(r.ep,3)}°    θ₂ = ${f(r.ep2,3)}°`,col.text,12)}return h;
}
root.Visuals={mohr,element,rosette,principal};
})(window);
