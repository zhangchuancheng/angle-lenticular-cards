
// Both the print and the radial grooves stay fixed on the card.
// This is an artistic approximation of packaging foil, not a material simulation.
let texturedArtwork=-1,texturedExample=null;
let texturedLight=1,texturedLightTarget=1;
const texturedImage=new Image();
texturedImage.onload=()=>{
 const art=document.createElement('canvas');art.width=W;art.height=H;
 const paint=art.getContext('2d');
 const scale=Math.max(W/texturedImage.width,H/texturedImage.height);
 const width=texturedImage.width*scale,height=texturedImage.height*scale;
 paint.drawImage(texturedImage,(W-width)/2,(H-height)/2,width,height);
 const shade=paint.createLinearGradient(0,0,0,470);
 shade.addColorStop(0,'rgba(3,19,17,.46)');shade.addColorStop(1,'rgba(3,19,17,0)');
 paint.fillStyle=shade;paint.fillRect(0,0,W,470);
 const gold=paint.createLinearGradient(0,130,0,345);
 gold.addColorStop(0,'#fff0ba');gold.addColorStop(.42,'#c8984f');gold.addColorStop(.7,'#f6d994');gold.addColorStop(1,'#a66c34');
 paint.textAlign='center';paint.fillStyle=gold;
 paint.shadowColor='rgba(5,13,10,.95)';paint.shadowBlur=18;paint.shadowOffsetY=5;
 paint.font='24px Georgia,serif';paint.fillText('A STORY OF',W/2,171);
 paint.font='bold 91px Georgia,serif';paint.fillText('ECHOES',W/2,266);
 paint.font='bold 37px Georgia,serif';paint.fillText('OF THE FOREST',W/2,322);
 paint.shadowBlur=0;paint.shadowOffsetY=0;
 paint.strokeStyle='rgba(240,203,129,.82)';paint.lineWidth=2;
 paint.beginPath();paint.moveTo(224,346);paint.lineTo(476,346);paint.stroke();
 texturedExample=art;wake();
};
texturedImage.src='textured-forest-cover.png';
const texturedWidth=W,texturedHeight=H;
const texturedCanvas=document.createElement('canvas');
texturedCanvas.width=texturedWidth;texturedCanvas.height=texturedHeight;
const texturedCtx=texturedCanvas.getContext('2d',{willReadFrequently:true});
const texturedPixels=texturedCtx.createImageData(texturedWidth,texturedHeight);
const texturedCount=texturedWidth*texturedHeight,texturedAngleCount=4096;
const texturedDirection=new Uint16Array(texturedCount);
const texturedFacet=new Float32Array(texturedCount);
const texturedRelief=new Float32Array(texturedCount);
const texturedResponse=new Float32Array(texturedAngleCount);
const texturedPrint=new Float32Array(texturedCount);
const texturedWarm=new Float32Array(texturedCount);
let texturedInk=null,texturedInkSource=null,texturedGeometryWidth=0;
const texturedHarmonics=[.41015625,.234375,.087890625,.01953125,.001953125];
const texturedSinc=value=>Math.abs(value)<.0001?1:Math.sin(value)/value;

function prepareTexturedGrooves(){
 // Sample at the displayed size as well as the canvas size. Near the apex,
 // subpixel grooves merge into their average instead of producing moire.
 const displayWidth=Math.max(1,Math.round(canvas.clientWidth)||350);
 if(displayWidth===texturedGeometryWidth)return;
 texturedGeometryWidth=displayWidth;
 const footprintScale=W/displayWidth,pitch=.0082,apexX=W*.5,apexY=0;
 for(let y=0;y<texturedHeight;y++)for(let x=0;x<texturedWidth;x++){
  const i=y*texturedWidth+x,dx=x+.5-apexX,dy=y+.5-apexY;
  const radius2=dx*dx+dy*dy,angle=Math.atan2(dx,dy);
  const phase=angle/pitch,wave=phase*Math.PI*2;
  const footprintX=dy/radius2/pitch*footprintScale;
  const footprintY=Math.abs(dx)/radius2/pitch*footprintScale;
  const footprint=footprintX+footprintY;
  const resolved=1-smooth(.36,.78,footprint);
  const ridge=Math.floor(phase),hash=Math.sin(ridge*127.1)*43758.5453;
  const grainHash=Math.sin(x*127.1+y*311.7)*43758.5453;
  const grain=.88+.12*(grainHash-Math.floor(grainHash));
  // Each physical ridge has one fixed direction and a slightly different
  // response. Changing the viewing angle never moves its spatial phase.
  const direction=(ridge+.5)*pitch+(hash-Math.floor(hash)-.5)*.018;
  texturedDirection[i]=Math.max(0,Math.min(texturedAngleCount-1,Math.round((direction/Math.PI+.5)*(texturedAngleCount-1))));
  // Integrate the narrow crest over a screen pixel. Filtering its harmonics
  // keeps the groove from breaking into dots when the card is small.
  let crest=.24609375;
  for(let harmonic=1;harmonic<=5;harmonic++){
   crest+=texturedHarmonics[harmonic-1]*Math.cos(wave*harmonic)*texturedSinc(Math.PI*harmonic*footprintX)*texturedSinc(Math.PI*harmonic*footprintY);
  }
  texturedFacet[i]=(.06*(1-resolved)+Math.max(0,crest)*resolved)*grain;
  texturedRelief[i]=.5*Math.cos(wave)*texturedSinc(Math.PI*footprintX)*texturedSinc(Math.PI*footprintY)*resolved*grain;
 }
}

