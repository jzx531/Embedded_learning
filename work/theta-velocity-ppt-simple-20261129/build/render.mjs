import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {FileBlob,PresentationFile} from '@oai/artifact-tool';
const B=path.dirname(fileURLToPath(import.meta.url));
const p=await PresentationFile.importPptx(await FileBlob.load(path.join(path.dirname(B),'output','26.12.5_二维速度算法_图解精简版.pptx')));
await fs.mkdir(path.join(B,'final-render'),{recursive:true});
for(let i=0;i<p.slides.items.length;i++){
 const s=p.slides.items[i];await fs.writeFile(path.join(B,'final-render',`slide-${i+1}.png`),new Uint8Array(await (await p.export({slide:s,format:'png',scale:1})).arrayBuffer()));console.log('Final rendered',i+1);
}
