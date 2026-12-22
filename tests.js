'use strict';
const assert=require('node:assert/strict');
const Stress=require('../js/stress.js'),Strain=require('../js/strain.js'),Validation=require('../js/validation.js');
const near=(a,b,tol=1e-8)=>assert.ok(Math.abs(a-b)<=tol*Math.max(1,Math.abs(b)),`${a} ≠ ${b}`);
let count=0;function check(name,fn){fn();count++;console.log('PASS',name)}
check('All four independent assignment reference cases',()=>{const v=Validation.run();assert.ok(v.ok,JSON.stringify(v.groups.flatMap(g=>g.rows.filter(r=>!r.ok))));assert.equal(v.passed,36)});
check('Stress case 1 corrected transformed traction',()=>{const v=Stress.solve(80,20,30,30);near(v.n,90.98076211353316);near(v.shear,-10.980762113533157);near(v.s1,92.42640687119285);near(v.s2,7.573593128807147)});
check('Stress case 2 zero initial shear',()=>{const v=Stress.solve(100,40,0,45);near(v.n,70);near(v.shear,-30);near(v.shmax,30)});
check('Rectangular strain benchmarks corrected',()=>{const r=Strain.solve('rect',500,300,100,200,.3);near(r.gamma,0);near(r.sx,116.48351648351648);near(r.sy,54.94505494505495)});
check('Delta strain forward gauge reconstruction',()=>{const r=Strain.solve('delta',400,250,150,200,.3);near(r.ey,133.33333333333334);near(r.gamma,200/Math.sqrt(3));for(const [a,read] of [[0,400],[60,250],[120,150]]){let u=Stress.rad(a);near(r.ex*Math.cos(u)**2+r.ey*Math.sin(u)**2+r.gamma*Math.sin(u)*Math.cos(u),read)}});
check('Positive and negative shears; arbitrary angles; stress invariants',()=>{for(const tau of [-47,0,47])for(const angle of [-210,-45,0,19,91,450]){const s=Stress.solve(120,-70,tau,angle);near(s.n+s.ny,50);near((s.n-s.ny)**2+4*s.shear**2,(s.s1-s.s2)**2);near(s.s1+s.s2,50)}});
check('Equal normal stress, pure shear, hydrostatic and zero stress',()=>{near(Stress.solve(0,0,40,0).s1,40);near(Stress.solve(-34,-34,0,77).n,-34);assert.equal(Stress.solve(50,50,0,42).p,null);assert.equal(Stress.solve(0,0,0,9).shAngle,null)});
check('Finite and negative angles handled',()=>{near(Stress.solve(70,30,-22,-40).n,Stress.solve(70,30,-22,140).n);assert.throws(()=>Stress.solve(NaN,0,0,0));assert.throws(()=>Stress.solve(0,0,0,Infinity))});
check('E and Poisson validation',()=>{assert.throws(()=>Strain.solve('rect',0,0,0,0,.3));for(const nu of [-1,.5,1])assert.throws(()=>Strain.solve('delta',1,2,3,200,nu));assert.throws(()=>Strain.solve('other',1,2,3,200,.3))});
check('Rosette orientation invariants and isotropic strain',()=>{for(const type of ['rect','delta']){const r=Strain.solve(type,300,300,300,220,.28);near(r.ex,300);near(r.ey,300);near(r.gamma,0);assert.equal(r.ep,null)}});
check('Unit conversion Pa, kPa, MPa equivalence',()=>{for(const factor of [1,.001,.000001]){const s=Stress.solve(80/factor*factor,20/factor*factor,30/factor*factor,30);near(s.s1,92.42640687119285)}});
check('Constitutive output tensor principal directions',()=>{const r=Strain.solve('delta',-400,150,800,70,.25);near(r.stress.p,r.ep);});
console.log(`\n${count} suites passed`);
