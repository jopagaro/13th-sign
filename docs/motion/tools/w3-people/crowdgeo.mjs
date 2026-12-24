// w3-people: a crowd set's walk per phase: hips side shift, hip roll (sway), arm swing, chest yaw (from the packed 3x4 matrices)
import fs from 'fs';const set=process.argv[2]||'beaumont/cast/m',clip=process.argv[3]||'walk';const info=JSON.parse(fs.readFileSync(set+'.json')),ab=fs.readFileSync(set+'.anim'),A=new Float32Array(ab.buffer,ab.byteOffset,ab.byteLength/4);
const B=info.bones,bd=info.bind,ix=n=>info.bone_names.indexOf(n),[s,N]=info.clips[clip],deg=r=>(r*57.3).toFixed(0).padStart(4);
const J=(f,b)=>{const o=((s+f)*B+b)*12,j=bd[b];return [0,4,8].map(r=>A[o+r]*j[0]+A[o+r+1]*j[1]+A[o+r+2]*j[2]+A[o+r+3])};
console.log(set,clip,'frames',N,'dur',info.dur[clip],'dist',info.dist&&info.dist[clip]);console.log(' ph  hipX cm hipZ cm | hip roll | armL armR fwd | chestYaw | footL footR fwd cm');
for(let k=0;k<N;k+=Math.max(1,Math.round(N/12))){const H=J(k,ix('Hips')),tl=J(k,ix('Thigh.L')),tr=J(k,ix('Thigh.R')),roll=Math.atan2(tl[2]-tr[2],tl[0]-tr[0]);
 const arm=(s_)=>{const S=J(k,ix('UpperArm.'+s_)),W=J(k,ix('Hand.'+s_));return Math.atan2(-(W[1]-S[1]),S[2]-W[2])};const cl=J(k,ix('UpperArm.L')),cr=J(k,ix('UpperArm.R'));
 console.log((k/N).toFixed(2),((H[0]-1.25)*100).toFixed(1).padStart(7),(H[2]*100).toFixed(1).padStart(7),' |',deg(roll),'    |',deg(arm('L')),deg(arm('R')),'   |',deg(Math.atan2(-(cl[1]-cr[1]),cl[0]-cr[0])),'    |',(-J(k,ix('Foot.L'))[1]*100).toFixed(0).padStart(5),(-J(k,ix('Foot.R'))[1]*100).toFixed(0).padStart(5))}
