const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),cp=require('node:child_process');
const ctx={URL,window:{},TextDecoder,crypto:globalThis.crypto,atob,btoa,Uint8Array,AbortSignal,fetch:async()=>{throw Error('Unexpected download')}};
vm.createContext(ctx);
vm.runInContext(cp.execFileSync('unzip',['-p','windows/Towershift-Blitz-Windows-2.11.4.zip','game.js'],{maxBuffer:32e6}).toString(),ctx);
vm.runInContext(fs.readFileSync('windows/launcher.js','utf8').replace(/init\(\);\s*$/,''),ctx);
(async()=>{
 const b=ctx.window.TSBundle,files=b.files;
 await ctx.build(b.meta,b,()=>{});
 const old=structuredClone(b);delete old.files['js/ui.js'];let downloads=0;
 ctx.fetch=async url=>{assert(url.endsWith('/play/js/ui.js'));downloads++;return new Response(Buffer.from(files['js/ui.js'],'base64'))};
 await ctx.build(b.meta,old,()=>{});assert.equal(downloads,1);
 ctx.fetch=async()=>new Response('wrong file');await assert.rejects(ctx.build(b.meta,old,()=>{}),/Verification failed/);
 const modules={};
 for(const [k,v] of Object.entries(files))if(k.endsWith('.js')&&!k.includes('peerjs')){
 const src=ctx.rewrite(k,Buffer.from(v,'base64').toString());modules['ts/'+k]=new vm.SourceTextModule(src,{identifier:k});
 }
 const link=spec=>{assert(modules[spec],spec);return modules[spec]};
 for(const m of Object.values(modules))if(m.status==='unlinked')await m.link(link);
 const nodes={};ctx.document={getElementById:id=>nodes[id]??={replaceChildren(){},style:{}},querySelectorAll:()=>[],createElement:()=>({})};
 vm.runInContext('db={};previous=bundled;active={meta:{...bundled.meta,version:"test"}};state=async next=>{window.saved=next}',ctx);
 await ctx.switchTo(true);assert.equal(ctx.window.saved.active.meta.version,b.meta.version);assert.equal(ctx.window.saved.previous.meta.version,'test');
 console.log('PASS: all digests, one changed file, rejected corrupt download, linked '+Object.keys(modules).length+' modules, simulated rollback');
})().catch(e=>{console.error(e);process.exitCode=1});
