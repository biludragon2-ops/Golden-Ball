import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { ScrollArea } from '../ui/scroll-area';
import { formatNumber } from '../../utils/formatNumber';
import { soundManager } from '../../utils/soundManager';
import { Layers, Zap, TrendingUp, Bot } from 'lucide-react';

// Upgrade definitions
const UPGRADES = {
  structure: [
    {
      key: 'morePegs',
      name: 'Mais Pinos',
      description: '+1 camada de pinos (mais caixas, payouts maiores nas bordas)',
      baseCost: 100,
      costMultiplier: 3,
      maxLevel: 6,
      apply: (state) => ({ ...state, pegLayers: state.pegLayers + 1 }),
    },
    {
      key: 'goldenPegs',
      name: 'Pinos Dourados',
      description: 'Aumenta chance de pinos dourados que dobram o valor',
      baseCost: 500,
      costMultiplier: 3,
      maxLevel: 20,
      apply: (state) => ({ ...state, goldenPegChance: state.goldenPegChance + 1 }),
    },
    {
      key: 'edgeReinforce',
      name: 'Reforço de Bordas',
      description: 'Caixas das bordas aceitam mais bolinhas no combo',
      baseCost: 1000,
      costMultiplier: 2.8,
      maxLevel: 15,
      apply: (state) => ({ ...state, edgeReinforcement: state.edgeReinforcement + 1 }),
    },
  ],
  production: [
    {
      key: 'moreBalls',
      name: 'Mais Bolinhas',
      description: '+1 bolinha por clique no DROP BALLS (máx 4)',
      baseCost: 200,
      costMultiplier: 4,
      maxLevel: 3,
      apply: (state) => ({ ...state, ballsPerClick: Math.min(4, state.ballsPerClick + 1) }),
    },
    {
      key: 'fastDrop',
      name: 'Drop Rápido',
      description: 'Reduz o cooldown do botão DROP (-100ms por nível, mínimo 0.4s)',
      baseCost: 200,
      costMultiplier: 2.5,
      maxLevel: 6,
      apply: (state) => ({ ...state, dropCooldown: Math.max(400, state.dropCooldown - 100) }),
    },
    {
      key: 'turboBalls',
      name: 'Bolinhas Turbo',
      description: 'Bolinhas caem mais rápido com rastro mais longo',
      baseCost: 300,
      costMultiplier: 2.2,
      maxLevel: 20,
      apply: (state) => ({ ...state, ballSpeed: state.ballSpeed + 0.1 }),
    },
    {
      key: 'magneticBalls',
      name: 'Bolinhas Magnéticas',
      description: 'Tendência leve a ir para as bordas (mais moedas)',
      baseCost: 2000,
      costMultiplier: 3,
      maxLevel: 10,
      apply: (state) => ({ ...state, magneticBalls: state.magneticBalls + 1 }),
    },
  ],
  profit: [
    {
      key: 'globalMult',
      name: 'Multiplicador Global',
      description: '+10% em todas as moedas ganhas (acumula)',
      baseCost: 200,
      costMultiplier: 1.8,
      maxLevel: 100,
      apply: (state) => ({ ...state, globalMultiplier: state.globalMultiplier + 0.1 }),
    },
    {
      key: 'premiumBuckets',
      name: 'Caixas Premium',
      description: 'Uma caixa aleatória fica 3x mais valiosa',
      baseCost: 1500,
      costMultiplier: 4,
      maxLevel: 1,
      apply: (state) => ({ ...state, premiumBucketActive: true }),
    },
    {
      key: 'comboBonus',
      name: 'Bônus de Combo',
      description: 'Ativa multiplicador x5 quando 3+ bolinhas na mesma caixa',
      baseCost: 3000,
      costMultiplier: 1,
      maxLevel: 1,
      apply: (state) => ({ ...state, comboBonusEnabled: true }),
    },
    {
      key: 'goldenFever',
      name: 'Febre do Ouro',
      description: 'Desbloqueia eventos temporários x10 moedas',
      baseCost: 10000,
      costMultiplier: 1,
      maxLevel: 1,
      apply: (state) => ({ ...state, goldenFeverEnabled: true }),
    },
  ],
  automation: [
    {
      key: 'autoDrop',
      name: 'Drop Automático',
      description: '+20 drops automáticos por minuto',
      baseCost: 500,
      costMultiplier: 2,
      maxLevel: 50,
      apply: (state) => ({ ...state, autoDropsPerMinute: state.autoDropsPerMinute + 20 }),
    },
    {
      key: 'robotAssistant',
      name: 'Assistente Robô',
      description: '+40 drops automáticos por minuto',
      baseCost: 2000,
      costMultiplier: 2.5,
      maxLevel: 30,
      apply: (state) => ({ ...state, autoDropsPerMinute: state.autoDropsPerMinute + 40 }),
    },
    {
      key: 'ballFactory',
      name: 'Fábrica de Bolinhas',
      description: '+60 drops automáticos por minuto',
      baseCost: 10000,
      costMultiplier: 3,
      maxLevel: 20,
      apply: (state) => ({ ...state, autoDropsPerMinute: state.autoDropsPerMinute + 60 }),
    },
    {
      key: 'offlineMode',
      name: 'Modo Offline 100%',
      description: 'Ganhe 100% da produção passiva quando offline',
      baseCost: 50000,
      costMultiplier: 1,
      maxLevel: 1,
      apply: (state) => ({ ...state, offlineEfficiency: 1.0 }),
    },
  ],
};

