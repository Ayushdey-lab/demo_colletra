import React, { useEffect, useRef } from 'react';

// Lightweight canvas line graph (mock)
export default function LineChart({ points = [] }) {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    const w = c.width = c.clientWidth * devicePixelRatio;
    const h = c.height = c.clientHeight * devicePixelRatio;
    ctx.scale(devicePixelRatio, devicePixelRatio);
    ctx.clearRect(0,0,w,h);
    if (points.length < 2) return;
    const xs = points.map(p=>p[0]);
    const ys = points.map(p=>p[1]);
    const xmin = Math.min(...xs); const xmax = Math.max(...xs);
    const ymin = Math.min(...ys); const ymax = Math.max(...ys);
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#2CFF9D';
    ctx.beginPath();
    points.forEach(([x,y],i)=>{
      const nx = ((x - xmin)/(xmax-xmin||1)) * (c.clientWidth-10) + 5;
      const ny = c.clientHeight - (((y - ymin)/(ymax-ymin||1)) * (c.clientHeight-10) + 5);
      if (i===0) ctx.moveTo(nx,ny); else ctx.lineTo(nx,ny);
    });
    ctx.stroke();
  }, [points]);
  return <canvas ref={ref} style={{ width:'100%', height:'160px' }} />;
}