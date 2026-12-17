import fs from 'fs';import {MeshoptSimplifier as S} from './lib/meshopt_simplifier.js';await S.ready;S.useExperimentalFeatures=true;
const rd=(n,T)=>{const b=fs.readFileSync(`meshy/${n}.bin`);return new T(b.buffer.slice(b.byteOffset,b.byteOffset+b.length))};
const P=rd('P',Float32Array),N=rd('N',Float32Array),U=rd('U',Float32Array),F=rd('F',Uint32Array);const n=P.length/3;
const A=new Float32Array(n*5);for(let i=0;i<n;i++){A.set(N.subarray(i*3,i*3+3),i*5);A.set(U.subarray(i*2,i*2+2),i*5+3)}
const tgt=+process.argv[2];const [I,err]=S.simplifyWithAttributes(F,P,3,A,5,[.3,.3,.3,1,1],null,tgt*3,.05,[]);
const map=new Int32Array(n).fill(-1);let k=0;const keep=[];const J=I.map(i=>{if(map[i]<0){map[i]=k++;keep.push(i)}return map[i]});
const g=(S,w)=>{const o=new Float32Array(k*w);keep.forEach((i,q)=>o.set(S.subarray(i*w,i*w+w),q*w));return o};
for(const [m,a] of [['P',g(P,3)],['N',g(N,3)],['U',g(U,2)],['F',new Uint32Array(J)]])fs.writeFileSync(`meshy/s${m}.bin`,Buffer.from(a.buffer));
console.log(I.length/3,k,err);
