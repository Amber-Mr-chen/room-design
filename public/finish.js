// Full-image queue joins similar neighbouring pixels across tile boundaries.
function grow({w,h,data:d,seed,mask,id}){
 const q=new Int32Array(w*h), seen=new Uint8Array(w*h);let n=1;q[0]=seed;seen[seed]=1
 function diff(a,b){return Math.max(...[0,1,2].map(k=>Math.abs(d[a*4+k]-d[b*4+k])))}
 for(let i=0;i<n;i++){
 const p=q[i];mask[p]=id
 for(const v of [p-w,p+w,p-1,p+1])if(v>=0&&v<w*h&&!seen[v]&&Math.abs(p%w-v%w)<=1&&diff(v,seed)<52&&diff(v,p)<21){seen[v]=1;q[n++]=v}
 }return mask
}
function render({w,h,data,mask,floor,wall,corners}){
 const out=data.slice(), lum=i=>data[i*4]*.3+data[i*4+1]*.59+data[i*4+2]*.11
 const sums=[0,0,0],counts=[0,0,0];for(let i=0;i<w*h;i++){sums[mask[i]]+=lum(i);counts[mask[i]]++}
 const [a,b,c,d]=corners
 // Invert the projective mapping from a unit square to the four floor corners.
 const dx=a.x-b.x+c.x-d.x,dy=a.y-b.y+c.y-d.y,det=(b.x-c.x)*(d.y-c.y)-(b.y-c.y)*(d.x-c.x)||1e-6,g=(dx*(d.y-c.y)-dy*(d.x-c.x))/det,j=(dy*(b.x-c.x)-dx*(b.y-c.y))/det
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
 const i=y*w+x,m=mask[i];if(!m)continue
 const color=m===1?(wall?[142,157,139]:[242,235,214]):(floor?[105,69,48]:[212,175,125]);let light=(lum(i)+30)/(sums[m]/counts[m]+30)
 if(m===2){const X=x/w,Y=y/h,A=b.x-a.x+g*(b.x-X),B=d.x-a.x+j*(d.x-X),C=b.y-a.y+g*(b.y-Y),D=d.y-a.y+j*(d.y-Y),E=A*D-B*C||1e-6,u=16*((X-a.x)*D-(Y-a.y)*B)/E,v=3*((Y-a.y)*A-(X-a.x)*C)/E,p=Math.floor(u),f=u-p
 light*=1+.049*Math.sin(p*36)+.03*Math.sin(u*32+Math.sin(v*6+p))+.022*Math.sin(u*85+v)-(f<.025||(v+p*.618)%1<.014&&v+p*.618>0?.18:0)}
 const alpha=[i-w,i+w,i-1,i+1].some(v=>mask[v]&&mask[v]!==m||mask[v]===0)?.73:1
 for(let k=0;k<3;k++)out[4*i+k]=alpha*color[k]*light+(1-alpha)*data[i*4+k]
 }return out
}
onmessage=async({data:s})=>{try{
 if(s.file){const image=await createImageBitmap(s.file,{imageOrientation:'from-image'}),scale=Math.min(1,1280/Math.max(image.width,image.height)),w=Math.max(1,Math.round(image.width*scale)),h=Math.max(1,Math.round(image.height*scale)),ctx=new OffscreenCanvas(w,h).getContext('2d');ctx.drawImage(image,0,0,w,h);image.close();postMessage(ctx.getImageData(0,0,w,h));return}
 if(s.suggest){for(const [id,x,y] of [[1,.54,.12],[2,.52,.93]]){const seed=Math.floor(s.h*y)*s.w+Math.floor(s.w*x);if(!s.mask[seed])grow({...s,id,seed})}}
 postMessage(s.suggest?s.mask:s.id?grow(s):render(s))
}catch{postMessage(null)}}