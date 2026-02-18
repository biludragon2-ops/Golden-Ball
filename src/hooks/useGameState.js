import { useState, useEffect, useCallback, useRef } from 'react';

const STORAGE_KEY = 'galton_gold_rush_save';

const getInitialState = () => ({
  // Currency
  coins: 0,
  totalCoinsEarned: 0,
  prestigePoints: 0,
  
  // Stats
  totalDrops: 0,
  maxDistanceFromCenter: 0,
  
  // Upgrades - Structure
  pegLayers: 8,
  goldenPegChance: 0,
  edgeReinforcement: 0,
  
  // Upgrades - Production
  ballsPerClick: 1,
  ballSpeed: 1,
  magneticBalls: 0,
  dropCooldown: 1000, // 1 second default cooldown
  
  // Upgrades - Profit
  globalMultiplier: 1,
  premiumBucketActive: false,
  premiumBucketIndex: -1,
  comboBonusEnabled: false,
  goldenFeverEnabled: false,
  
  // Upgrades - Automation
  autoDropsPerMinute: 0,
  offlineEfficiency: 0.5,
  
  // Codes system
  usedCodes: [],
  codeBonusBallsPerClick: 0,
  buffClicksRemaining: 0,
  
  // Meta
  lastSaveTime: Date.now(),
  lastOnlineTime: Date.now(),
  soundEnabled: true,
  
  // Upgrade levels (for tracking purchases)
  upgradeLevels: {
    morePegs: 0,
    goldenPegs: 0,
    edgeReinforce: 0,
    moreBalls: 0,
    fastDrop: 0,
    turboBalls: 0,
    magneticBalls: 0,
    globalMult: 0,
    premiumBuckets: 0,
    comboBonus: 0,
    goldenFever: 0,
    autoDrop: 0,
    robotAssistant: 0,
    ballFactory: 0,
    offlineMode: 0,
  }
});

