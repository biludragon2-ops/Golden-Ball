import React, { useRef, useState, useEffect, useCallback } from 'react';
import './App.css';
import { Toaster } from './components/ui/sonner';
import { toast } from 'sonner';
import GaltonCanvas from './components/game/GaltonCanvas';
import ShopModal from './components/game/ShopModal';
import StatsModal from './components/game/StatsModal';
import PrestigeModal from './components/game/PrestigeModal';
import CodesModal from './components/game/CodesModal';
import { useGameState } from './hooks/useGameState';
import { formatNumber } from './utils/formatNumber';
import { soundManager } from './utils/soundManager';
import { 
  Volume2, 
  VolumeX, 
  ShoppingBag, 
  BarChart3, 
  Sparkles,
  ChevronDown,
  Flame,
  Gift
} from 'lucide-react';

function App() {
  const canvasRef = useRef(null);
  const {
    gameState,
    addCoins,
    incrementDrops,
    updateMaxDistance,
    purchaseUpgrade,
    performPrestige,
    resetSave,
    toggleSound,
    setPremiumBucket,
    redeemCode,
    decrementBuffClicks,
  } = useGameState();

  const [shopOpen, setShopOpen] = useState(false);
  const [statsOpen, setStatsOpen] = useState(false);
  const [prestigeOpen, setPrestigeOpen] = useState(false);
  const [codesOpen, setCodesOpen] = useState(false);
  const [isGoldenFever, setIsGoldenFever] = useState(false);
  const [eventMessage, setEventMessage] = useState('');
  const [dropCooldownActive, setDropCooldownActive] = useState(false);

  // Initialize sound manager
  useEffect(() => {
    soundManager.init();
    soundManager.setEnabled(gameState.soundEnabled);
  }, [gameState.soundEnabled]);

  // Auto-drop interval
  useEffect(() => {
    if (gameState.autoDropsPerMinute <= 0) return;

    const interval = 60000 / gameState.autoDropsPerMinute;
    const autoDropTimer = setInterval(() => {
      if (canvasRef.current) {
        canvasRef.current.dropBalls(gameState.ballsPerClick);
        incrementDrops();
      }
    }, interval);

    return () => clearInterval(autoDropTimer);
  }, [gameState.autoDropsPerMinute, gameState.ballsPerClick, incrementDrops]);

  // Golden fever events
  useEffect(() => {
    if (!gameState.goldenFeverEnabled) return;

    const checkFever = () => {
      if (Math.random() < 0.02) { // 2% chance every 30 seconds
        setIsGoldenFever(true);
        setEventMessage('FEBRE DO OURO! x10 moedas!');
        
        if (gameState.soundEnabled) {
          soundManager.playGoldenFever();
        }
        
        toast.success('FEBRE DO OURO ATIVADA!', {
          description: 'x10 moedas por 30 segundos!',
          duration: 5000,
        });

        setTimeout(() => {
          setIsGoldenFever(false);
          setEventMessage('');
        }, 30000);
      }
    };

    const feverTimer = setInterval(checkFever, 30000);
    return () => clearInterval(feverTimer);
  }, [gameState.goldenFeverEnabled, gameState.soundEnabled]);

  // Premium bucket rotation
  useEffect(() => {
    if (!gameState.premiumBucketActive) return;

    const rotateBucket = () => {
      const numBuckets = gameState.pegLayers + 1;
      const newIndex = Math.floor(Math.random() * numBuckets);
      setPremiumBucket(newIndex);
    };

    rotateBucket(); // Initial set
    const bucketTimer = setInterval(rotateBucket, 180000); // Every 3 minutes
    return () => clearInterval(bucketTimer);
  }, [gameState.premiumBucketActive, gameState.pegLayers, setPremiumBucket]);

  const handleDropBalls = useCallback(() => {
    if (dropCooldownActive) return;
    
    if (canvasRef.current) {
      // Total balls = upgrade balls + code bonus balls (max 5 with code)
      const totalBalls = gameState.ballsPerClick + gameState.codeBonusBallsPerClick;
      canvasRef.current.dropBalls(totalBalls);
      incrementDrops();
      
      // Handle buff clicks
      if (gameState.buffClicksRemaining > 0) {
        decrementBuffClicks();
      }
      
      if (gameState.soundEnabled) {
        soundManager.playClick();
      }
      
      // Apply cooldown
      setDropCooldownActive(true);
      setTimeout(() => {
        setDropCooldownActive(false);
      }, gameState.dropCooldown);
    }
  }, [gameState.ballsPerClick, gameState.codeBonusBallsPerClick, gameState.soundEnabled, gameState.dropCooldown, gameState.buffClicksRemaining, dropCooldownActive, incrementDrops, decrementBuffClicks]);

  const handleCoinEarned = useCallback((amount) => {
    // Apply buff bonus if active
    const finalAmount = gameState.buffClicksRemaining > 0 ? amount * 2 : amount;
    addCoins(finalAmount);
  }, [addCoins, gameState.buffClicksRemaining]);

  const handleCombo = useCallback((bucketIndex, comboCount) => {
    toast.success(`COMBO x${comboCount}!`, {
      description: `Caixa ${bucketIndex + 1} está pegando fogo!`,
      duration: 2000,
    });
  }, []);

  const handleDistanceUpdate = useCallback((distance) => {
    updateMaxDistance(distance);
  }, [updateMaxDistance]);

  const handlePrestige = useCallback(() => {
    const success = performPrestige();
    if (success && gameState.soundEnabled) {
      soundManager.playPrestige();
      toast.success('PRESTIGE REALIZADO!', {
        description: 'Seus bônus permanentes foram atualizados!',
        duration: 5000,
      });
    }
  }, [performPrestige, gameState.soundEnabled]);

  const handlePurchase = useCallback((key, cost, apply) => {
    purchaseUpgrade(key, cost, apply);
  }, [purchaseUpgrade]);

  const handleRedeemCode = useCallback((code) => {
    redeemCode(code);
    if (gameState.soundEnabled) {
      soundManager.playPurchase();
    }
  }, [redeemCode, gameState.soundEnabled]);

  const prestigeThreshold = 1e12;
  const canPrestige = gameState.coins >= prestigeThreshold;
  const passivePerMinute = gameState.autoDropsPerMinute * gameState.ballsPerClick * 50 * gameState.globalMultiplier;

  return (
    <div className="game-container min-h-screen" data-testid="game-container">
      <Toaster position="top-right" richColors />
      
      {/* Header */}
      <header className="max-w-4xl mx-auto px-4 pt-4 pb-2">
        <div className="flex items-center justify-between mb-4">
          <h1 className="font-heading text-3xl sm:text-4xl tracking-tight gold-text" data-testid="game-title">
            GALTON GOLD RUSH
          </h1>
          <button
            onClick={toggleSound}
            className="p-3 rounded-xl bg-zinc-900/50 border border-white/10 hover:bg-zinc-800 transition-colors"
            data-testid="sound-toggle"
          >
            {gameState.soundEnabled ? (
              <Volume2 size={20} className="text-amber-400" />
            ) : (
              <VolumeX size={20} className="text-zinc-500" />
            )}
          </button>
        </div>

        {/* Stats Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
          <div className="stat-card" data-testid="coins-display">
            <p className="text-xs text-zinc-500 uppercase tracking-wide">Moedas</p>
            <p className="font-mono text-xl text-amber-400 font-bold tabular-nums">
              {formatNumber(gameState.coins)}
            </p>
          </div>
          
          <div className="stat-card" data-testid="prestige-display">
            <p className="text-xs text-zinc-500 uppercase tracking-wide">Prestige</p>
            <p className="font-mono text-xl text-purple-400 font-bold tabular-nums">
              {gameState.prestigePoints}
            </p>
          </div>
          
          <div className="stat-card" data-testid="level-display">
            <p className="text-xs text-zinc-500 uppercase tracking-wide">Nível</p>
            <p className="font-mono text-xl text-blue-400 font-bold tabular-nums">
              {gameState.pegLayers - 7}
            </p>
          </div>
          
          <div className={`stat-card ${gameState.autoDropsPerMinute > 0 ? 'auto-on' : 'auto-off'}`} data-testid="auto-display">
            <p className="text-xs uppercase tracking-wide">Auto</p>
            <p className="font-mono text-sm font-bold tabular-nums">
              {gameState.autoDropsPerMinute > 0 
                ? `ON (${formatNumber(passivePerMinute)}/min)` 
                : 'OFF'}
            </p>
          </div>
        </div>
      </header>

      {/* Game Canvas */}
      <main className="max-w-4xl mx-auto px-4">
        <GaltonCanvas
          ref={canvasRef}
          gameState={gameState}
          onCoinEarned={handleCoinEarned}
          onCombo={handleCombo}
          onDistanceUpdate={handleDistanceUpdate}
          isGoldenFever={isGoldenFever}
        />

        {/* Event Banner */}
        {eventMessage && (
          <div className="event-banner mt-4 py-3 px-4 rounded-xl text-center" data-testid="event-banner">
            <div className="flex items-center justify-center gap-2">
              <Flame className="text-amber-400 animate-pulse" />
              <span className="font-bold text-amber-400">{eventMessage}</span>
              <Flame className="text-amber-400 animate-pulse" />
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mt-6">
          <button
            onClick={handleDropBalls}
            disabled={dropCooldownActive}
            className={`btn-gold py-4 px-6 rounded-xl flex items-center justify-center gap-2 col-span-2 sm:col-span-1 ${dropCooldownActive ? 'opacity-60' : ''}`}
            data-testid="drop-balls-btn"
          >
            <ChevronDown size={20} />
            <span>{dropCooldownActive ? `${(gameState.dropCooldown/1000).toFixed(1)}s` : 'DROP BALLS'}</span>
          </button>
          
          <button
            onClick={() => setShopOpen(true)}
            className="btn-secondary py-4 px-6 rounded-xl flex items-center justify-center gap-2"
            data-testid="shop-btn"
          >
            <ShoppingBag size={18} />
            <span>LOJA</span>
          </button>
          
          <button
            onClick={() => setStatsOpen(true)}
            className="btn-secondary py-4 px-6 rounded-xl flex items-center justify-center gap-2"
            data-testid="stats-btn"
          >
            <BarChart3 size={18} />
            <span>STATS</span>
          </button>
          
          <button
            onClick={() => setCodesOpen(true)}
            className="btn-secondary py-4 px-6 rounded-xl flex items-center justify-center gap-2"
            data-testid="codes-btn"
          >
            <Gift size={18} />
            <span>CÓDIGOS</span>
          </button>
          
          <button
            onClick={() => setPrestigeOpen(true)}
            disabled={!canPrestige}
            className={`py-4 px-6 rounded-xl flex items-center justify-center gap-2 ${
              canPrestige ? 'btn-prestige' : 'bg-zinc-800 text-zinc-500 cursor-not-allowed border border-zinc-700'
            }`}
            data-testid="prestige-btn"
          >
            <Sparkles size={18} />
            <span>PRESTIGE</span>
          </button>
        </div>

        {/* Quick Stats Footer */}
        <div className="mt-6 p-4 rounded-xl glass-dark text-center">
          <p className="text-sm text-zinc-400">
            Bolinhas por clique: <span className="text-amber-400 font-mono">{gameState.ballsPerClick + gameState.codeBonusBallsPerClick}</span>
            {' | '}
            Cooldown: <span className="text-amber-400 font-mono">{(gameState.dropCooldown/1000).toFixed(1)}s</span>
            {' | '}
            Multiplicador: <span className="text-amber-400 font-mono">x{gameState.globalMultiplier.toFixed(1)}</span>
            {gameState.buffClicksRemaining > 0 && (
              <>
                {' | '}
                Buff: <span className="text-green-400 font-mono">x2 ({gameState.buffClicksRemaining} cliques)</span>
              </>
            )}
            {gameState.prestigePoints > 0 && (
              <>
                {' | '}
                Bônus Prestige: <span className="text-purple-400 font-mono">+{(gameState.prestigePoints * 10)}%</span>
              </>
            )}
          </p>
        </div>
      </main>

      {/* Modals */}
      <ShopModal
        isOpen={shopOpen}
        onClose={() => setShopOpen(false)}
        gameState={gameState}
        onPurchase={handlePurchase}
      />
      
      <StatsModal
        isOpen={statsOpen}
        onClose={() => setStatsOpen(false)}
        gameState={gameState}
        onResetSave={resetSave}
      />
      
      <PrestigeModal
        isOpen={prestigeOpen}
        onClose={() => setPrestigeOpen(false)}
        gameState={gameState}
        onPrestige={handlePrestige}
      />
      
      <CodesModal
        isOpen={codesOpen}
        onClose={() => setCodesOpen(false)}
        onRedeemCode={handleRedeemCode}
        usedCodes={gameState.usedCodes || []}
      />
    </div>
  );
}

export default App;
