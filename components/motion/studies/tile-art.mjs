// A bundled palette-indexed tile sheet keeps downloaded scenes synchronous on their first frame.
export function tileArt(rgb64,index64,w,h,tileWidth,tileHeight,transparentIndex = -1){
  let sheet;
  return function tile(ctx,index,x,y,width,height){
    if(!sheet){
      sheet=new OffscreenCanvas(w,h);
      const pen=sheet.getContext('2d'),image=pen.createImageData(w,h);
      const rgb=atob(rgb64),indices=typeof index64 === 'function' ? index64() : atob(index64);
      for(let i=0;i<indices.length;i++){
        const index=indices.charCodeAt(i);
        const color=index*3;
        const dest=i*4;
        image.data[dest]=rgb.charCodeAt(color);image.data[dest+1]=rgb.charCodeAt(color+1);
        image.data[dest+2]=rgb.charCodeAt(color+2);image.data[dest+3]=index===transparentIndex?0:255;
      }
      pen.putImageData(image,0,0);
    }
    const columns=w/tileWidth;
    ctx.drawImage(sheet,(index%columns)*tileWidth,Math.floor(index/columns)*tileHeight,tileWidth,tileHeight,x,y,width,height);
  };
}