export function useGameState() {
  const [gameState, setGameState] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        // Calculate offline earnings
        const now = Date.now();
        const offlineTime = (now - (parsed.lastOnlineTime || now)) / 1000 / 60; // minutes
        
        if (offlineTime > 1 && parsed.autoDropsPerMinute > 0) {
          const offlineEarnings = calculateOfflineEarnings(parsed, offlineTime);
          parsed.coins += offlineEarnings;
          parsed.totalCoinsEarned += offlineEarnings;
        }
        
        parsed.lastOnlineTime = now;
        return { ...getInitialState(), ...parsed };
      }
    } catch (e) {
      console.error('Failed to load save:', e);
    }
    return getInitialState();
  });

  const saveTimeoutRef = useRef(null);

  // Auto-save every 30 seconds
  useEffect(() => {
    const saveGame = () => {
      try {
        const toSave = {
          ...gameState,
          lastSaveTime: Date.now(),
          lastOnlineTime: Date.now(),
        };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
      } catch (e) {
        console.error('Failed to save game:', e);
      }
    };

    saveTimeoutRef.current = setInterval(saveGame, 30000);
    
    // Save on unload
    const handleUnload = () => saveGame();
    window.addEventListener('beforeunload', handleUnload);
    
    return () => {
      clearInterval(saveTimeoutRef.current);
      window.removeEventListener('beforeunload', handleUnload);
      saveGame();
    };
  }, [gameState]);

  const addCoins = useCallback((amount) => {
    setGameState(prev => ({
      ...prev,
      coins: prev.coins + amount,
      totalCoinsEarned: prev.totalCoinsEarned + amount,
    }));
  }, []);

  const spendCoins = useCallback((amount) => {
    setGameState(prev => {
      if (prev.coins >= amount) {
        return { ...prev, coins: prev.coins - amount };
      }
      return prev;
    });
  }, []);

  const incrementDrops = useCallback(() => {
    setGameState(prev => ({
      ...prev,
      totalDrops: prev.totalDrops + 1,
    }));
  }, []);

  const updateMaxDistance = useCallback((distance) => {
    setGameState(prev => ({
      ...prev,
      maxDistanceFromCenter: Math.max(prev.maxDistanceFromCenter, distance),
    }));
  }, []);

  const purchaseUpgrade = useCallback((upgradeKey, cost, applyUpgrade) => {
    setGameState(prev => {
      if (prev.coins >= cost) {
        const newState = { ...prev, coins: prev.coins - cost };
        const upgradedState = applyUpgrade(newState);
        upgradedState.upgradeLevels = {
          ...prev.upgradeLevels,
          [upgradeKey]: (prev.upgradeLevels[upgradeKey] || 0) + 1,
        };
        return upgradedState;
      }
      return prev;
    });
  }, []);

  const performPrestige = useCallback(() => {
    const prestigeThreshold = 1e12; // 1 trillion
    if (gameState.coins < prestigeThreshold) return false;

    // Calculate prestige points based on coins
    const newPrestigePoints = Math.floor(Math.sqrt(gameState.coins / 1e10));
    
    setGameState(prev => ({
      ...getInitialState(),
      prestigePoints: prev.prestigePoints + newPrestigePoints,
      totalCoinsEarned: prev.totalCoinsEarned,
      maxDistanceFromCenter: prev.maxDistanceFromCenter,
      soundEnabled: prev.soundEnabled,
      lastSaveTime: Date.now(),
      lastOnlineTime: Date.now(),
    }));

    return true;
  }, [gameState.coins]);

  const resetSave = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setGameState(getInitialState());
  }, []);

  const toggleSound = useCallback(() => {
    setGameState(prev => ({
      ...prev,
      soundEnabled: !prev.soundEnabled,
    }));
  }, []);

  const setPremiumBucket = useCallback((index) => {
    setGameState(prev => ({
      ...prev,
      premiumBucketIndex: index,
    }));
  }, []);

  const redeemCode = useCallback((code) => {
    const upperCode = code.toUpperCase().trim();
    
    setGameState(prev => {
      // Check if code already used
      if (prev.usedCodes && prev.usedCodes.includes(upperCode)) {
        return prev;
      }
      
      let newState = { ...prev };
      let valid = false;
      
      switch(upperCode) {
        case 'BOLINHA':
          newState.coins = (prev.coins || 0) + 5000;
          newState.totalCoinsEarned = (prev.totalCoinsEarned || 0) + 5000;
          valid = true;
          break;
        case 'JOGOBOM':
          newState.codeBonusBallsPerClick = (prev.codeBonusBallsPerClick || 0) + 1;
          valid = true;
          break;
        case 'ADM250732':
          newState.prestigePoints = (prev.prestigePoints || 0) + 100;
          newState.coins = (prev.coins || 0) + 999999999;
          newState.totalCoinsEarned = (prev.totalCoinsEarned || 0) + 999999999;
          valid = true;
          break;
        case 'BUFF':
          newState.buffClicksRemaining = 10;
          valid = true;
          break;
        default:
          return prev;
      }
      
      if (valid) {
        newState.usedCodes = [...(prev.usedCodes || []), upperCode];
      }
      
      return newState;
    });
  }, []);

  const decrementBuffClicks = useCallback(() => {
    setGameState(prev => ({
      ...prev,
      buffClicksRemaining: Math.max(0, prev.buffClicksRemaining - 1),
    }));
  }, []);

  return {
    gameState,
    setGameState,
    addCoins,
    spendCoins,
    incrementDrops,
    updateMaxDistance,
    purchaseUpgrade,
    performPrestige,
    resetSave,
    toggleSound,
    setPremiumBucket,
    redeemCode,
    decrementBuffClicks,
  };
}

function calculateOfflineEarnings(state, minutesOffline) {
  if (state.autoDropsPerMinute <= 0) return 0;
  
  const dropsWhileOffline = state.autoDropsPerMinute * minutesOffline;
  const avgCoinsPerDrop = 50 * state.globalMultiplier * (1 + state.prestigePoints * 0.1);
  const earnings = dropsWhileOffline * avgCoinsPerDrop * state.offlineEfficiency;
  
  return Math.floor(earnings);
}