function prepareTexturedPrint(artwork){
 if(artwork===texturedInkSource)return;
 texturedInkSource=artwork;
 texturedCtx.clearRect(0,0,texturedWidth,texturedHeight);
 texturedCtx.drawImage(artwork,0,0,texturedWidth,texturedHeight);
 texturedInk=texturedCtx.getImageData(0,0,texturedWidth,texturedHeight).data;
 for(let i=0,k=0;i<texturedCount;i++,k+=4){
  const r=texturedInk[k],g=texturedInk[k+1],b=texturedInk[k+2];
  texturedPrint[i]=.2+.8*Math.sqrt((r*.2126+g*.7152+b*.0722)/255);
  texturedWarm[i]=Math.max(0,Math.min(1,(r*.8+g*.4-b*1.1)/130));
 }
}
function paintTexturedFoil(){
 if(power===0)return;
 prepareTexturedGrooves();
 prepareTexturedPrint(texturedArtwork<0?texturedExample:pictures[texturedArtwork]);
 const ink=texturedInk,out=texturedPixels.data,sweep=current*.92;
 for(let a=0;a<texturedAngleCount;a++){
  const angle=(a/(texturedAngleCount-1)-.5)*Math.PI;
  const distance=(angle-sweep)/.25;
  texturedResponse[a]=Math.exp(-distance*distance*1.35);
 }
 for(let i=0,k=0;i<texturedCount;i++,k+=4){
  // Light is reflected by the narrow groove faces, not by a filled cone.
  // A faint fixed relief remains visible even after the sweep fades out.
  const reflection=power*(.055+texturedLight*.72*texturedResponse[texturedDirection[i]])*texturedFacet[i]*texturedPrint[i];
  const emboss=1+power*.11*texturedRelief[i],warm=texturedWarm[i];
  const red=ink[k]*emboss,green=ink[k+1]*emboss,blue=ink[k+2]*emboss;
  out[k]=Math.min(255,red+(255-red)*reflection);
  out[k+1]=Math.min(255,green+(255-green)*reflection*(.96-.07*warm));
  out[k+2]=Math.min(255,blue+(255-blue)*reflection*(.9-.22*warm));
  out[k+3]=255;
 }
 texturedCtx.putImageData(texturedPixels,0,0);
 ctx.drawImage(texturedCanvas,0,0,W,H);
}
window.addEventListener('resize',()=>{if(mode==='textured')wake();});
function drawTexturedFoil(){
 ctx.clearRect(0,0,W,H);
 const artwork=texturedArtwork<0?texturedExample:pictures[texturedArtwork];
 if(!artwork)return;
 ctx.drawImage(artwork,0,0,W,H);
 if(power)paintTexturedFoil();
 const shade=ctx.createLinearGradient(0,0,0,H);
 shade.addColorStop(0,'rgba(0,0,0,.12)');
 shade.addColorStop(.5,'rgba(0,0,0,0)');
 shade.addColorStop(1,'rgba(0,0,0,.18)');
 ctx.fillStyle=shade;ctx.fillRect(0,0,W,H);
 $('#card').style.transform=`rotateY(${current*8}deg) rotateZ(${current*.5}deg)`;
 $('#angle').textContent=`${Math.round(current*28)>0?'+':''}${Math.round(current*28)}°`;
 document.querySelectorAll('.slot').forEach((button,i)=>button.classList.toggle('active',i===texturedArtwork));
}
const drawChangingCard=draw;
draw=function(){if(mode==='textured')drawTexturedFoil();else drawChangingCard();};
let texturedSweepStart=null,texturedSweepFrom=0,texturedSweepLight=1;
const tickChangingCard=tick;
tick=function(time){
 if(mode!=='textured'){tickChangingCard(time);return;}
 raf=0;
 const dt=lastTime?Math.min(40,time-lastTime):16.7;lastTime=time;
 if(auto){
  if(texturedSweepStart===null)texturedSweepStart=time;
  const elapsed=time-texturedSweepStart;
  if(elapsed<650){
   const settle=smooth(0,650,elapsed);
   target=texturedSweepFrom+(-1-texturedSweepFrom)*settle;
   texturedLightTarget=texturedSweepLight*(1-settle);
  }else{
   const progress=Math.min(1,(elapsed-650)/4400);
   target=-1+2*smooth(0,1,progress);
   texturedLightTarget=smooth(0,.18,progress)*(1-smooth(.78,1,progress));
   if(progress===1){auto=false;$('#auto').textContent='再次演示';}
  }
  $('#position').value=Math.round(target*1000);
 }
 current+=(target-current)*(1-Math.exp(-dt/95));
 texturedLight+=(texturedLightTarget-texturedLight)*(1-Math.exp(-dt/130));
 if(Math.abs(target-current)<.0001)current=target;
 if(Math.abs(texturedLightTarget-texturedLight)<.001)texturedLight=texturedLightTarget;
 draw();
 if(auto||current!==target||texturedLight!==texturedLightTarget)raf=requestAnimationFrame(tick);
 else lastTime=0;
};
const stopChangingAuto=stopAuto;
stopAuto=function(){
 stopChangingAuto();
 if(mode==='textured'){texturedSweepStart=null;texturedLightTarget=1;}
};
const changingAutoClick=$('#auto').onclick;
$('#auto').onclick=()=>{
 if(mode!=='textured'){changingAutoClick();return;}
 if(auto){auto=false;texturedLightTarget=texturedLight;$('#auto').textContent='继续演示';}
 else{
  if($('#auto').textContent==='继续演示'){
   // Resume from the same animation phase instead of jumping to the left.
   texturedSweepStart=performance.now()-texturedPausedElapsed;
  }else{
   texturedSweepStart=null;texturedSweepFrom=current;texturedSweepLight=texturedLight;
  }
  auto=true;$('#auto').textContent='暂停演示';
 }
 if(!auto)texturedPausedElapsed=texturedSweepStart===null?0:performance.now()-texturedSweepStart;
 wake();
};
let texturedPausedElapsed=0;
$('#strength').addEventListener('input',()=>{
 if(mode==='textured'&&!auto){texturedLightTarget=1;wake();}
});
const originalCoverCopy={
 title:document.title,
 header:document.querySelector('header small').textContent,
 eyebrow:document.querySelector('.eyebrow').textContent,
 heading:document.querySelector('h1').innerHTML,
 intro:document.querySelector('.info > p').innerHTML
};

