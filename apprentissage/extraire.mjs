import {Chunk} from '../src/chunk.js';
import {gain,HOP} from '../src/ears.js';
import {songNotes} from '../src/chart.js';
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
const [file,base,id]=process.argv.slice(2);
const song=JSON.parse(fs.readFileSync('src/songs/'+id+'.json'));
const buf=execFileSync('ffmpeg',['-v','error','-nostdin','-i',file,'-ac','2','-ar','22050','-f','f32le','pipe:1'],{maxBuffer:110e6,windowsHide:true});
const pcm=new Float32Array(buf.buffer,buf.byteOffset,buf.byteLength/4);
const L=new Float32Array(pcm.length/2),R=L.slice();
for(let i=0;i<L.length;i++){ L[i]=pcm[i*2];R[i]=pcm[i*2+1];}
const all=Math.floor(L.length/HOP);
const part=new Chunk({L,R,off:0,from:0,to:all,all,light:false,g:gain(L,R)});
const tick=setInterval(()=>{},1000);
try{
 const E=await part.listen();
 const seq=[E.on,E.hold,E.chord,E.nrg,...E.flux,...E.extra];
 if(seq.length!==15||Math.abs(L.length/22050-song.dur)>.05)throw Error('durée ou canaux '+id);
 if(process.env.LARSEN_DETAIL)fs.writeFileSync(base+'.q',Buffer.from(part.Q.buffer));
 fs.writeFileSync(base+'.bin',Buffer.concat(seq.map(v=>Buffer.from(v.buffer))));
 fs.writeFileSync(base+'.json',JSON.stringify({id,F:all,dur:L.length/22050,bpm:song.bpm,notes:songNotes(song).map(x=>[x.t,x.d])}));
 console.log(base,all);
}finally{clearInterval(tick)}
