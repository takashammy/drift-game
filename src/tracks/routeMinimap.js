export function createRouteMinimap(canvas) {
  const ctx = canvas.getContext('2d');

  function draw(track, players, splitScreen) {
    const stageTrack = !!track?.samples?.length && !!track.getProgress && !!track.stage;
    canvas.hidden = !stageTrack;
    if (!stageTrack) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(8, 12, 20, 0.78)';
    ctx.fillRect(0, 0, w, h);

    let minX = Infinity;
    let maxX = -Infinity;
    let minZ = Infinity;
    let maxZ = -Infinity;
    for (const sample of track.samples) {
      const x = sample.pos?.x ?? sample.x;
      const z = sample.pos?.z ?? sample.z;
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (z < minZ) minZ = z;
      if (z > maxZ) maxZ = z;
    }
    const pad = 12;
    const spanX = Math.max(1, maxX - minX);
    const spanZ = Math.max(1, maxZ - minZ);
    const scale = Math.min((w - pad * 2) / spanX, (h - pad * 2) / spanZ);
    const ox = (w - spanX * scale) * 0.5;
    const oz = (h - spanZ * scale) * 0.5;
    const project = (x, z) => ({
      x: ox + (x - minX) * scale,
      y: oz + (z - minZ) * scale,
    });

    ctx.beginPath();
    track.samples.forEach((sample, index) => {
      const p = project(sample.pos?.x ?? sample.x, sample.pos?.z ?? sample.z);
      if (index === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    });
    if (track.loop || track.stage?.loop) ctx.closePath();
    ctx.strokeStyle = '#d7e3f4';
    ctx.lineWidth = 2;
    ctx.stroke();

    const dots = splitScreen ? players : players.slice(0, 1);
    const colors = ['#f5c542', '#5eead4'];
    dots.forEach((player, index) => {
      if (!player?.vehicle) return;
      const p = project(player.vehicle.pos.x, player.vehicle.pos.z);
      ctx.beginPath();
      ctx.fillStyle = colors[index] || '#f4f7fb';
      ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  return { draw };
}
