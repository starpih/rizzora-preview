/* Geometry shared by the map renderer and gesture tests. No product scoring rules. */
(function(root){
  const MIN=.65, MAX=1.8, SIZE=2000;
  const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  function limit(camera,width,height){
    const z=clamp(camera.z,MIN,MAX),x=Math.max(0,SIZE*z/2-width/2),y=Math.max(0,SIZE*z/2-height/2);
    return {x:clamp(camera.x,-x,x),y:clamp(camera.y,-y,y),z};
  }
  function zoomAt(camera,z,point){
    z=clamp(z,MIN,MAX); const ratio=z/camera.z;
    return {x:point.x-(point.x-camera.x)*ratio,y:point.y-(point.y-camera.y)*ratio,z};
  }
  function gesture(camera,before,after){
    if(before.length===1)return {...camera,x:camera.x+after[0].x-before[0].x,y:camera.y+after[0].y-before[0].y};
    const mid=p=>({x:(p[0].x+p[1].x)/2,y:(p[0].y+p[1].y)/2});
    const dist=p=>Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y);
    const a=mid(before),b=mid(after),next=zoomAt(camera,camera.z*dist(after)/Math.max(1,dist(before)),a);
    return {...next,x:next.x+b.x-a.x,y:next.y+b.y-a.y};
  }
  function layout(items){
    if(!items.length)return [];
    const values=items.map(i=>Math.max(0,i.hearts)),min=Math.min(...values),max=Math.max(...values);
    // A relative radial ordering, including above Lv2; equal hearts have equal distance.
    const sorted=items.map((item,i)=>({...item,radius:max===min?(items.length===1?170:260):170+240*(max-values[i])/(max-min)}))
      .sort((a,b)=>b.hearts-a.hearts||a.id.localeCompare(b.id));
    for(let expansion=1;expansion<=2;expansion+=.1){
      const placed=[];let failed=false;
      for(let i=0;i<sorted.length;i++){
        const item=sorted[i],r=item.radius*expansion,preferred=(-130+i*137.508)*Math.PI/180;
        let chosen=null;
        for(let step=0;step<120;step++){
          const angle=preferred+(step%2?1:-1)*Math.ceil(step/2)*Math.PI/60;
          const p={...item,radius:r,x:Math.cos(angle)*r,y:Math.sin(angle)*r};
          // Full 96 × 90 px label/portrait footprint plus breathing room at minimum zoom.
          if(placed.every(q=>Math.abs(p.x-q.x)*MIN>=112 || Math.abs(p.y-q.y)*MIN>=102)){chosen=p;break;}
        }
        if(!chosen){failed=true;break;}placed.push(chosen);
      }
      if(!failed)return placed;
    }
    // Extra density beyond the current eight-character demo keeps strict radial ordering.
    return sorted.map((item,i)=>{const a=i*2*Math.PI/sorted.length,r=item.radius*2;return {...item,radius:r,x:Math.cos(a)*r,y:Math.sin(a)*r};});
  }
  const api={MIN,MAX,SIZE,limit,zoomAt,gesture,layout};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.UniverseSpace=api;
})(typeof globalThis!=='undefined'?globalThis:this);