function ShopItem({ upgrade, level, coins, onPurchase, soundEnabled }) {
  const cost = Math.floor(upgrade.baseCost * Math.pow(upgrade.costMultiplier, level));
  const isMaxed = level >= upgrade.maxLevel;
  const canAfford = coins >= cost;

  const handleClick = () => {
    if (!isMaxed && canAfford) {
      onPurchase(upgrade.key, cost, upgrade.apply);
      if (soundEnabled) {
        soundManager.playPurchase();
      }
    } else if (!canAfford && soundEnabled) {
      soundManager.playError();
    }
  };

  return (
    <div 
      className={`shop-item ${isMaxed ? 'maxed' : ''}`}
      data-testid={`shop-item-${upgrade.key}`}
    >
      <div className="flex justify-between items-start mb-2">
        <h4 className="font-semibold text-white">{upgrade.name}</h4>
        <span className="text-xs text-zinc-500 font-mono">
          Nv.{level}/{upgrade.maxLevel}
        </span>
      </div>
      <p className="text-sm text-zinc-400 mb-3">{upgrade.description}</p>
      <button
        onClick={handleClick}
        disabled={isMaxed}
        className={`w-full py-2 px-4 rounded-lg font-bold text-sm transition-colors ${
          isMaxed 
            ? 'bg-green-900/50 text-green-400 cursor-not-allowed' 
            : canAfford 
              ? 'btn-gold' 
              : 'bg-orange-900/50 text-orange-400 hover:bg-orange-900/70'
        }`}
        data-testid={`buy-${upgrade.key}`}
      >
        {isMaxed ? 'MÁXIMO' : `${formatNumber(cost)} moedas`}
      </button>
    </div>
  );
}

export default function ShopModal({ isOpen, onClose, gameState, onPurchase }) {
  const [activeTab, setActiveTab] = useState('structure');

  const tabIcons = {
    structure: Layers,
    production: Zap,
    profit: TrendingUp,
    automation: Bot,
  };

  const tabNames = {
    structure: 'Estrutura',
    production: 'Produção',
    profit: 'Lucro',
    automation: 'Automação',
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl bg-zinc-950 border-zinc-800" data-testid="shop-modal" aria-describedby="shop-description">
        <DialogHeader>
          <DialogTitle className="text-2xl font-heading gold-text">LOJA</DialogTitle>
          <p id="shop-description" className="sr-only">Compre upgrades para melhorar seu jogo</p>
          <div className="flex items-center gap-2 mt-2">
            <span className="text-zinc-400">Moedas:</span>
            <span className="font-mono text-xl text-amber-400 tabular-nums">
              {formatNumber(gameState.coins)}
            </span>
          </div>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid grid-cols-4 bg-zinc-900 p-1 rounded-xl mb-4">
            {Object.keys(UPGRADES).map((tab) => {
              const Icon = tabIcons[tab];
              return (
                <TabsTrigger
                  key={tab}
                  value={tab}
                  className={`flex items-center gap-2 py-2 px-3 rounded-lg transition-colors ${
                    activeTab === tab ? 'tab-active' : 'text-zinc-400 hover:text-white'
                  }`}
                  data-testid={`tab-${tab}`}
                >
                  <Icon size={16} />
                  <span className="hidden sm:inline">{tabNames[tab]}</span>
                </TabsTrigger>
              );
            })}
          </TabsList>

          {Object.entries(UPGRADES).map(([category, upgrades]) => (
            <TabsContent key={category} value={category}>
              <ScrollArea className="h-[400px] pr-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {upgrades.map((upgrade) => (
                    <ShopItem
                      key={upgrade.key}
                      upgrade={upgrade}
                      level={gameState.upgradeLevels[upgrade.key] || 0}
                      coins={gameState.coins}
                      onPurchase={onPurchase}
                      soundEnabled={gameState.soundEnabled}
                    />
                  ))}
                </div>
              </ScrollArea>
            </TabsContent>
          ))}
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