function syncTexturedControls(){
 const active=mode==='textured';
 document.title=active?'ANGLE — 扇形光栅金箔':originalCoverCopy.title;
 document.querySelector('header small').textContent=active?'扇形光栅 · 金属箔预览':originalCoverCopy.header;
 document.querySelector('.eyebrow').textContent=active?'ONE IMAGE. MOVING LIGHT.':originalCoverCopy.eyebrow;
 document.querySelector('h1').innerHTML=active?'转动卡面，<br>看见<em>金属的光。</em>':originalCoverCopy.heading;
 document.querySelector('.info > p').innerHTML=active?'从顶部中点展开的细密光栅。<br>纹路固定，转动时依次接住光。':originalCoverCopy.intro;
 $('#texturedNote').hidden=!active;
 $('#texturedExampleButton').setAttribute('aria-pressed',String(texturedArtwork<0));
 $('#transitionStyle').disabled=active;
 $('#bControls').hidden=active||transitionStyle!=='b';
 $('#lensControls').hidden=active||transitionStyle!=='lenses';
 $('#midpoint').hidden=active;
 $('#styleDescription').textContent=active?'放射状光栅固定在画面表面；拖动时，不同方向的细纹依次亮起。':styleDescriptions[transitionStyle];
 document.querySelector('label[for="strength"]').textContent=active?'金箔反光强度':'镭射强度';
 document.querySelector('.panel-heading span').textContent=active?'固定画面 · 扇形光栅':'同一组照片 · F 版反光';
 $('#card').setAttribute('aria-label',active?'左右拖动卡面，观察纹理金箔反光':'左右拖动光栅卡片，也可使用观看角度滑块');
 $('.drag-hint').textContent=active?'← 拖动卡面，看放射细纹依次亮起 →':'← 按住卡面，慢慢左右拖动 →';
}
let lastSurfaceMode=mode;
document.querySelectorAll('[data-mode]').forEach(button=>button.addEventListener('click',()=>{
 if(mode!==lastSurfaceMode&&(mode==='textured'||lastSurfaceMode==='textured')){
  stopAuto();texturedSweepStart=null;
 }
 lastSurfaceMode=mode;
 syncTexturedControls();wake();
}));
$('#texturedExampleButton').onclick=()=>{
 stopAuto();texturedArtwork=-1;syncTexturedControls();wake();
};
document.querySelectorAll('[data-pos]').forEach(button=>{
 const oldClick=button.onclick;
 button.onclick=()=>{
  if(mode!=='textured'){oldClick();return;}
  stopAuto();texturedArtwork=+button.dataset.pos+1;syncTexturedControls();wake();
 };
});
const acceptChangingPhotos=acceptPhotos;
acceptPhotos=async function(files,index=null){
 await acceptChangingPhotos(files,index);
 if(mode==='textured'&&pictures.length){texturedArtwork=index===null?1:index;wake();}
};
if(new URLSearchParams(location.search).get('surface')==='textured'){
 mode='textured';
 document.querySelectorAll('[data-mode]').forEach(button=>button.classList.toggle('active',button.dataset.mode==='textured'));
}
lastSurfaceMode=mode;
syncTexturedControls();
