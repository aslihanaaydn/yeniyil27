(()=>{
    'use strict';
    const can=document.getElementById('scene'),ctx=can.getContext('2d'),star=document.getElementById('star'),dialog=document.getElementById('surprise');
    const twoPI=2*Math.PI, reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    let seed=2027;function rand(){seed=(seed*16807)%2147483647;return seed/2147483647}
    let W,H,D,scale,scaleY,cx,base,t0=performance.now(),lastFrame=-1000;
    const tree=[],ribbon=[],floor=[],snow=[],ornaments=[];
    const colors=['#ff618c','#ff344b','#ffc347','#ffdc84','#ff8fd1','#fff2ad'];
// Shape the cone as overlapping, scalloped tiers to give a real tree silhouette.
    function radius(y,a){return (1-y)*.64*(.83+.17*Math.cos(y*twoPI*7))*(.94+.06*Math.cos(a*6+y*19));}
    for(let i=0;i<8640;i++){let y=rand(),a=rand()*twoPI,r=radius(y,a)*(.65+.35*rand());tree.push({y,a,r,phase:rand()*twoPI,size:.4+rand()*1.6,c:rand()>.86?(rand()>.5?'#98ffd2':'#e0ffc8'):(rand()>.5?'#2ba66e':'#4ce99f')})}
    for(let i=0;i<2020;i++){let y=i/2019,a=y*twoPI*6.3,r=radius(y,a)*1.03;ribbon.push({y,a:a+.1*(rand()-.5),r:r+.012*rand(),phase:rand()*twoPI,size:.85+rand()*1.8,c:colors[i%colors.length]})}
    for(let i=0;i<156;i++){let y=.1+rand()*.78,a=rand()*twoPI;ornaments.push({y,a,r:radius(y,a)*1.02,c:colors[i%colors.length],size:3.2+rand()*5.5,ball:i%3!==0,phase:rand()*twoPI})}
    for(let i=0;i<2000;i++){let a=rand()*twoPI,r=.16+Math.sqrt(rand())*.86;floor.push({a,r,y:-.025,phase:rand()*twoPI,size:.35+rand()*1.5,c:rand()>.12?'#ffce73':'#ff6d9c'})}
    for(let i=0;i<150;i++)snow.push({x:rand(),y:rand(),r:.35+rand()*1.6,s:.012+rand()*.036,phase:rand()*twoPI})
// Three-dimensional neon decorations, orbiting with the tree instead of a fixed overlay.
    const decorations=[];
    const jewelColors=['#ff397c','#58cfff','#ffd04e','#68ffae','#f17dff','#ff7949','#8a9dff','#ff9edc'];
    const ribbonColors=['#ffdc8e','#ffbde5','#fff7bc','#fef5d2','#70fff5','#fff5cf','#ffbfdf','#fce66c'];
    function pointSet(){return []}
    function pt(list,x,y,z,c,a=1,s=1){list.push({x,y,z,c,a,s,phase:rand()*twoPI});}
    function edge(list,a,b,c,n=18,size=1.25){for(let k=0;k<=n;k++){const t=k/n;pt(list,a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t,c,1,size)}}
    function sphere(list,cy,r,c,n){const golden=Math.PI*(3-Math.sqrt(5));for(let i=0;i<n;i++){let u=1-2*(i+.5)/n,a=i*golden,k=Math.sqrt(1-u*u);pt(list,k*Math.cos(a)*r,cy+u*r,k*Math.sin(a)*r,c,.55+rand()*.45,.7+rand()*.7)}}
    function ring(list,y,r,c,n=90,thick=.0025){for(let i=0;i<n;i++){let a=i*twoPI/n;pt(list,Math.cos(a)*r,y+(rand()-.5)*thick,Math.sin(a)*r,c,1,1.45)}}
    function disk(list,y,r,c,n){for(let i=0;i<n;i++){let a=rand()*twoPI,k=Math.sqrt(rand())*r;pt(list,Math.cos(a)*k,y,Math.sin(a)*k,c,.75,1.05)}}
    function gift(w,h,c,rc){
        const list=pointSet(),d=w*.82;
// All six colored faces, luminous edges and intersecting ribbon strips.
        for(let i=0;i<900;i++){let u=rand(),v=rand(),f=i%6,x,y,z;
            if(f<2){x=(f?1:-1)*w/2;y=u*h;z=(v-.5)*d}
            else if(f<4){z=(f%2?1:-1)*d/2;y=u*h;x=(v-.5)*w}
            else{x=(u-.5)*w;z=(v-.5)*d;y=f===4?h:0}
            const stripe=(f<2?Math.abs(z)<d*.105:f<4?Math.abs(x)<w*.105:Math.abs(x)<w*.105||Math.abs(z)<d*.105);
            pt(list,x,y,z,stripe?rc:c,stripe?1:.78+rand()*.22,stripe?1.6:1.12+rand()*.55)
        }
        const corners=[[-w/2,0,-d/2],[w/2,0,-d/2],[w/2,0,d/2],[-w/2,0,d/2],[-w/2,h,-d/2],[w/2,h,-d/2],[w/2,h,d/2],[-w/2,h,d/2]];
        for(let k=0;k<4;k++){edge(list,corners[k],corners[(k+1)%4],c,20,1.35);edge(list,corners[k+4],corners[(k+1)%4+4],c,23,1.6);edge(list,corners[k],corners[k+4],c,19,1.45)}
// Glowing ribbon loops and short tails on the lid.
        for(const sign of [-1,1])for(let i=0;i<=55;i++){let a=i*twoPI/55;pt(list,sign*w*.20*(1-Math.cos(a)),h+w*.20*Math.sin(a)**2,w*.13*Math.sin(a),rc,1,1.65)}
        edge(list,[0,h,0],[-w*.27,h+w*.04,d*.37],rc,22,1.4);edge(list,[0,h,0],[w*.27,h+w*.03,d*.36],rc,22,1.4);
        return list
    }
    function snowy(){
        const list=pointSet(),ice='#c5f5ff',white='#fff9ed',red='#ff3972';
        sphere(list,.083,.083,ice,740);sphere(list,.201,.060,white,470);
        for(let i=0;i<100;i++){let a=rand()*twoPI;pt(list,Math.cos(a)*.064,.147+rand()*.022,Math.sin(a)*.064,red,1,1.45)}
        ring(list,.15,.068,red,90,.008);ring(list,.167,.062,'#ff8aab',70,.005);
        for(let i=0;i<65;i++)pt(list,.04+rand()*.025,.095+rand()*.055,.069,red,1,1.2);
        for(const x of [-.021,.021])for(let i=0;i<22;i++){let a=rand()*twoPI,r=Math.sqrt(rand())*.008;pt(list,x+Math.cos(a)*r,.215+Math.sin(a)*r,.058,'#2a8dff',1,1.45)}
        for(let i=0;i<44;i++){let a=i*twoPI/44;pt(list,.031*Math.cos(a),.188-.012*Math.sin(a),.052,'#65ddff',1,1.15)}
        for(let i=0;i<80;i++){let v=rand(),a=rand()*twoPI,r=.011*(1-v);pt(list,r*Math.cos(a),.201+r*Math.sin(a),.056+v*.046,'#ffad3d',1,1.5)}
        for(const y of [.055,.085,.115])for(let i=0;i<16;i++){let a=rand()*twoPI,r=Math.sqrt(rand())*.007;pt(list,r*Math.cos(a),y+r*Math.sin(a),Math.sqrt(Math.max(0,.083**2-(y-.083)**2))+.003,'#ff6b95',1,1.2)}
        for(const sign of [-1,1]){edge(list,[sign*.059,.12,0],[sign*.12,.168,.009],'#ffd987',34,1.2);edge(list,[sign*.104,.151,.006],[sign*.1,.19,.005],'#ffc778',18,1.2);edge(list,[sign*.104,.151,.006],[sign*.137,.153,.005],'#ffc778',18,1.2)}
// Neon-outlined stovepipe hat.
        disk(list,.25,.068,'#80a5ff',130);ring(list,.251,.07,'#adc7ff',110);
        for(let i=0;i<210;i++){let a=rand()*twoPI;pt(list,Math.cos(a)*.039,.253+rand()*.055,Math.sin(a)*.039,'#2e68da',.72,1.05)}
        disk(list,.307,.039,'#517ef2',100);ring(list,.307,.04,'#b2d0ff',80);ring(list,.258,.041,red,75,.006);ring(list,.268,.041,red,65,.005);
        return list
    }
// More ornaments: three-dimensional Santa, reindeer and red/white candy canes.
    function ellipsoid(list,x,y,z,rx,ry,rz,c,n,size=1){
        const golden=Math.PI*(3-Math.sqrt(5));
        for(let i=0;i<n;i++){const u=1-2*(i+.5)/n,a=i*golden,k=Math.sqrt(1-u*u);pt(list,x+Math.cos(a)*k*rx,y+u*ry,z+Math.sin(a)*k*rz,c,.72+rand()*.28,size*(.8+rand()*.5))}
    }
    function santa(){
        const list=pointSet(),red='#ff2859',white='#fff3dd',gold='#ffda72',blue='#5b97ff';
// The bright red coat, fur trim, belt and mittens.
        ellipsoid(list,0,.12,0,.077,.093,.057,red,620,1.13);
        ring(list,.062,.058,white,120,.009);ring(list,.16,.065,white,75,.009);
        ring(list,.098,.07,blue,75,.011);
        for(let i=0;i<52;i++){let a=i*twoPI/52;pt(list,.014*Math.cos(a),.098+.013*Math.sin(a),.060,gold,1,1.7)}
        for(const side of [-1,1]){
            ellipsoid(list,side*.037,.037,.006,.028,.037,.034,red,125,.95);
            ellipsoid(list,side*.039,.016,.02,.032,.016,.042,blue,100,1.0);
            edge(list,[side*.049,.155,0],[side*.105,.114,.025],red,40,2.2);
            ellipsoid(list,side*.10,.113,.027,.018,.018,.018,white,75,1.15)
        }
// Face, moustache, beard and a pointed Santa hat with pom-pom.
        ellipsoid(list,0,.217,.002,.052,.049,.046,'#ffd8ad',340,1.1);
        ellipsoid(list,0,.185,.028,.059,.045,.033,white,440,1.2);
        for(const side of [-1,1])ellipsoid(list,side*.016,.204,.05,.024,.011,.012,white,85,1.2);
        ellipsoid(list,0,.22,.048,.010,.010,.011,'#ff91a8',70,1.4);
        for(const side of [-1,1])ellipsoid(list,side*.018,.233,.043,.006,.007,.006,blue,35,1.5);
        for(let i=0;i<360;i++){let v=rand(),a=rand()*twoPI,r=.052*(1-v);pt(list,Math.cos(a)*r+.025*v,.251+.078*v,Math.sin(a)*r,red,.93,1.2)}
        ring(list,.251,.053,white,130,.007);
        ellipsoid(list,.026,.33,0,.014,.015,.014,white,100,1.25);
        return list
    }
    function deer(){
        const list=pointSet(),body='#ffc669',edgeGold='#fff1a3',hoof='#ffb46c',green='#5fffd3';
        ellipsoid(list,-.018,.102,0,.078,.047,.033,body,500,1.2);
        ellipsoid(list,.048,.151,0,.027,.055,.024,body,240,1.1);
        ellipsoid(list,.079,.197,0,.038,.028,.026,body,260,1.15);
        ellipsoid(list,.106,.183,0,.024,.014,.021,edgeGold,120,1.1);
// Rudolph's red nose is visible from all directions.
        ellipsoid(list,.128,.185,0,.010,.010,.010,'#ff3266',75,1.7);
        for(const side of [-1,1]){
            ellipsoid(list,.077,.219,side*.026,.015,.026,.007,body,90,1.1);
            ellipsoid(list,.09,.203,side*.025,.005,.005,.005,'#eeffff',20,1.4);
            const z=side*.021;
            for(const x of [-.066,.034]){
                edge(list,[x,.087,z],[x-.008,.045,z],body,23,1.7);
                edge(list,[x-.008,.045,z],[x+.002,.009,z],edgeGold,23,1.65);
                edge(list,[x+.002,.009,z],[x+.016,.006,z],hoof,13,1.6)
            }
            edge(list,[.065,.219,z],[.052,.263,z*1.8],edgeGold,25,1.45);
            edge(list,[.052,.263,z*1.8],[.064,.298,z*2.2],edgeGold,22,1.45);
            edge(list,[.052,.263,z*1.8],[.022,.28,z*2],edgeGold,18,1.45);
            edge(list,[.058,.28,z*2],[.044,.31,z*2.2],edgeGold,16,1.45);
            edge(list,[.061,.249,z*1.4],[.088,.263,z*2.3],edgeGold,15,1.45)
        }
        edge(list,[-.088,.109,0],[-.116,.145,0],edgeGold,24,1.65);
        for(let i=0;i<90;i++){let a=i*twoPI/90;pt(list,.052+.025*Math.cos(a),.139,.027*Math.sin(a),green,1,1.45)}
        ellipsoid(list,.067,.135,.027,.009,.009,.009,'#ffdf75',44,1.35);
        return list
    }
    function cane(){
        const list=pointSet(),red='#ff365f',white='#fff7e8',r=.025,y=.145;
// Curved hook plus straight stem, with spiral alternating stripes.
        const nodes=[];
        for(let i=0;i<=48;i++)nodes.push([-.01,.035+i/48*.11,0]);
        for(let i=1;i<=40;i++){let a=Math.PI-i/40*Math.PI;nodes.push([.015+r*Math.cos(a),y+r*Math.sin(a),0])}
        for(let i=0;i<=9;i++)nodes.push([.04,.145-i*.0025,0]);
        for(let i=0;i<nodes.length;i++){
            const [x,y,z]=nodes[i],color=Math.floor(i/8)%2?red:white;
            for(let j=0;j<7;j++){let a=j*twoPI/7;pt(list,x+.006*Math.cos(a),y,z+.006*Math.sin(a),color,1,1.15)}
        }
        return list
    }
    const candyOnTree=[];
    for(let i=0;i<20;i++){let y=.15+rand()*.72,a=rand()*twoPI;candyOnTree.push({y,a,r:radius(y,a)*1.05,tilt:(rand()-.5)*.45})}
    function drawTreeCandy(rot,t,build){
        for(const p of candyOnTree){
            const [x,y,z]=p3(p.a,p.r,p.y,rot,build);
            if(z<.015)continue;
            const u=Math.max(7,scale*.04),r=u*.26,ct=Math.cos(p.tilt),st=Math.sin(p.tilt);
            const coords=[];
            for(let i=0;i<=20;i++)coords.push([-.5*r,u*.5-i/20*u*.68]);
            for(let i=1;i<=18;i++){const a=Math.PI-i/18*Math.PI;coords.push([.5*r+r*Math.cos(a),-u*.18-r*Math.sin(a)])}
            for(let i=1;i<=5;i++)coords.push([r*1.5,-u*.18+i*u*.06]);
            for(let i=0;i<coords.length;i++){
                const [xx,yy]=coords[i],color=Math.floor(i/4)%2?'#ff345f':'#fff4d9';
                let px=x+xx*ct-yy*st,py=y+xx*st+yy*ct;
                const d=Math.max(1.3,scale*.0046);
                dot(px,py,d*3,color,.115*build);dot(px,py,d,color,.95*build)
            }
        }
    }
// Irregular clusters on the ground rather than rigid concentric rows.
    function addDecoration(kind,angle,radius,points){
        const halfX=Math.max(...points.map(p=>Math.abs(p.x)));
        const halfZ=Math.max(...points.map(p=>Math.abs(p.z)));
        const height=Math.max(...points.map(p=>p.y));
        decorations.push({kind,angle,radius,points,extent:Math.hypot(halfX,halfZ),height});
    }
    addDecoration('snowman',1.38,.81,snowy());
    addDecoration('santa',3.62,.79,santa());
    addDecoration('deer',4.12,.87,deer());
    addDecoration('deer',4.53,.69,deer());
    addDecoration('cane',2.16,.71,cane());
    addDecoration('cane',5.69,.92,cane());
    const scattered=[
        [.01,.81,.16,.17],[.35,.98,.15,.13],[.78,.62,.13,.13],
        [2.36,.90,.18,.18],[2.79,.61,.13,.14],[3.02,.91,.17,.19],
        [4.73,.90,.18,.13],[5.03,.59,.12,.12],[5.35,.78,.17,.17],
        [5.90,.65,.14,.16],[6.05,.94,.16,.18],[.53,.47,.11,.10]
    ];
    scattered.forEach(([a,r,w,h],i)=>{
        addDecoration('gift',a,r,gift(w,h,jewelColors[i%8],ribbonColors[i%8]));
    });
    function orbitProjection(o,rot){
        const a=o.angle+rot,sn=Math.sin(a),cs=Math.cos(a);
        const fit=Math.min(1,W*.455/(scale*(o.radius+o.extent+.035)));
        const gx=cx+cs*o.radius*scale*fit,gy=base+sn*o.radius*scale*.20;
        const actor=o.kind==='snowman'||o.kind==='santa';
// Santa and the snowman look toward the viewer throughout their orbit.
        const hw=o.extent*scale*(actor?1:fit)*1.12,h=o.height*scale;
        return {o,a,sn,cs,fit,gx,gy,depth:sn*o.radius,actor,hw,h};
    }
    function ellipse(x,y,rx,ry,col){
        ctx.fillStyle=col;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,twoPI);ctx.fill()
    }
    function figureCore(q,fade){
        const {o,gx,gy}=q;const scale=q.unit;
        ctx.globalAlpha=fade;ctx.globalCompositeOperation='source-over';
// A connected, translucent but non-additive core holds each character together.
// Gifts are never allowed within these silhouettes.
        if(o.kind==='snowman'){
            ellipse(gx,gy-.083*scale,.084*scale,.084*scale,'rgba(25,46,65,0.86)');
            ellipse(gx,gy-.201*scale,.061*scale,.061*scale,'rgba(35,60,78,0.88)');
            ctx.fillStyle='rgba(140,18,52,0.88)';ctx.fillRect(gx-.064*scale,gy-.169*scale,.128*scale,.021*scale)
        }else{
            ellipse(gx,gy-.12*scale,.077*scale,.093*scale,'rgba(72,8,34,0.90)');
            ellipse(gx,gy-.217*scale,.052*scale,.049*scale,'rgba(118,67,48,0.84)');
            ellipse(gx,gy-.185*scale-.006*scale,.059*scale,.045*scale,'rgba(60,49,55,0.86)');
        }
        ctx.globalCompositeOperation='screen';
    }
// Cache each luminous ornament once. Every animation frame moves a finished
// sprite instead of redrawing thousands of points and solving collisions.
    const SPRITE_SCALE=600;
    function bakeDecoration(o){
        const actor=o.kind==='snowman'||o.kind==='santa';
        const a=o.kind==='gift'?.97:-Math.PI/2,cs=Math.cos(a),sn=Math.sin(a);
        const samples=o.points.map(p=>{
            const x=actor?p.x:cs*p.z-sn*p.x;
            const z=actor?p.z:sn*p.z+cs*p.x;
            return {x:x*SPRITE_SCALE,y:(z*.20-p.y)*SPRITE_SCALE,p};
        });
        let minX=Infinity,minY=Infinity,maxX=-Infinity,maxY=-Infinity;
        for(const s of samples){minX=Math.min(minX,s.x);minY=Math.min(minY,s.y);maxX=Math.max(maxX,s.x);maxY=Math.max(maxY,s.y)}
        const pad=10,ox=minX-pad,oy=minY-pad,canvas=document.createElement('canvas');
        canvas.width=Math.ceil(maxX-minX+pad*2);canvas.height=Math.ceil(maxY-minY+pad*2);
        const pen=canvas.getContext('2d');pen.globalCompositeOperation='screen';
        for(const {x,y,p} of samples){
            const dx=x-ox,dy=y-oy,r=p.s*(SPRITE_SCALE/360)*(actor?1.08:1);
            const alpha=Math.min(1,p.a*(actor?.96:1));
            pen.fillStyle=p.c;
            if(p.phase<1.25||p.s>1.6){
                pen.globalAlpha=alpha*.085;pen.fillRect(dx-r*1.75,dy-r*1.75,r*3.5,r*3.5)
            }
            pen.globalAlpha=alpha;pen.fillRect(dx-r*.5,dy-r*.5,r,r)
        }
        pen.globalAlpha=1;
        return {canvas,ox,oy};
    }
    for(const o of decorations)o.sprite=bakeDecoration(o);
// Fixed orbital slots. Nothing moves sideways, vanishes, or changes lanes.
// Gift and figure sprites are generated once and then simply translated.
    let frameOrbit=[];
    let stageMetrics=null;
    function configureOrbits(){
        const gifts=decorations.filter(o=>o.kind==='gift');
        const props=decorations.filter(o=>o.kind!=='gift');
        const find=kind=>props.find(o=>o.kind===kind);
        const deerList=props.filter(o=>o.kind==='deer');
        const caneList=props.filter(o=>o.kind==='cane');
        // Two distinct elliptical lanes. A little fixed radial variation gives a
        // natural scattered layout without any live collision solver.
        const outer=[find('snowman'),gifts[0],gifts[1],caneList[0],gifts[2],find('santa'),deerList[0],deerList[1],gifts[3],gifts[4],caneList[1],gifts[5],gifts[6],gifts[7]];
        const inner=gifts.slice(8);
        outer.forEach((o,i)=>{
            o.angle=Math.PI/2+i*twoPI/outer.length;
            o.radius=o.kind==='gift'?.90+.04*(i%3):1.0;
            o.sizeFactor=o.kind==='gift'?.88:o.kind==='cane'?.85:1.0;
            o.groundOffset=0;
        });
        inner.forEach((o,i)=>{
            o.angle=Math.PI/2+.23+i*twoPI/inner.length;
            o.radius=.58+.035*(i%2);o.sizeFactor=.80;o.groundOffset=-.022;
        });
    }
    configureOrbits();
    function resizeOrbitStage(){
        // All object bounds, not merely their center points, must stay in view.
        const unit=Math.min(W*.34,H*.46,scale*.77);
        let maxSide=0,maxUp=0,maxDown=0;
        for(const o of decorations){
            const sp=o.sprite,f=unit*o.sizeFactor/SPRITE_SCALE;
            maxSide=Math.max(maxSide,-sp.ox*f,(sp.canvas.width+sp.ox)*f);
            maxUp=Math.max(maxUp,-sp.oy*f);
            maxDown=Math.max(maxDown,(sp.canvas.height+sp.oy)*f);
        }
        const centerY=H*.785;
        const pad=Math.max(8,W*.018);
        const rx=Math.max(12,Math.min(W*.42,scale*.95,W/2-pad-maxSide));
        const ry=Math.max(8,Math.min(H*.14,scale*.26,H*.94-centerY-maxDown,centerY-H*.23-maxUp));
        stageMetrics={unit,rx,ry,centerY,pad,maxSide,maxUp,maxDown};
    }
    function orbitLayout(rot){
        const m=stageMetrics;
        return decorations.map(o=>{
            const a=o.angle+rot;
            const gx=cx+Math.cos(a)*m.rx*o.radius;
            const gy=m.centerY+Math.sin(a)*m.ry*o.radius+(o.groundOffset||0)*H;
            return {o,gx,gy,depth:Math.sin(a)*o.radius,unit:m.unit*o.sizeFactor,actor:o.kind==='snowman'||o.kind==='santa'}
        }).sort((a,b)=>a.depth-b.depth)
    }
    function orbitDecor(rot,t,build,pass){
        if(pass==='back'){frameOrbit=orbitLayout(rot);return}
        for(const q of frameOrbit){
            // Every package, reindeer and candy cane is drawn on every frame. Characters
            // are composited last for a clearly readable outline.
            if((pass==='actors')!==q.actor)continue;
            const {o,gx,gy,actor}=q,s=o.sprite,ratio=q.unit/SPRITE_SCALE;
            if(actor)figureCore(q,1);
            ctx.globalCompositeOperation='screen';
            ctx.globalAlpha=1;
            ctx.drawImage(s.canvas,gx+s.ox*ratio,gy+s.oy*ratio,s.canvas.width*ratio,s.canvas.height*ratio);
        }
        ctx.globalAlpha=1
    }

// Batch the 8,640 green points by color and opacity to minimize Canvas state changes.
    const treePalette=['#98ffd2','#e0ffc8','#2ba66e','#4ce99f'];
    const treeColorMap=new Map(treePalette.map((c,i)=>[c,i]));
    for(const p of tree)p.colorIndex=treeColorMap.get(p.c)??2;
    const foliageBuckets=Array.from({length:treePalette.length*6},()=>[]);
    function drawTreeFast(rot,t,build){
        const sizing=Math.max(.72,scale/410);
        for(const bucket of foliageBuckets)bucket.length=0;
        for(const p of tree){
            const [x,y,z]=p3(p.a,p.r,p.y,rot,build),b=.23+.6*(z/p.r+1)/2;
            const alpha=b*(.5+.5*(.5+.5*Math.sin(p.phase+t*2.5)));
            const level=Math.max(0,Math.min(5,Math.round(alpha*6)-1));
            const r=p.size*sizing;
            foliageBuckets[p.colorIndex*6+level].push(x-r/2,y-r/2,r);
        }
        for(let c=0;c<treePalette.length;c++){
            ctx.fillStyle=treePalette[c];
            for(let l=0;l<6;l++){
                ctx.globalAlpha=(l+1)/6;
                const b=foliageBuckets[c*6+l];
                for(let k=0;k<b.length;k+=3)ctx.fillRect(b[k],b[k+1],b[k+2],b[k+2]);
            }
        }
    }

    function resize(){W=innerWidth;H=innerHeight;D=Math.max(.8,Math.min(devicePixelRatio||1,1.5,Math.sqrt(1700000/(W*H))));can.width=W*D;can.height=H*D;ctx.setTransform(D,0,0,D,0,0);scale=Math.min(W*.68,H*.64);scaleY=Math.min(H*.59,scale*1.85);cx=W/2;base=H*.81;star.style.left=cx+'px';star.style.top=(base-scaleY*1.07-11)+'px';resizeOrbitStage()}
    addEventListener('resize',()=>{resize();if(reduced)requestAnimationFrame(draw)});resize();
    function p3(a,r,y,rot,build){const ang=a+rot,z=Math.sin(ang)*r,x=Math.cos(ang)*r;let py=base-y*scaleY*build+z*scale*.20,px=cx+x*scale;return [px,py,z]}
    function dot(x,y,r,c,alpha){ctx.globalAlpha=alpha;ctx.fillStyle=c;ctx.fillRect(x-r/2,y-r/2,r,r)}
    function glow(x,y,r,c,alpha){ctx.globalAlpha=alpha;let g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(.22,c+'aa');g.addColorStop(1,c+'00');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2)}
    function draw(now){if(!reduced && now-lastFrame<15.4){requestAnimationFrame(draw);return}lastFrame=now;let t=reduced?10:(now-t0)/1000,rot=t*.33,build=reduced?1:Math.min(1,Math.max(.01,(t-.7)/3.4));build=build*build*(3-2*build);ctx.globalAlpha=1;ctx.fillStyle='#05040d';ctx.fillRect(0,0,W,H);
        let bg=ctx.createRadialGradient(cx,base-scale*.38,0,cx,base-scale*.38,Math.max(scale,W*.4));bg.addColorStop(0,'#210d26');bg.addColorStop(.5,'#0e1021');bg.addColorStop(1,'#05040d');ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
        for(const s of snow){let x=(s.x*W+Math.sin(t*.4+s.phase)*16+W)%W,y=((s.y+t*s.s)%1)*H;dot(x,y,s.r,'#ffffff',.14+.52*(.5+.5*Math.sin(t*1.8+s.phase)))}
        ctx.globalCompositeOperation='screen';
        for(const f of floor){const a=f.a-rot*.55,[x,y,z]=p3(a,f.r,f.y,0,1);dot(x,y,f.size,f.c,(.12+.32*(.5+.5*Math.sin(t*2+f.phase)))*Math.min(1,t+.3))}
        for(let j=0;j<3;j++){ctx.globalAlpha=.16+.1*Math.sin(t+j);ctx.strokeStyle=['#ffbb62','#ffb88f','#ff729a'][j];ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(cx,base+scale*.013,scale*(.68+j*.13),scale*(.14+j*.027),0,0,twoPI);ctx.stroke()}
        orbitDecor(rot,t,build,'back');
        drawTreeFast(rot,t,build);
        for(const p of ribbon){let [x,y,z]=p3(p.a,p.r,p.y,rot,build);let b=.29+.68*(z/(p.r||1)+1)/2;dot(x,y,p.size,p.c,b*(.65+.35*Math.sin(p.phase+t*4)**2))}
        for(const p of ornaments){
            let[x,y,z]=p3(p.a,p.r,p.y,rot,build);if(z<-.05)continue;
            let b=.72+.24*Math.sin(t*2+p.phase),r=p.size*Math.max(.65,scale/420);
            if(p.ball){
                const ball=r*.80;glow(x,y,ball*2.1,p.c,b*.25);
                ctx.globalAlpha=b;
                const grad=ctx.createRadialGradient(x-ball*.36,y-ball*.35,ball*.07,x,y,ball);
                grad.addColorStop(0,'#fff9ed');grad.addColorStop(.27,p.c);grad.addColorStop(.70,p.c);grad.addColorStop(1,p.c+'35');
                ctx.fillStyle=grad;ctx.beginPath();ctx.arc(x,y,ball,0,twoPI);ctx.fill();
                dot(x,y-ball-1.3,Math.max(1.2,ball*.43),'#ffe4aa',.9);dot(x-ball*.27,y-ball*.29,Math.max(1.2,ball*.28),'#ffffff',.9)
            }else{
                glow(x,y,r*2.6,p.c,b*.60);ctx.globalAlpha=b;ctx.fillStyle=p.c;ctx.beginPath();ctx.arc(x,y,r*.42,0,twoPI);ctx.fill();dot(x-r*.13,y-r*.17,1.8,'#fff5de',.9)
            }
        }
        drawTreeCandy(rot,t,build);
        orbitDecor(rot,t,build,'front');orbitDecor(rot,t,build,'actors');
        const sy=base-scaleY*build*1.07-11;star.style.top=sy+'px';star.style.opacity=String(Math.min(1,Math.max(0,(build-.25)*2)));
        glow(cx,sy,55,'#ffcf70',build*.6);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
        if(!reduced)requestAnimationFrame(draw)}
    star.addEventListener('click',()=>{dialog.showModal();dialog.querySelector('.confetti')?.remove();if(!reduced){const zone=document.createElement('div');zone.className='confetti';zone.setAttribute('aria-hidden','true');for(let i=0;i<36;i++){let el=document.createElement('i');el.textContent=i%3?'✦':'♥';el.style.left=(rand()*100)+'%';el.style.color=colors[i%colors.length];el.style.fontSize=(10+rand()*17)+'px';el.style.animationDelay=(rand()*.9)+'s';el.style.setProperty('--drift',(rand()*160-80)+'px');zone.append(el)}dialog.append(zone);setTimeout(()=>zone.remove(),3800)}});document.getElementById('close').addEventListener('click',()=>dialog.close());dialog.addEventListener('click',e=>{if(e.target===dialog){let b=dialog.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close()}});
    requestAnimationFrame(draw);
})();

