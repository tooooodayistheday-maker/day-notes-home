const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
class El{constructor(tag='div'){this.tag=tag;this.children=[];this.handlers={};this.style={};this.value='';this.textContent=''}append(...xs){this.children.push(...xs)}replaceChildren(){this.children=[]}addEventListener(n,fn){this.handlers[n]=fn}setAttribute(k,v){this[k]=v}querySelectorAll(){return Array(this.checked||0).fill({})}}
const ids=['#source-check','#check-result','#calculate','#sample-data','#year-field','#data-status','#data-result'];
const els=Object.fromEntries(ids.map(x=>[x,new El()]));
const ctx=vm.createContext({document:{querySelector:s=>els[s],createElement:t=>new El(t)},console});
vm.runInContext(fs.readFileSync(__dirname+'/content-tools.js','utf8'),ctx);
const sample='title,release_year,added_year\n海邊練習曲,2019,2021\n屋頂的光,2021,2021\n路口的雨,2020,2022\n慢慢走回家,2022,';
function run(csv,field='added_year'){els['#sample-data'].value=csv;els['#year-field'].value=field;els['#calculate'].handlers.click();return els['#data-status'].textContent}
assert.match(run(sample),/共 4 筆；納入 3 筆，略過 1 筆/);
let body=els['#data-result'].children[0].children[2];assert.deepEqual(body.children.map(r=>r.children.map(c=>c.textContent)),[['2021','2'],['2022','1']]);
assert.match(run(sample,'release_year'),/納入 4 筆，略過 0 筆/);
assert.match(run('title,release_year,added_year\n"逗號,片名",2019,2021'),/納入 1 筆/);
assert.match(run('title,release_year,added_year\n片名,2019,not-a-year'),/第 2 列的年份/);assert.equal(els['#data-result'].children.length,0);
assert.match(run('title,release_year,added_year\n片名,2019,'),/納入 0 筆，略過 1 筆/);
assert.match(run('title,release_year,added_year\n"未關閉,2019,2021'),/未關閉/);
assert.match(run('title,release_year,added_year\n<img src=x onerror=alert(1)>,2019,2021'),/納入 1 筆/);
assert.equal(els['#data-result'].children.some(e=>e.tag==='img'),false);
els['#source-check'].checked=3;els['#source-check'].handlers.submit({preventDefault(){}});assert.match(els['#check-result'].textContent,/3 \/ 4/);
els['#source-check'].checked=4;els['#source-check'].handlers.submit({preventDefault(){}});assert.match(els['#check-result'].textContent,/不代表消息已被證實/);
console.log('Passed: grouping, alternate field, skipped rows, quoted CSV, invalid year, empty data, malformed quotes, safe text output and checklist limits.');
