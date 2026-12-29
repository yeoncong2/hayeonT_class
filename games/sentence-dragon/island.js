// 문장 드래곤의 섬. 벡터와 입체 도형으로 그린 관절 모델.
function makeIsland(canvas) {
 const scene=new T.Scene(), camera=new T.OrthographicCamera(-4,4,4,-4,.1,80);
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.65));
 camera.position.set(0,5.6,17);camera.lookAt(0,1.56,0);
 const TAU=2*Math.PI,V=T.Vector3, cache=new Map();
 function material(color) {
   if(typeof color==='object')return color;
   if(!cache.has(color))cache.set(color,new T.MeshStandardMaterial({color,roughness:.7}));
   return cache.get(color);
 }
 function attach(parent,node,x=0,y=0,z=0){parent.add(node);node.position.set(x,y,z);return node}
 function group(p,...xyz){return attach(p,new T.Group(),...xyz)}
 function mesh(p,geo,c,...xyz){return attach(p,new T.Mesh(geo,material(c)),...xyz)}
 const orb=new T.SphereGeometry(1,28,18), small=new T.SphereGeometry(1,12,9);
 function ball(p,c,x,y,z,w,h=w,d=w){
   const o=mesh(p,w<.14?small:orb,c,x,y,z);o.scale.set(w,h,d);return o;
 }
 function cone(p,c,x,y,z,r,t,h){return mesh(p,new T.CylinderGeometry(t,r,h,24),c,x,y,z)}
 function arc(p,c,points,r){return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(a=>new V(...a))),20,r,8,false),c)}
 function gem(p,c,x,y,z,w,h){const g=mesh(p,new T.OctahedronGeometry(w),c,x,y,z);g.scale.y=h/w;return g}
 function inset(p,c,pts,depth){
   const shape=new T.Shape(); shape.moveTo(...pts[0]);
   pts.slice(1).forEach(pt=>shape.lineTo(...pt));shape.closePath();
   return mesh(p,new T.ExtrudeGeometry(shape,{depth,bevelSegments:4,bevelThickness:.035,bevelSize:.032}),c);
 }
 function ring(p,c,x,y,z,r,w){const o=mesh(p,new T.TorusGeometry(r,w,12,54),c,x,y,z);o.rotation.x=Math.PI/2;return o}
 const sky=new T.HemisphereLight(0xfff9ff,0xffe0c5,1.84);scene.add(sky);
 const light=attach(scene,new T.DirectionalLight(0xffefcc,2.12),-5,9,6);
 attach(scene,new T.DirectionalLight(0xfff2d8,2.55),3,6,-6);
 const skin=material('#4bc7ae'),deep=material('#238b87'),wing=material('#ffab57'),grass=material('#8ed467');
 const vanilla='#fff0bb',gold='#ffb235',pink='#ff8e91',ink='#38223a',white='#fffdf0';
 const eyeMat=new T.MeshStandardMaterial({color:0x24182c,roughness:.13});
 const whiteLight=new T.MeshBasicMaterial({color:0xffffff});
 const world=group(scene), land=group(world,0,-.25,0);
 ball(land,'#bf7751',0,-.59,0,3.38,.89,2.95);
 ball(land,'#50864e',0,-.28,0,3.52,.64,3);
 ball(land,grass,0,0,0,3.56,.47,3.04);
 const disc=document.createElement('canvas'); disc.width=disc.height=96;
 const ctx=disc.getContext('2d'),fade=ctx.createRadialGradient(48,48,0,48,48,48);
 fade.addColorStop(0,'#352333bc');fade.addColorStop(.55,'#35233360');fade.addColorStop(1,'#35233300');ctx.fillStyle=fade;ctx.fillRect(0,0,96,96);
 const shade=new T.MeshBasicMaterial({map:new T.CanvasTexture(disc),transparent:true,depthWrite:false});
 function shadow(p,x,y,z,w,d){const o=mesh(p,new T.PlaneGeometry(w,d),shade,x,y,z);o.rotation.x=-Math.PI/2;return o}
 const footShade=shadow(world,0,.245,.17,3.8,2.52);
 let seed=34;const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
 for(let i=0;i<60;i++){
   const a=i*2.4,r=2.2+rnd()*.95,x=Math.sin(a)*r,z=Math.cos(a)*r*.85;
   const y=.47*Math.sqrt(1-(r/3.56)**2);
   const leaf=ball(land,i%3?'#62ac53':'#bbdf69',x,y,z,.065,.08+rnd()*.14,.048);leaf.rotation.z=rnd()*1.7-.85;
   if(i%5===0){
     const f=group(land,x,y+.13,z); f.rotation.x=-.9;
     for(let j=0;j<5;j++)ball(f,i%2?white:'#ffad80',.09*Math.sin(j*TAU/5),.09*Math.cos(j*TAU/5),0,.071);
     ball(f,gold,0,0,.049,.068);
   }
 }
 for(const side of [-1,1]){
   for(let j=0;j<4;j++)ball(land,j%2?'#409a68':'#6abc69',side*(1.1+j*.51),.48,-1.38,.54,.46+rnd()*.59,.52);
   for(let j=0;j<3;j++){
    const p=group(land,side*(2.07+j*.29),.32,side*(j-.65)*.67);
    p.rotation.z=side*(.27-j*.26);
    if(side===1){
     cone(p,vanilla,0,.22,0,.1,.062,.4);
     ball(p,j===1?'#fb7052':'#ffa13b',0,.44,0,.26,.19,.26);
     for(let k=-1;k<2;k++)ball(p,white,.12*k,.52,.198-Math.abs(k)*.04,.045);
    }else gem(p,j===1?'#a68aff':'#61e1ef',0,.24,0,.23,j===1?.58:.4)
   }
 }
 const pet=group(world,0,.25,0),body=group(pet),head=group(body,0,1.84,.12);
 ball(body,skin,0,.9,0,.91,.93,.76);
 ball(body,vanilla,0,.79,.47,.665,.758,.39);
 const tail=group(body,.3,.47,-.25);
 for(let j=0;j<18;j++){
   const f=j/17;
   ball(tail,skin,1.69*f,.73*f**4,-.65*Math.sin(f*Math.PI),.41-.318*f);
   if(j%4===1)ball(tail,deep,1.69*f,.73*f**4+.36-.26*f,-.65*Math.sin(f*Math.PI),.09,.16,.1)
 }
 const tip=gem(tail,gold,1.7,.86,0,.18,.3);tip.rotation.z=-.28;
 const wings=[],eyes=[],arms=[],feet=[],horns=[],tufts=[],ears=[],arcs=[],stripes=[],branches=[];
 const tailBud=group(tail,1.7,.86,0);
 for(const k of [-1,1])ball(tailBud,wing,.096*k,0,0,.14,.27,.095).rotation.z=-k*.58;
 const stars=group(pet);
 for(let j=0;j<13;j++) {
  const a=j*TAU/13;
  const star=group(stars,1.94*Math.cos(a),1.72+Math.sin(a)*1.46,Math.sin(a*3)*.8);
  gem(star,whiteLight,0,0,0,.032,.122);
  gem(star,gold,0,0,0,.027,.082).rotation.z=1.57;
 }
 const seasonal=group(head,.74,.86,.61);
 const petal=material('#ffb5de');
 for(let i=0;i<6;i++)ball(seasonal,petal,.17*Math.cos(i*TAU/6),.17*Math.sin(i*TAU/6),0,.122,.12,.075);
 ball(seasonal,gold,0,0,.06,.13);

 for(const k of [-1,1]){
   const w=group(body,k*.52,1.29,-.22);wings.push(w);
   const rainbow=group(w);stripes.push(rainbow);
   ['#fa777d','#ffc343','#80eea8','#73e9ff','#cb84ff'].forEach((c,i)=>{
    arc(rainbow,c,[[.24,.12+.074*i,.15],[.61,.21+.086*i,.157],[1,.36+.114*i,.16]],.045)
   });
   const edge=[[0,0],[.38,.66],[1.1,1.06],[1.02,.72],[1.18,.32],[.87,.34],[.77,.03],[.4,.12],[.26,-.15]];
   inset(w,deep,edge,.07);inset(w,wing,edge.map(([x,y])=>[x*.83+.085,y*.76+.09]),.09);
   arc(w,deep,[[.05,.02,.13],[.44,.59,.13],[1.08,1.04,.12]],.06);
   arc(w,deep,[[.44,.59,.13],[.65,.42,.13],[.76,.055,.13]],.038);
   const leg=group(body,k*.59,.32,.49);feet.push(leg);
   ball(leg,skin,0,0,0,.39,.327,.464);
   for(let j=-1;j<=1;j++)ball(leg,vanilla,j*.133,-.04,.42-Math.abs(j)*.036,.079,.086,.1);
   const arm=group(body,k*.72,1.05,.42);arms.push(arm);arm.rotation.z=.37*k;
   ball(arm,skin,0,-.217,0,.235,.409,.22);
 }
 ball(head,skin,0,.24,0,1.16,1.01,.94);
 ball(head,skin,0,-.035,.09,1.196,.756,.965);
 for(const k of [-1,1]){
   const ear=group(head,k*.96,.56,0);ears.push(ear);ear.rotation.z=-k*.91;
   ball(ear,deep,0,.19,0,.223,.46,.183);
   ball(ear,wing,0,.21,.103,.159,.334,.102);
   const horn=group(head,k*.65,.93,-.15);horn.rotation.z=-k*.38;horns.push(horn);
   const branch=group(horn,0,.28,0);branches.push(branch);
   arc(branch,gold,[[0,0,0],[k*.17,.088,.04],[k*.24,.36,.035]],.052);
   ball(branch,wing,k*.24,.36,.035,.07);
   cone(horn,vanilla,0,.236,0,.208,.049,.599);ball(horn,vanilla,0,.525,0,.052);
   ring(horn,gold,0,.07,0,.168,.036);
   const eye=group(head,k*.509,.249,.867);eye.rotation.y=.355*k;eyes.push(eye);
   const smile=arc(head,ink,[[k*.36,.23,.99],[k*.50,.32,.97],[k*.65,.23,.88]],.035);
   arcs.push(smile);
   ball(eye,eyeMat,0,0,0,.178,.243,.111);
   ball(eye,'#754532',0,-.106,.037,.143,.111,.069);
   ball(eye,whiteLight,-.052,.09,.104,.06);
   ball(eye,whiteLight,.055,-.065,.109,.027);
   ball(head,pink,k*.728,-.014,.82,.162,.082,.043).rotation.y=k*.6;
 }
 ball(head,vanilla,0,-.141,.856,.613,.355,.34);
 for(const k of [-1,1])ball(head,deep,k*.192,-.011,1.16,.037,.047,.025);
 const mouth=group(head,0,-.236,1.185);
 arc(mouth,ink,[[-.15,.043,-.019],[0,-.018,0],[.15,.043,-.019]],.018);
 const openMouth=ball(mouth,ink,0,0,0,.128,.094,.028);
 const tongue=ball(mouth,pink,0,-.043,.013,.08,.045,.02);
 for(let i=0;i<3;i++)tufts.push(gem(head,i===1?gold:deep,(i-1)*.18,.875-Math.abs(i-1)*.085,.74,.073,i===1?.145:.09));
 const hat=group(head,0,1.15,0),bow=group(head,.88,.83,.51),specs=group(head),crown=group(head,0,1.18,0);
 ball(hat,'#c95536',0,.066,0,.55,.22,.55);ball(hat,'#ffbc44',0,.295,0,.075);hat.rotation.z=.14;
 for(const k of [-1,1]){
   ball(bow,'#ff6385',k*.165,0,0,.2,.149,.113).rotation.z=.2*k;
   const glass=ring(specs,ink,k*.503,.258,.994,.329,.032);glass.rotation.x=0;glass.rotation.y=k*.25;
 }
 arc(specs,ink,[[-.19,.25,1.06],[0,.32,1.13],[.19,.25,1.06]],.022);
 ball(bow,'#ffc856',0,0,.075,.109);bow.rotation.z=-.54;
 cone(crown,gold,0,.105,0,.31,.4,.23);
 for(let j=0;j<6;j++){
  const a=j*TAU/6;cone(crown,gold,.335*Math.sin(a),.282,.335*Math.cos(a),.16,.016,.26);
  ball(crown,vanilla,.335*Math.sin(a),.424,.335*Math.cos(a),.045);
 }
 gem(crown,'#f13a66',0,.168,.37,.07,.112);
 const shell=group(pet,0,.03,.21);
 ball(shell,'#ffeccc',0,.49,0,1.16,.67,1.055);
 for(let j=0;j<14;j++){
   const a=j*TAU/14;
   cone(shell,'#ffeccc',Math.cos(a)*.96,.814,Math.sin(a)*.925,.29,.074,.36+(j%3)*.11);
   ball(shell,j%2?gold:'#eb9461',Math.cos(a)*1.147,.46+(j%2)*.19,Math.sin(a)*1.034,.098);
 }
 const snack=group(world,0,0,2);
 ball(snack,'#ff493d',0,0,0,.24,.21,.23);ball(snack,'#65b242',.06,.234,0,.14,.056,.071).rotation.z=.56;
 const bubbles=Array.from({length:14},(_,i)=>ball(world,new T.MeshStandardMaterial({color:0xaafaff,transparent:true,opacity:.64}),0,0,0,.055+.025*(i%4)));
 let state,signature,action='',start=0,then=0,turn=0,aim=0,tilt=0,t=0,raf;
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 function update(s){
   const key=JSON.stringify(s);
   if(key===signature)return;
   signature=key;state=s;const {palette,stage,wear,background,night}=s;
   skin.color.set(palette[0]);deep.color.set(palette[1]);wing.color.set(palette[2]);
   const parts=s.parts||[0,0,0,0,0,0], rare=s.rare||0;
   stars.visible=rare===3;
   stripes.forEach(g=>g.visible=rare===1);
   seasonal.visible=wear===4;
   petal.color.set(['#9fe4fa','#ff99b4','#ffcd4c','#fc835d'][s.season||0]);
   if(rare===4){skin.color.set('#eeaaff');deep.color.set('#4361cb');wing.color.set('#62e9ff')}
   eyeMat.color.set(rare===2?'#6a33ac':'#24182c');
   body.scale.setScalar(stage===0?.79:.81+stage*.039);
   body.scale.x*=[1,1.13,.88][parts[5]];
   body.scale.y*=[1,.94,1.05][parts[5]];
   tail.scale.setScalar([1,1.13,.92][parts[2]]);
   tailBud.visible=parts[2]===2;
   tip.visible=!tailBud.visible;
   ears.forEach((e,i)=>{
    e.rotation.z=(i?1:-1)*[-.91,-.39,-1.74][parts[3]];
    e.scale.y=[1,1.5,1.12][parts[3]];
   });
   sky.intensity=night?1.5:1.84;light.intensity=night?1.45:2.12;
   grass.color.set(['#97d966','#ffaeae','#8edbd9','#b0a2f3'][background]);
   shell.visible=!stage;tail.visible=stage>1;
   head.scale.setScalar(1.05-stage*.028);
   horns.forEach((o,i)=>{
     o.scale.y=(.42+stage*.16)*[1,1.34,.94][parts[0]];
     o.rotation.z=(i?1:-1)*[-.38,-.63,-.19][parts[0]];
     o.children[0].material=material(rare===2?gold:vanilla);
     o.children[1].material=o.children[0].material;
     branches[i].visible=parts[0]===2;
   });
   tufts.forEach(o=>o.visible=stage>=3);
   hat.visible=wear===1;bow.visible=wear===2;specs.visible=wear===3;crown.visible=stage===5&&wear!==1;
   draw(performance.now(),true);
 }
 function resize(){
  const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
  renderer.setSize(w,h,false);
  const size=Math.max(5.72,5.65*h/w);
  camera.top=size*.53;camera.bottom=-size*.47;
  camera.right=size*w/h/2;camera.left=-camera.right;camera.updateProjectionMatrix();
  if(state)draw(performance.now(),true);
 }
 function draw(now,force){
   if(!state)return;
   const slow=motion.matches||state.still;
   if(!force&&(document.querySelector("dialog[open]")||document.hidden||now-then<35||slow&&!action))return;
   then=now;t=slow?0:now/1000;
   const dt=(now-start)/1000;
   if(dt>2.3||slow)action='';
   const wave=Math.sin(Math.PI*Math.min(dt/2.3,1)),eat=action==='feed',nap=action==='sleep',play=action==='play'||action==='up',love=action==='pet',bath=action==='wash';
   const breathe=Math.sin(t*2.35),blink=t%4.3;
   turn+=(aim-turn)*.085;
   pet.rotation.y=slow?-.18:-.21+turn+Math.sin(t*.55)*.089+(play?TAU*(1-Math.cos(Math.min(dt/1.62,1)*Math.PI))*.5:0);
   // 잠시 옆으로 걸어 나갔다가 둥지 중앙으로 돌아온다.
   const walk=(state.stage&&!slow&& !action)?Math.max(0,Math.sin(t*.48))**3:0;
   const stride=Math.sin(t*10)*walk;
   pet.position.x=footShade.position.x=.51*walk;
   pet.rotation.y+=Math.cos(t*.48)*1.28*walk;
   pet.position.y=.244+(play?wave*.68:0)+.068*Math.abs(stride);
   footShade.scale.setScalar(play?1-wave*.4:1);
   body.position.y=(state.stage===0?.38:0)+breathe*.026-(nap?.21*wave:0);
   head.rotation.z=love?.2*Math.sin(dt*8):nap?wave*.28:.033*Math.sin(t*1.62);
   head.rotation.x=(eat?.31*Math.abs(Math.sin(dt*5)):nap?.36*wave:.03*breathe)+(slow?0:tilt);
   head.rotation.y=slow?0:turn*.5;
   const parts=state.parts||[0,0,0,0,0,0];
   const happy=nap||love||parts[4]===2;
   eyes.forEach((e,i)=>{
     e.visible=!happy;arcs[i].visible=happy;
     e.rotation.z=parts[4]===1?(i?1:-1)*.39:0;
     e.scale.y=!slow&&blink<.134?.08:parts[4]===1?.74:1;
   });
   stars.rotation.z=t*.38;
   openMouth.visible=tongue.visible=(eat&&Math.sin(dt*10)>.1)||play||love;
   tail.rotation.y=.23*Math.sin(t*2.15);
   arms.forEach((a,j)=>a.rotation.x=.28+(love||play?1.6+.5*Math.sin(t*11+j):.06*breathe));
   feet.forEach((l,j)=>{
     l.rotation.x=play?.44*Math.sin(dt*10+j*3):stride*(j?1:-1)*.29;
     l.position.y=.32+Math.max(0,stride*(j?1:-1))*.135;
     l.position.z=.49+Math.cos(t*10)*walk*(j?1:-1)*.13;
   });
   wings.forEach((w,j)=>{
     const k=j?1:-1;
     w.visible=state.stage>=1;
     const size=.77+.082*state.stage;
     w.scale.set(k*size*[1,1.25,.86][parts[1]],size*[1,.84,1.38][parts[1]],size);
     w.rotation.y=k*(.45+Math.sin(t*(play?14:3))*(play?.57:.22));
     w.rotation.z=k*(-.21+.1*breathe+(play?.19:0));
   });
   snack.visible=eat&&dt<1.41;
   if(snack.visible)snack.position.set(.8-.98*dt/1.4,.6+1.2*dt,1.71-.32*dt);
   bubbles.forEach((b,j)=>{b.visible=bath;if(bath)b.position.set(Math.sin(j*7)*1.37, .36+(dt*1.7+j*.54)%3.6,1.2+Math.cos(j));});
   renderer.render(scene,camera);
 }
 function frame(now){raf=requestAnimationFrame(frame);draw(now)}
 const observer=new ResizeObserver(resize);observer.observe(canvas);resize();raf=requestAnimationFrame(frame);
 canvas.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;const rect=canvas.getBoundingClientRect();aim=((e.clientX-rect.left)/rect.width-.5)*1.4;tilt=((e.clientY-rect.top)/rect.height-.5)*.32});
 canvas.addEventListener('pointerleave',()=>{aim=tilt=0});
 return {update,capture(){draw(performance.now(),true);return canvas},react(a){action=a;start=performance.now();draw(start,true)}};
}
