(function () {
  const canvas = document.getElementById('bg-canvas');
  const ctx = canvas.getContext('2d');

  let width, height;
  const spacing = 32;
  const chars = ['·', '·', '+', '×', '▲', '◆'];
  let mouse = { x: -1000, y: -1000 };
  let scrollOffset = 0;
  let time = 0;

  function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  }

  window.addEventListener('resize', resize);
  window.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });

  window.updateCanvasScroll = (scrollY) => {
    scrollOffset = scrollY * 0.005;
  };

  function draw() {
    ctx.clearRect(0, 0, width, height);
    ctx.font = '12px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    time += 0.025;

    for (let x = spacing / 2; x < width; x += spacing) {
      for (let y = spacing / 2; y < height; y += spacing) {
        const dx = x - mouse.x;
        const dy = y - mouse.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        
        const wave = Math.sin(x * 0.012 + y * 0.012 + time + scrollOffset);
        const mouseInfluence = Math.max(0, 1 - dist / 240);
        const intensity = (wave + 1) * 0.5 + mouseInfluence * 1.6;

        const charIndex = Math.min(
          chars.length - 1,
          Math.floor(intensity * (chars.length / 2))
        );

        if (mouseInfluence > 0.12) {
          ctx.fillStyle = `rgba(255, 42, 60, ${0.28 + mouseInfluence * 0.7})`;
        } else {
          ctx.fillStyle = `rgba(180, 180, 195, ${0.1 + wave * 0.07})`;
        }

        const offsetX = mouseInfluence * (dx * 0.07);
        const offsetY = mouseInfluence * (dy * 0.07);

        ctx.fillText(chars[charIndex], x + offsetX, y + offsetY);
      }
    }

    requestAnimationFrame(draw);
  }

  resize();
  draw();
})();
