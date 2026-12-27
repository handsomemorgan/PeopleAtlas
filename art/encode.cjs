const fs=require('fs'),sharp=require('sharp');
(async()=>{for(const k of fs.readFileSync('art/log','utf8').trim().split('\n')){
let [id,w,h]=k.split(' ');if(!h)continue;
const img=sharp(fs.readFileSync('art/'+id+'.rgb'),{raw:{width:Number(w),height:Number(h),channels:3}});
const out=await img.webp({quality:id==='sky'?89:92,effort:5}).toFile('public/'+id+'.webp'); console.log(id,out.size);
}})()
