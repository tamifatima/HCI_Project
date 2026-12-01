import sharp from 'sharp';
import fs from 'node:fs';
const files = ['crops/wheat','crops/rice','crops/cotton','crops/sugarcane','hero-leaf','cases/wheat-yellow-rust','cases/wheat-leaf-rust','cases/rice-blb','cases/rice-blast','cases/cotton-clcud','cases/cotton-whitefly','cases/sugarcane-red-rot','cases/sugarcane-rust'];
const tiles = await Promise.all(files.map(f => sharp(Buffer.from(fs.readFileSync(`public/images/${f}.svg`))).resize(200,200).png().toBuffer()));
const cols = 5, rows = Math.ceil(tiles.length/cols);
await sharp({create:{width:cols*210,height:rows*210,channels:4,background:'#ffffff'}}).composite(tiles.map((b,i)=>({input:b,left:(i%cols)*210,top:Math.floor(i/cols)*210}))).png().toFile('scratch/sheet.png');
console.log('ok');
