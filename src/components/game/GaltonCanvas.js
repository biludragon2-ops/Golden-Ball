import React, { useRef, useEffect, useCallback, useState, forwardRef, useImperativeHandle } from 'react';
import { soundManager } from '../../utils/soundManager';

const GaltonCanvas = forwardRef(({ 
  gameState, 
  onCoinEarned, 
  onCombo, 
  onDistanceUpdate,
  isGoldenFever 
}, ref) => {
  const canvasRef = useRef(null);
  const animationRef = useRef(null);
  const ballsRef = useRef([]);
  const particlesRef = useRef([]);
  const bucketsRef = useRef([]);
  const comboCountRef = useRef({});
  const [canvasSize, setCanvasSize] = useState({ width: 600, height: 700 });

  // Calculate game dimensions based on state
  const pegLayers = gameState.pegLayers;
  const numBuckets = pegLayers + 1;
  
  // Expose dropBalls method to parent
  useImperativeHandle(ref, () => ({
    dropBalls: (count) => {
      for (let i = 0; i < count; i++) {
        setTimeout(() => addBall(), i * 50);
      }
    }
  }));

  // Initialize buckets
  useEffect(() => {
    const bucketWidth = canvasSize.width / numBuckets;
    const newBuckets = [];
    const center = Math.floor(numBuckets / 2);
    
    for (let i = 0; i < numBuckets; i++) {
      const distFromCenter = Math.abs(i - center);
      // Exponential payout: farther = more coins
      const baseValue = Math.pow(5, distFromCenter);
      newBuckets.push({
        x: i * bucketWidth,
        width: bucketWidth,
        value: baseValue,
        isPremium: gameState.premiumBucketIndex === i,
        comboCount: 0,
      });
    }
    bucketsRef.current = newBuckets;
    comboCountRef.current = {};
  }, [numBuckets, canvasSize.width, gameState.premiumBucketIndex]);

  // Add a new ball
  const addBall = useCallback(() => {
    const isGolden = Math.random() < gameState.goldenPegChance * 0.1;
    const magneticOffset = gameState.magneticBalls * 0.01 * (Math.random() > 0.5 ? 1 : -1);
    
    ballsRef.current.push({
      x: canvasSize.width / 2 + (Math.random() - 0.5) * 10,
      y: 30,
      vx: magneticOffset,
      vy: 0,
      radius: 7,
      isGolden: isGolden || isGoldenFever,
      trail: [],
    });
    
    if (gameState.soundEnabled) {
      soundManager.playDrop();
    }
  }, [canvasSize.width, gameState.goldenPegChance, gameState.magneticBalls, gameState.soundEnabled, isGoldenFever]);

  // Create particle effect
  const createParticles = useCallback((x, y, value, isCombo = false) => {
    const particleCount = isCombo ? 20 : 8;
    const color = isCombo ? '#fbbf24' : '#d97706';
    
    for (let i = 0; i < particleCount; i++) {
      particlesRef.current.push({
        x,
        y,
        vx: (Math.random() - 0.5) * 8,
        vy: -Math.random() * 6 - 2,
        size: Math.random() * 6 + 3,
        life: 1,
        color,
        value: i === 0 ? value : null,
      });
    }
  }, []);

  // Main game loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    // More spacing between pegs
    const pegSpacingX = canvasSize.width / (pegLayers) * 1.15;
    const pegSpacingY = (canvasSize.height - 150) / (pegLayers + 1);
    const pegRadius = 5;
    const bucketHeight = 80;
    const gravity = 0.15 * gameState.ballSpeed;
    // Reduced bounce and friction to prevent sticking
    const bounce = 0.5;
    const friction = 0.995;

    // Generate peg positions - start from row 1 (2 pegs) instead of row 0 (1 peg)
    const pegs = [];
    for (let row = 1; row < pegLayers; row++) {
      const pegsInRow = row + 1;
      const rowWidth = pegsInRow * pegSpacingX;
      const startX = (canvasSize.width - rowWidth) / 2 + pegSpacingX / 2;
      
      for (let col = 0; col < pegsInRow; col++) {
        const isGoldenPeg = Math.random() < gameState.goldenPegChance * 0.05;
        pegs.push({
          x: startX + col * pegSpacingX,
          y: 60 + row * pegSpacingY,
          isGolden: isGoldenPeg,
        });
      }
    }

    const gameLoop = () => {
      // Clear canvas
      ctx.fillStyle = '#09090b';
      ctx.fillRect(0, 0, canvasSize.width, canvasSize.height);

      // Draw buckets
      const bucketY = canvasSize.height - bucketHeight;
      bucketsRef.current.forEach((bucket, i) => {
        const gradient = ctx.createLinearGradient(bucket.x, bucketY, bucket.x, canvasSize.height);
        
        if (bucket.isPremium) {
          gradient.addColorStop(0, '#fbbf24');
          gradient.addColorStop(1, '#78350f');
        } else if (comboCountRef.current[i] >= 3) {
          gradient.addColorStop(0, '#d97706');
          gradient.addColorStop(1, '#451a03');
        } else {
          gradient.addColorStop(0, '#3f3f46');
          gradient.addColorStop(1, '#18181b');
        }
        
        ctx.fillStyle = gradient;
        ctx.fillRect(bucket.x + 2, bucketY, bucket.width - 4, bucketHeight);
        
        // Bucket border
        ctx.strokeStyle = bucket.isPremium ? '#fbbf24' : '#52525b';
        ctx.lineWidth = 2;
        ctx.strokeRect(bucket.x + 2, bucketY, bucket.width - 4, bucketHeight);
        
        // Bucket value
        ctx.fillStyle = bucket.isPremium ? '#fbbf24' : '#a1a1aa';
        ctx.font = 'bold 12px JetBrains Mono';
        ctx.textAlign = 'center';
        const displayValue = bucket.isPremium ? bucket.value * 3 : bucket.value;
        ctx.fillText(displayValue.toString(), bucket.x + bucket.width / 2, bucketY + 25);
        
        // Combo indicator
        if (comboCountRef.current[i] >= 3) {
          ctx.fillStyle = '#fbbf24';
          ctx.font = 'bold 20px Chivo';
          ctx.fillText(`x${comboCountRef.current[i]}`, bucket.x + bucket.width / 2, bucketY + 55);
        }
      });

      // Draw pegs
      pegs.forEach(peg => {
        ctx.beginPath();
        ctx.arc(peg.x, peg.y, pegRadius, 0, Math.PI * 2);
        
        if (peg.isGolden) {
          ctx.fillStyle = '#fbbf24';
          ctx.shadowColor = '#fbbf24';
          ctx.shadowBlur = 10;
        } else {
          ctx.fillStyle = '#52525b';
          ctx.shadowBlur = 0;
        }
        ctx.fill();
        ctx.shadowBlur = 0;
      });

      // Update and draw balls
      const ballsToRemove = [];
      ballsRef.current.forEach((ball, ballIndex) => {
        // Apply gravity
        ball.vy += gravity;
        ball.vx *= friction;
        
        // Update position
        ball.x += ball.vx;
        ball.y += ball.vy;
        
        // Add to trail
        ball.trail.push({ x: ball.x, y: ball.y });
        if (ball.trail.length > 10) ball.trail.shift();

        // Check peg collisions - improved to prevent sticking
        pegs.forEach(peg => {
          const dx = ball.x - peg.x;
          const dy = ball.y - peg.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          const minDist = ball.radius + pegRadius;
          
          if (dist < minDist && dist > 0) {
            // Push ball out of peg
            const overlap = minDist - dist;
            const angle = Math.atan2(dy, dx);
            
            ball.x += Math.cos(angle) * (overlap + 1);
            ball.y += Math.sin(angle) * (overlap + 1);
            
            // Reflect velocity
            const normalX = Math.cos(angle);
            const normalY = Math.sin(angle);
            const dotProduct = ball.vx * normalX + ball.vy * normalY;
            
            ball.vx = (ball.vx - 2 * dotProduct * normalX) * bounce;
            ball.vy = (ball.vy - 2 * dotProduct * normalY) * bounce;
            
            // Add minimum downward velocity to prevent sticking
            if (Math.abs(ball.vy) < 1) {
              ball.vy = 1;
            }
            
            // Add small random horizontal push (magnetic effect)
            const magneticPush = gameState.magneticBalls * 0.15;
            ball.vx += (Math.random() - 0.5) * 0.8 + magneticPush * (Math.random() > 0.5 ? 1 : -1);
            
            // Golden peg bonus
            if (peg.isGolden) {
              ball.isGolden = true;
            }
            
            if (gameState.soundEnabled) {
              soundManager.playPegHit();
            }
          }
        });

        // Wall collisions
        if (ball.x < ball.radius) {
          ball.x = ball.radius;
          ball.vx = Math.abs(ball.vx) * bounce;
        }
        if (ball.x > canvasSize.width - ball.radius) {
          ball.x = canvasSize.width - ball.radius;
          ball.vx = -Math.abs(ball.vx) * bounce;
        }

        // Check bucket collision
        if (ball.y > canvasSize.height - bucketHeight) {
          const bucketIndex = Math.floor(ball.x / (canvasSize.width / numBuckets));
          const clampedIndex = Math.max(0, Math.min(numBuckets - 1, bucketIndex));
          const bucket = bucketsRef.current[clampedIndex];
          
          if (bucket) {
            // Calculate coins
            let coins = bucket.value;
            if (bucket.isPremium) coins *= 3;
            if (ball.isGolden) coins *= 2;
            coins *= gameState.globalMultiplier;
            coins *= (1 + gameState.prestigePoints * 0.1);
            if (isGoldenFever) coins *= 10;
            
            // Update combo
            comboCountRef.current[clampedIndex] = (comboCountRef.current[clampedIndex] || 0) + 1;
            
            // Check for combo bonus
            if (gameState.comboBonusEnabled && comboCountRef.current[clampedIndex] >= 3) {
              coins *= 5;
              onCombo && onCombo(clampedIndex, comboCountRef.current[clampedIndex]);
              
              if (gameState.soundEnabled) {
                soundManager.playCombo(comboCountRef.current[clampedIndex]);
              }
            }
            
            // Create particles
            createParticles(
              bucket.x + bucket.width / 2, 
              canvasSize.height - bucketHeight,
              Math.floor(coins),
              comboCountRef.current[clampedIndex] >= 3
            );
            
            // Report coin earned
            onCoinEarned && onCoinEarned(Math.floor(coins));
            
            // Update max distance
            const center = Math.floor(numBuckets / 2);
            const distFromCenter = Math.abs(clampedIndex - center);
            onDistanceUpdate && onDistanceUpdate(distFromCenter);
            
            if (gameState.soundEnabled) {
              soundManager.playCoin();
            }
          }
          
          ballsToRemove.push(ballIndex);
        }

        // Draw ball trail
        ball.trail.forEach((pos, i) => {
          const alpha = i / ball.trail.length * 0.5;
          ctx.beginPath();
          ctx.arc(pos.x, pos.y, ball.radius * (i / ball.trail.length), 0, Math.PI * 2);
          ctx.fillStyle = ball.isGolden 
            ? `rgba(251, 191, 36, ${alpha})`
            : `rgba(245, 158, 11, ${alpha})`;
          ctx.fill();
        });

        // Draw ball
        ctx.beginPath();
        ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
        
        if (ball.isGolden) {
          ctx.fillStyle = '#fbbf24';
          ctx.shadowColor = '#fbbf24';
          ctx.shadowBlur = 15;
        } else {
          ctx.fillStyle = '#f59e0b';
          ctx.shadowColor = '#f59e0b';
          ctx.shadowBlur = 8;
        }
        ctx.fill();
        ctx.shadowBlur = 0;
      });

      // Remove collected balls
      ballsToRemove.reverse().forEach(index => {
        ballsRef.current.splice(index, 1);
      });

      // Reset combo counts periodically
      if (Math.random() < 0.001) {
        Object.keys(comboCountRef.current).forEach(key => {
          if (comboCountRef.current[key] > 0) {
            comboCountRef.current[key] = Math.max(0, comboCountRef.current[key] - 1);
          }
        });
      }

      // Update and draw particles
      const particlesToRemove = [];
      particlesRef.current.forEach((particle, index) => {
        particle.x += particle.vx;
        particle.y += particle.vy;
        particle.vy += 0.1;
        particle.life -= 0.02;
        
        if (particle.life <= 0) {
          particlesToRemove.push(index);
          return;
        }
        
        ctx.fillStyle = particle.color + Math.floor(particle.life * 255).toString(16).padStart(2, '0');
        ctx.fillRect(
          particle.x - particle.size / 2,
          particle.y - particle.size / 2,
          particle.size,
          particle.size
        );
        
        // Draw value text
        if (particle.value && particle.life > 0.5) {
          ctx.fillStyle = '#fbbf24';
          ctx.font = 'bold 16px JetBrains Mono';
          ctx.textAlign = 'center';
          ctx.fillText(`+${particle.value}`, particle.x, particle.y - 15);
        }
      });

      // Remove dead particles
      particlesToRemove.reverse().forEach(index => {
        particlesRef.current.splice(index, 1);
      });

      // Draw golden fever indicator
      if (isGoldenFever) {
        ctx.fillStyle = 'rgba(251, 191, 36, 0.1)';
        ctx.fillRect(0, 0, canvasSize.width, canvasSize.height);
        
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 4;
        ctx.strokeRect(0, 0, canvasSize.width, canvasSize.height);
      }

      animationRef.current = requestAnimationFrame(gameLoop);
    };

    animationRef.current = requestAnimationFrame(gameLoop);

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [canvasSize, pegLayers, numBuckets, gameState, isGoldenFever, createParticles, onCoinEarned, onCombo, onDistanceUpdate]);

  // Handle resize
  useEffect(() => {
    const handleResize = () => {
      const container = canvasRef.current?.parentElement;
      if (container) {
        const width = Math.min(600, container.clientWidth - 20);
        const height = Math.min(700, window.innerHeight * 0.65);
        setCanvasSize({ width, height });
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <div className="canvas-container w-full flex justify-center">
      <canvas
        ref={canvasRef}
        width={canvasSize.width}
        height={canvasSize.height}
        data-testid="galton-canvas"
        className="block"
      />
    </div>
  );
});

GaltonCanvas.displayName = 'GaltonCanvas';

export default GaltonCanvas;
