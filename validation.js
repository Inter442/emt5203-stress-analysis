(function(root){'use strict';
const S=root.Stress||(typeof require!=='undefined'?require('./stress.js'):null);
const T=root.Strain||(typeof require!=='undefined'?require('./strain.js'):null);
const tol=1e-6;
const cases=[
 {name:'1 · Combined normal and positive shear',type:'stress',args:[80,20,30,30],input:'σx=80, σy=20, τxy=30 MPa; θ=30°'},
 {name:'2 · Zero initial shear',type:'stress',args:[100,40,0,45],input:'σx=100, σy=40, τxy=0 MPa; θ=45°'},
 {name:'3 · Rectangular rosette',type:'strain',args:['rect',500,300,100,200,0.3],input:'ε0=500, ε45=300, ε90=100 με; E=200 GPa; ν=0.30'},
 {name:'4 · Delta rosette',type:'strain',args:['delta',400,250,150,200,0.3],input:'ε0=400, ε60=250, ε120=150 με; E=200 GPa; ν=0.30'}
];
// Independent stress calculation: symmetric 2x2 characteristic polynomial,
// and traction t = [sigma]*n projected onto n and m.
function stressRef(x,y,t,angle){const trace=x+y,det=x*y-t*t,discriminant=Math.max(0,trace*trace-4*det),major=(trace+Math.sqrt(discriminant))/2,minor=(trace-Math.sqrt(discriminant))/2;
const a=angle*Math.PI/180,nx=Math.cos(a),ny=Math.sin(a),mx=-ny,my=nx;
const tx=x*nx+t*ny,ty=t*nx+y*ny;
return {avg:trace/2,R:(major-minor)/2,s1:major,s2:minor,shmax:(major-minor)/2,n:tx*nx+ty*ny,shear:tx*mx+ty*my,ny:trace-(tx*nx+ty*ny)};
}
// Invert the three direction-cosine measurements by Gaussian elimination,
// independently of the closed-form rosette expressions.
function solve3(A,b){A=A.map((row,i)=>[...row,b[i]]);for(let k=0;k<3;k++){let pos=k;for(let j=k+1;j<3;j++)if(Math.abs(A[j][k])>Math.abs(A[pos][k]))pos=j;[A[k],A[pos]]=[A[pos],A[k]];const d=A[k][k];if(Math.abs(d)<1e-12)throw Error('Singular rosette');for(let j=k;j<4;j++)A[k][j]/=d;for(let i=0;i<3;i++)if(i!==k){const q=A[i][k];for(let j=k;j<4;j++)A[i][j]-=q*A[k][j]}}return A.map(row=>row[3]);}
function strainRef(type,e0,eMid,eLast,E,nu){const angles=type==='rect'?[0,45,90]:[0,60,120];const rows=angles.map(a=>{const c=Math.cos(a*Math.PI/180),s=Math.sin(a*Math.PI/180);return[c*c,s*s,c*s]});const [ex,ey,gamma]=solve3(rows,[e0,eMid,eLast]);
const eigen=stressRef(ex,ey,gamma/2,0);const a=eigen.s1,a2=eigen.s2;
const sp1=E*1000/(1-nu*nu)*(a+nu*a2)*1e-6,sp2=E*1000/(1-nu*nu)*(a2+nu*a)*1e-6;
// Recover stress from principal values using orthogonal eigenvector rotation.
let angle=Math.atan2(gamma,ex-ey)/2;if(Math.hypot(ex-ey,gamma)<1e-10)angle=0;
const c=Math.cos(angle),s=Math.sin(angle);
return {ex,ey,gamma,e1:a,e2:a2,sx:sp1*c*c+sp2*s*s,sy:sp1*s*s+sp2*c*c,tau:(sp1-sp2)*s*c,stress:{s1:sp1,s2:sp2}};
}
function run(){let pass=0,total=0;const groups=cases.map(test=>{const actual=test.type==='stress'?S.solve(...test.args):T.solve(...test.args);const expected=test.type==='stress'?stressRef(...test.args):strainRef(...test.args);
const fields=test.type==='stress'?['avg','R','s1','s2','shmax','n','shear','ny']:['ex','ey','gamma','e1','e2','sx','sy','tau','stress.s1','stress.s2'];
const rows=fields.map(key=>{const get=(o)=>key.split('.').reduce((a,k)=>a[k],o),a=get(actual),e=get(expected),err=Math.abs(a-e),rel=err/Math.max(1,Math.abs(e)),ok=err<=tol*Math.max(1,Math.abs(e));total++;if(ok)pass++;return {key,actual:a,expected:e,err,rel,ok}});return {...test,rows};});return {groups,passed:pass,total,ok:pass===total,tolerance:tol};}
root.Validation={run,cases,stressRef,strainRef};if(typeof module!=='undefined')module.exports=root.Validation;
})(typeof window==='undefined'?globalThis:window);
