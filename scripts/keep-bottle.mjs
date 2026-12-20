// Run from the project root. Every cel includes the complete bartender,
// marker and bottle. Only the scenery is shared between frames.
import sharp from "sharp";
const width = 352, height = 152;
const cell = 418, scale = 152 / cell;
const scenery = [];
function rect(x,y,w,h,color) {
  scenery.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#${color}"/>`);
}
rect(0,0,176,76,"261427");
for(let x=0;x<176;x+=11) {
  rect(x,0,10,76,"442235");
  rect(x,0,1,76,"582b39");
  rect(x+5,x%27,1,28,"502637");
}
for(const x of [-22,124]) {
  rect(x,0,74,60,"1b101f");
  rect(x+3,0,68,53,"79333a");
  rect(x+3,6,68,42,"522036");
  rect(x,1,74,2,"f7ac59");
  for(const [n,color,light] of [[0,"572238","c76c49"],[1,"224050","43848a"],[2,"43213a","9f5062"]]) {
    const bx=x+15+n*22, y=[12,16,10][n];
    rect(bx-4,y,8,15,"20101e"); rect(bx-8,y+12,16,41-y,"20101e");
    rect(bx-2,y+2,4,14,color); rect(bx-6,y+14,12,37-y,color);
    rect(bx-3,y+1,6,3,"d28e51"); rect(bx-2,y+1,2,2,"ffdb8f");
    rect(bx-5,y+15,2,34-y,light); rect(bx-2,y+7,1,6,light);
    rect(bx-6,36,12,10,"ae6948");rect(bx-4,39,8,3,"622e35");
    rect(bx-4,49,8,1,light);
  }
  rect(x,53,74,2,"e3a457"); rect(x,56,74,3,"85373b");
}
rect(0,70,176,6,"682d37");rect(0,70,176,2,"ffb362");rect(0,74,176,2,"1e111f");
rect(91,69,21,1,"241224");
const bar = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="352" height="152" viewBox="0 0 176 76">${scenery.join("")}</svg>`);
// Registration in sheet pixels: waist centre and baseline, then screen x.
// Match the final two poses on the base of the bottle when he lets go.
const marks = [
  [202,387,134],[178,387,134],[178,387,134],
  [189,387,134],[193,387,134],[198,387,134],
  [180,387,147],[138,387,131],[193,387,152],
];
for (const suffix of ["", "-plum"]) {
  const sheet = sharp(`scripts/art/mune-keep${suffix}.webp`);
  const frames = [];
  for (const [i,[belt,base,anchor]] of marks.entries()) {
    const left = i%3*cell, top = Math.floor(i/3)*cell;
    // The last pose extends into the right gutter of the preceding cell.
    const cropWidth = i === 7 ? cell - 24 : cell;
    const cel = await sheet.clone().extract({left,top:top+6,width:cropWidth,height:base-6})
      .resize(Math.round(cropWidth*scale),null,{kernel:"lanczos3"}).png().toBuffer({resolveWithObject:true});
    const input = await sharp(bar).composite([{
      input:cel.data, left:anchor-Math.round(belt*scale), top:140-cel.info.height,
    }]).png().toBuffer();
    frames.push({input,top:i*height,left:0});
  }
  await sharp({create:{width,height:height*frames.length,channels:3,background:"#261427"}})
    .composite(frames).webp({lossless:true}).toFile(`public/arcade/keep-bottle${suffix}.webp`);
}
