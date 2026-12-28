(function(){
 'use strict';
 const scene=i=>'./assets/intro987/scene-0'+(i+1)+'.webp';
 function render(host,i){
  const img=new Image();
  img.className='storyPicture928 cinematic929 introPhoto987';
  img.alt='';img.decoding='async';
  img.onerror=()=>{img.hidden=true};
  img.src=scene(i);host.replaceChildren(img);
  if(i<8){const next=new Image();next.src=scene(i+1)}
 }
 window.ucIntro987={render};
})();
