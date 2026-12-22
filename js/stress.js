(function(root){'use strict';
const rad=d=>d*Math.PI/180, deg=r=>r*180/Math.PI;
function solve(x,y,t,theta=0){
 if(![x,y,t,theta].every(Number.isFinite))throw Error('Enter finite stress and angle values.');
 const avg=(x+y)/2,half=(x-y)/2,R=Math.hypot(half,t), a=rad(2*theta);
 const s1=avg+R,s2=avg-R, p=R<1e-12?null:deg(Math.atan2(2*t,x-y))/2;
 const n=avg+half*Math.cos(a)+t*Math.sin(a),shear=-half*Math.sin(a)+t*Math.cos(a);
 const ny=x+y-n, tp=R<1e-12?null:p-45;
 const abs3=Math.max(Math.abs(s1-s2),Math.abs(s1),Math.abs(s2))/2;
 if(![avg,R,s1,s2,n,shear,ny,abs3].every(Number.isFinite))throw Error('Values exceed the supported numeric range; reduce input magnitudes.');
 return {x,y,t,theta,avg,R,s1,s2,p,p2:p===null?null:p+90,shmax:R,shNormal:avg,shAngle:tp,shAngle2:tp===null?null:tp+90,n,shear,ny,abs3};
}
root.Stress={solve,rad,deg}; if(typeof module!=='undefined')module.exports=root.Stress;
})(typeof window==='undefined'?globalThis:window);
