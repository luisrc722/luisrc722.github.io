const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const code = fs.readFileSync(require('node:path').join(__dirname, '../docs/github.js'), 'utf8');
const repos = ['luisrc722/sinter-proyect','luisrc722/motor_examen','luisrc722/luisrc722.github.io'];
class Element {
  constructor(text = '') { this.textContent = text; this.attrs = {}; this.children = []; this.style = {}; this.listeners = {}; this.hidden = true; }
  setAttribute(k,v) { this.attrs[k] = v; }
  getAttribute(k) { return this.attrs[k] ?? null; }
  removeAttribute(k) { delete this.attrs[k]; }
  replaceChildren(...nodes) { this.children = nodes; }
  append(...nodes) { this.children.push(...nodes); }
  addEventListener(k,fn) { this.listeners[k] = fn; }
}
async function run({fail = [], cache = null, blocked = false, hang = false, invalid = false, initialDate = null} = {}) {
  const status = new Element('Consulta guardada'); const refresh = new Element(); const panel = new Element();
  const cards = Object.fromEntries(repos.map(repo => [repo, Object.fromEntries(['[data-stars]','[data-forks]','[data-pushed]','[data-fetched]','.language-bar','.language-legend'].map(k=>[k,new Element('anterior')]))]));
  if (initialDate) for (const repo of repos) cards[repo]['[data-fetched]'].setAttribute('datetime', initialDate);
  panel.querySelector = selector => {
    if (selector === '.api-status') return status;
    if (selector === '.api-refresh') return refresh;
    const match = selector.match(/^\[data-repo="(.+)"\]$/);
    return match ? {querySelector: key => cards[match[1]][key]} : null;
  };
  const calls = []; const timers = []; let saved;
  const context = {document:{querySelector:()=>panel,createElement:()=>new Element(),createTextNode:text=>({textContent:text})},
    window:{},Intl,Date,AbortController,Set,Error,Promise,Number,Object,Array,JSON,
    localStorage:{getItem(){if(blocked)throw Error('blocked');return cache;},setItem(k,v){if(blocked)throw Error('blocked');saved=v;}},
    setTimeout(fn,ms){timers.push({fn,ms});if(hang && ms===10000)setImmediate(fn);return timers.length;},clearTimeout(){},
    fetch:async(url,options)=>{
      calls.push({url,options});
      if(hang)return new Promise((resolve,reject)=>options.signal.addEventListener('abort',()=>reject(Error('timeout'))));
      const repo = repos.find(r=>url===`https://api.github.com/repos/${r}` || url===`https://api.github.com/repos/${r}/languages`);
      if(fail.includes(repo))return {ok:false,status:429};
      return {ok:true,status:200,json:async()=>url.endsWith('/languages')?{'Rust':80,'<img src=x onerror=alert(1)>':20}:{full_name:repo,stargazers_count:invalid?-1:0,forks_count:2,pushed_at:'2026-12-02T12:00:00Z'}};
    }};
  vm.runInNewContext(code, context);
  for(let i=0;i<4;i++)await new Promise(setImmediate);
  return {status,refresh,cards,calls,timers,saved,panel};
}
test('actualiza datos reales, conserva cero y trata nombres remotos como texto',async()=>{
  const result=await run();assert.match(result.status.textContent,/Datos consultados/);assert.equal(result.calls.length,6);
  assert.equal(result.cards[repos[0]]['[data-stars]'].textContent,'0');assert.equal(result.cards[repos[0]]['[data-forks]'].textContent,'2');
  const legend=result.cards[repos[0]]['.language-legend'];assert.match(legend.children[1].children[1].textContent,/<img src=x/);
  assert.equal(legend.children[1].innerHTML,undefined);assert.equal(result.panel.attrs['aria-busy'],'false');
  for(const call of result.calls){assert.equal(call.options.credentials,'omit');assert.equal(call.options.headers.Authorization,undefined);}
  assert.ok(result.saved);assert.ok(result.timers.some(t=>t.ms===60000));
});
test('límite de API conserva cifras anteriores y evita ceros inventados',async()=>{
  const result=await run({fail:repos});assert.match(result.status.textContent,/limitó/);
  for(const repo of repos)assert.equal(result.cards[repo]['[data-stars]'].textContent,'anterior');
});
test('fallo parcial actualiza sólo repositorios completos',async()=>{
  const result=await run({fail:[repos[1]]});assert.match(result.status.textContent,/2 de 3/);
  assert.equal(result.cards[repos[1]]['[data-stars]'].textContent,'anterior');assert.equal(result.cards[repos[0]]['[data-stars]'].textContent,'0');assert.equal(result.saved,undefined);
});
test('caché reciente evita solicitudes; caché caducada se revalida y duplicada se descarta',async()=>{
  const entries=repos.map(repo=>({repo,stars:3,forks:0,pushedAt:null,languages:{},fetchedAt:new Date().toISOString()}));
  const recent=await run({cache:JSON.stringify({version:1,repositories:entries})});assert.equal(recent.calls.length,0);assert.match(recent.status.textContent,/reciente/);
  entries[0].fetchedAt=new Date(Date.now()-3600000).toISOString();assert.equal((await run({cache:JSON.stringify({version:1,repositories:entries})})).calls.length,6);
  entries[0]=entries[1];assert.equal((await run({cache:JSON.stringify({version:1,repositories:entries})})).calls.length,6);
});
test('almacenamiento bloqueado y respuestas inválidas no rompen la vista',async()=>{
  assert.match((await run({blocked:true})).status.textContent,/Datos consultados/);
  const invalid=await run({invalid:true});assert.match(invalid.status.textContent,/No se pudo/);assert.equal(invalid.cards[repos[0]]['[data-stars]'].textContent,'anterior');
});
test('timeout termina carga y conserva contenido anterior',async()=>{
  const result=await run({hang:true});assert.match(result.status.textContent,/No se pudo/);assert.equal(result.panel.attrs['aria-busy'],'false');assert.equal(result.cards[repos[0]]['[data-stars]'].textContent,'anterior');
});

test('caché caducada válida permanece visible si la API falla total o parcialmente',async()=>{
  const entries=repos.map(repo=>({repo,stars:7,forks:3,pushedAt:null,languages:{Rust:10},fetchedAt:new Date(Date.now()-31*60000).toISOString()}));
  const cache=JSON.stringify({version:1,repositories:entries});
  const failed=await run({cache,fail:repos});assert.equal(failed.calls.length,6);assert.match(failed.status.textContent,/limitó/);
  for(const repo of repos)assert.equal(failed.cards[repo]['[data-stars]'].textContent,'7');
  const partial=await run({cache,fail:[repos[1]]});assert.match(partial.status.textContent,/2 de 3/);
  assert.equal(partial.cards[repos[1]]['[data-stars]'].textContent,'7');assert.equal(partial.cards[repos[0]]['[data-stars]'].textContent,'0');
});

test('una caché anterior no sustituye el snapshot HTML más reciente',async()=>{
  const entries=repos.map(repo=>({repo,stars:7,forks:3,pushedAt:null,languages:{Rust:10},fetchedAt:new Date(Date.now()-31*60000).toISOString()}));
  const result=await run({cache:JSON.stringify({version:1,repositories:entries}),fail:repos,initialDate:new Date(Date.now()-5*60000).toISOString()});
  for(const repo of repos)assert.equal(result.cards[repo]['[data-stars]'].textContent,'anterior');
});
