class Ball {
  constructor(canvas, ctx, x) {
    this.canvas = canvas;
    this.ctx = ctx;
    this.reset(x);
  }

  reset(x) {
    // Position balls along a single row at 75% of the canvas height
    this.x = x;
    this.y = this.canvas.height * 0.75;
    this.size = 3;
    this.speedX = (Math.random() - 0.5) * 4;
    this.speedY = (Math.random() - 0.5) * 2; // Reduced vertical movement
    this.opacity = 0.8;
  }

  update() {
    this.x += this.speedX;
    this.y += this.speedY;

    // Bounce off walls
    if (this.x < 0 || this.x > this.canvas.width) this.speedX *= -1;
    // Keep balls roughly in the same horizontal line
    if (Math.abs(this.y - this.canvas.height * 0.75) > 20) {
      this.speedY *= -1;
    }
  }

  draw() {
    this.ctx.beginPath();
    this.ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    this.ctx.fillStyle = `rgba(255, 165, 0, ${this.opacity})`; // Orange color
    this.ctx.fill();
  }
}

function initBackground() {
  // Set up canvas
  const canvas = document.createElement("canvas");
  const container = document.querySelector(".bg-container");
  if (!container) {
    return;
  }

  // Set canvas size
  const updateCanvasSize = () => {
    canvas.width = container.offsetWidth;
    canvas.height = container.offsetHeight;
  };
  updateCanvasSize();

  // Add canvas to container
  canvas.style.position = "absolute";
  canvas.style.top = "0";
  canvas.style.left = "0";
  canvas.style.zIndex = "1";
  container.appendChild(canvas);

  const ctx = canvas.getContext("2d");

  // Create balls spaced evenly across the width
  const numBalls = 20;
  const spacing = canvas.width / numBalls;
  const balls = Array(numBalls)
    .fill()
    .map((_, i) => new Ball(canvas, ctx, i * spacing));

  let animationFrameId = null;

  // Animation loop
  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const ball of balls) {
      ball.update();
      ball.draw();
    }
    animationFrameId = requestAnimationFrame(animate);
  }

  // Start animation
  animate();

  // Stop animation when the page is fully loaded
  window.addEventListener("load", () => {
    // Wait for next frame to ensure everything is rendered
    requestAnimationFrame(() => {
      if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    });
  });

  // Handle window resize
  window.addEventListener("resize", () => {
    updateCanvasSize();
    const spacing = canvas.width / balls.length;
    for (let i = 0; i < balls.length; i++) {
      balls[i].reset(i * spacing);
    }
  });
}

// Initialize background immediately
initBackground();

// Export the function in case it needs to be called again
export { initBackground };
