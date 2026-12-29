// Slow, one-way hashing. The code itself is never stored: a lock can check it but not reveal it.
const K=new Int32Array(64),H0=new Int32Array(8);
{let c=0;for(let n=2;c<64;n++){let ok=true;for(let d=2;d*d<=n;d++)if(n%d===0){ok=false;break}if(!ok)continue;const f=x=>(x-Math.floor(x))*2**32|0;if(c<8)H0[c]=f(Math.sqrt(n));K[c++]=f(Math.cbrt(n))}}
const W=new Int32Array(64);
function mix(S,M){
 let a=S[0],b=S[1],c=S[2],d=S[3],e=S[4],f=S[5],g=S[6],h=S[7];
 for(let i=0;i<64;i++){
  if(i<16)W[i]=M[i];else{const x=W[i-15],y=W[i-2];W[i]=((y>>>17|y<<15)^(y>>>19|y<<13)^y>>>10)+W[i-7]+((x>>>7|x<<25)^(x>>>18|x<<14)^x>>>3)+W[i-16]|0}
  const p=h+((e>>>6|e<<26)^(e>>>11|e<<21)^(e>>>25|e<<7))+(e&f^~e&g)+K[i]+W[i]|0,q=((a>>>2|a<<30)^(a>>>13|a<<19)^(a>>>22|a<<10))+(a&b^a&c^b&c)|0;
  h=g;g=f;f=e;e=d+p|0;d=c;c=b;b=a;a=p+q|0
 }
 S[0]=S[0]+a|0;S[1]=S[1]+b|0;S[2]=S[2]+c|0;S[3]=S[3]+d|0;S[4]=S[4]+e|0;S[5]=S[5]+f|0;S[6]=S[6]+g|0;S[7]=S[7]+h|0
}
const hex=S=>Array.from(S,x=>(x>>>0).toString(16).padStart(8,'0')).join('');
const words=(b,extra=0)=>{const n=b.length+9+63>>6,m=new Int32Array(n*16);for(let i=0;i<b.length;i++)m[i>>2]|=b[i]<<24-i%4*8;m[b.length>>2]|=128<<24-b.length%4*8;m[n*16-1]=(b.length+extra)*8;return m};
const run=(S,m)=>{for(let i=0;i<m.length;i+=16)mix(S,m.subarray(i,i+16));return S};
export const sha=t=>hex(run(H0.slice(),words(new TextEncoder().encode(t))));
export const tidy=t=>t.toUpperCase().replace(/[^A-Z0-9]/g,'');
const ROUNDS=300000;
export async function stretch(code){ // PBKDF2-SHA256, pausing so the screen never freezes
 const key=new Uint8Array(64);key.set(new TextEncoder().encode(tidy(code)).slice(0,64));
 const pad=v=>{const m=new Int32Array(16);for(let i=0;i<64;i++)m[i>>2]|=(key[i]^v)<<24-i%4*8;const S=H0.slice();mix(S,m);return S};
 const I=pad(0x36),O=pad(0x5c),salt=new TextEncoder().encode('towershift.verified'),first=new Uint8Array(salt.length+4);first.set(salt);first[salt.length+3]=1;
 const block=new Int32Array(16);block[8]=-2147483648;block[15]=96*8;
 let S=run(I.slice(),words(first,64));block.set(S);S=O.slice();mix(S,block);const T=S.slice(),A=new Int32Array(8);
 for(let r=1;r<ROUNDS;r++){
  block.set(S);A.set(I);mix(A,block);block.set(A);S.set(O);mix(S,block);
  for(let i=0;i<8;i++)T[i]^=S[i];if(r%20000===0)await new Promise(f=>setTimeout(f))
 }
 return hex(T)
}
export const lockOf=async code=>sha(await stretch(code));
