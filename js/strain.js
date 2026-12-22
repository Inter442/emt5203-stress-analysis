(function(root){'use strict';
const Stress=root.Stress||(typeof require!=='undefined'?require('./stress.js'):null);
function solve(type,e0,eMid,eLast,E,nu){
 if(![e0,eMid,eLast,E,nu].every(Number.isFinite))throw Error('All strain and material inputs must be finite.');
 if(E<=0)throw Error('Young’s modulus must be positive.');
 if(nu<=-1||nu>=0.5)throw Error('Poisson’s ratio must satisfy −1 < ν < 0.5 for stable isotropic elasticity.');
 if(!['rect','delta'].includes(type))throw Error('Unknown rosette layout.');
 // Incoming strains in microstrain, E in GPa; stresses returned MPa.
 const ex=e0*1e-6,ey=(type==='rect'?eLast:(2*(eMid+eLast)-e0)/3)*1e-6;
 const gamma=(type==='rect'?2*eMid-e0-eLast:2*(eMid-eLast)/Math.sqrt(3))*1e-6;
 const eavg=(ex+ey)/2, er=Math.hypot((ex-ey)/2,gamma/2);
 const ep=er<1e-15?null:Stress.deg(Math.atan2(gamma,ex-ey))/2;
 const Ex=E*1000;
 if(!Number.isFinite(Ex)||![ex,ey,gamma,er].every(Number.isFinite))throw Error('Material properties or strains exceed the supported numeric range.');
 const sx=Ex/(1-nu*nu)*(ex+nu*ey),sy=Ex/(1-nu*nu)*(ey+nu*ex),tau=Ex/(2*(1+nu))*gamma;
 return {type,e0,eMid,eLast,E,nu,ex:ex*1e6,ey:ey*1e6,gamma:gamma*1e6,eavg:eavg*1e6,er:er*1e6,e1:(eavg+er)*1e6,e2:(eavg-er)*1e6,ep,ep2:ep===null?null:ep+90,sx,sy,tau,stress:Stress.solve(sx,sy,tau,0)};
}
root.Strain={solve};if(typeof module!=='undefined')module.exports=root.Strain;
})(typeof window==='undefined'?globalThis:window);
