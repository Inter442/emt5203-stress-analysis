(function(){'use strict';
const $=id=>document.getElementById(id),n=id=>{const el=$(id),value=String(el.value).trim();if(!value)throw Error(`Enter a value for ${el.previousElementSibling?.textContent||id}.`);const v=Number(value);if(!Number.isFinite(v))throw Error('All inputs must be finite numbers.');return v};
const fmt=(v,d=3)=>Number.isFinite(v)?(Math.abs(v)<.5*Math.pow(10,-d)?'0':v.toFixed(d)):'N/A';
const angle=a=>a===null?'Indeterminate':`${fmt(a,3)}°`;
const metric=(label,value,unit='',highlight=false)=>`<div class="metric ${highlight?'highlight':''}"><span class="label">${label}</span><div class="val ${String(value).length>18?'small':''}">${value}</div><span class="unit">${unit}</span></div>`;
let zoom=1,lastStress=null,currentUnit='MPa',currentFactor=1;
function stressUpdate(){try{const fact=n('unit'),u=$('unit').selectedOptions[0].textContent;
 const s=Stress.solve(n('sx')*fact,n('sy')*fact,n('txy')*fact,n('angle'));
 const o=s=>fmt(s/fact,3);
 $('stressResults').innerHTML=[metric('Mean stress σavg',o(s.avg),u),metric('Circle radius R',o(s.R),u),metric('Principal σ₁',o(s.s1),u,true),metric('Principal σ₂',o(s.s2),u,true),metric('Maximum in-plane |τ|',o(s.shmax),u,true),metric('Normal at maximum shear',o(s.shNormal),u),metric('Principal direction θ₁',angle(s.p),'from +x'),metric('Principal direction θ₂',angle(s.p2),'from +x'),metric('Max. shear orientations',s.shAngle===null?'Indeterminate':`${angle(s.shAngle)} / ${angle(s.shAngle2)}`,'from +x'),metric('Transformed σn',o(s.n),u,true),metric('Transformed τnt',o(s.shear),u,true),metric('Complementary σy′',o(s.ny),u),metric('Absolute 3D maximum |τ|',o(s.abs3),u)].join('');
 $('mohr').innerHTML=Visuals.mohr(s,u,fact,zoom);$('mohrCoordinates').textContent=`Original X (${o(s.x)}, ${o(s.t)}), Y (${o(s.y)}, ${o(-s.t)}) · Principal (${o(s.s1)}, 0), (${o(s.s2)}, 0) · Max shear (${o(s.avg)}, ±${o(s.R)}) · Selected (${o(s.n)}, ${o(s.shear)}) [${u}]`; $('element').innerHTML=Visuals.element(s,u,fact);
 $('elementCaption').textContent=`θ = ${fmt(s.theta,2)}°; blue arrows indicate signed normal traction, orange arrows indicate signed shear traction. Arrow length is illustrative, not proportional to magnitude.`;
 lastStress=s;currentUnit=u;currentFactor=fact;$('stressError').hidden=true;
 }catch(e){$('stressError').textContent=e.message;$('stressError').hidden=false;$('stressResults').innerHTML='';$('mohr').innerHTML='';$('element').innerHTML='';lastStress=null;}}
function strainUpdate(){try{const type=$('rosette').value;
 $('midLabel').textContent=type==='rect'?'ε₄₅ (με)':'ε₆₀ (με)';$('lastLabel').textContent=type==='rect'?'ε₉₀ (με)':'ε₁₂₀ (με)';
 const r=Strain.solve(type,n('e0'),n('emid'),n('elast'),n('young'),n('poisson'));
 $('strainResults').innerHTML=[metric('Normal strain εx',fmt(r.ex),'με'),metric('Normal strain εy',fmt(r.ey),'με'),metric('Engineering shear γxy',fmt(r.gamma),'με'),metric('Principal strain ε₁',fmt(r.e1),'με',true),metric('Principal strain ε₂',fmt(r.e2),'με',true),metric('Principal strain θ₁',angle(r.ep),'from +x'),metric('Principal strain θ₂',angle(r.ep2),'from +x'),metric('Recovered σx',fmt(r.sx),'MPa'),metric('Recovered σy',fmt(r.sy),'MPa'),metric('Recovered τxy',fmt(r.tau),'MPa'),metric('Principal stress σ₁',fmt(r.stress.s1),'MPa',true),metric('Principal stress σ₂',fmt(r.stress.s2),'MPa',true),metric('Stress principal θ₁',angle(r.stress.p),'from +x'),metric('Stress principal θ₂',angle(r.stress.p2),'from +x')].join('');
 $('rosetteSvg').innerHTML=Visuals.rosette(r);$('strainSvg').innerHTML=Visuals.principal(r);$('strainError').hidden=true;
 }catch(e){$('strainError').textContent=e.message;$('strainError').hidden=false;$('strainResults').innerHTML='';$('rosetteSvg').innerHTML='';$('strainSvg').innerHTML='';}}
function tests(){let result=Validation.run();$('testSummary').textContent=`${result.passed} / ${result.total} independent numerical comparisons PASS${result.ok?' ✓':' ⚠'}`;
 $('tableArea').innerHTML=result.groups.map(g=>`<h3 class="caseheader">${g.name}</h3><p class="caseinputs">${g.input}</p><div class="tablewrap"><table><thead><tr><th>Quantity</th><th>Expected (independent)</th><th>Computed</th><th>Abs. error</th><th>Relative error</th><th>Status</th></tr></thead><tbody>${g.rows.map(r=>`<tr><td>${r.key}</td><td>${fmt(r.expected,6)}</td><td>${fmt(r.actual,6)}</td><td>${r.err.toExponential(2)}</td><td>${r.rel.toExponential(2)}</td><td class="${r.ok?'pass':'fail'}">${r.ok?'PASS':'FAIL'}</td></tr>`).join('')}</tbody></table></div>`).join('');}
for(const b of document.querySelectorAll('[data-tab]'))b.addEventListener('click',()=>{document.querySelectorAll('[data-tab]').forEach(x=>x.classList.toggle('active',x===b));document.querySelectorAll('.view').forEach(x=>x.classList.toggle('active',x.id===b.dataset.tab));});
for(const id of ['sx','sy','txy','angle','unit'])$(id).addEventListener('input',stressUpdate);
for(const id of ['rosette','e0','emid','elast','young','poisson'])$(id).addEventListener('input',strainUpdate);
$('stressExample').addEventListener('click',()=>{['sx','sy','txy','angle'].forEach((id,i)=>$(id).value=[80,20,30,30][i]);$('unit').value='1';zoom=1;stressUpdate()});
$('stressReset').addEventListener('click',()=>{['sx','sy','txy','angle'].forEach(id=>$(id).value=0);$('unit').value='1';zoom=1;stressUpdate()});
$('strainExample').addEventListener('click',()=>{let delta=$('rosette').value==='delta';['e0','emid','elast','young','poisson'].forEach((id,i)=>$(id).value=(delta?[400,250,150,200,.3]:[500,300,100,200,.3])[i]);strainUpdate()});
$('strainReset').addEventListener('click',()=>{['e0','emid','elast'].forEach(id=>$(id).value=0);$('young').value=200;$('poisson').value=.3;strainUpdate()});
$('stressCalc').addEventListener('click',stressUpdate);$('strainCalc').addEventListener('click',strainUpdate);
$('runTests').addEventListener('click',tests);
$('zoomIn').addEventListener('click',()=>{zoom=Math.min(6,zoom*1.25);if(lastStress)$('mohr').innerHTML=Visuals.mohr(lastStress,currentUnit,currentFactor,zoom)});
$('zoomOut').addEventListener('click',()=>{zoom=Math.max(.25,zoom/1.25);if(lastStress)$('mohr').innerHTML=Visuals.mohr(lastStress,currentUnit,currentFactor,zoom)});
$('zoomReset').addEventListener('click',()=>{zoom=1;if(lastStress)$('mohr').innerHTML=Visuals.mohr(lastStress,currentUnit,currentFactor,zoom)});
stressUpdate();strainUpdate();tests();
})();
