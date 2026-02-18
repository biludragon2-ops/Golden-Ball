import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '../ui/alert-dialog';
import { formatNumber, formatNumberPrecise } from '../../utils/formatNumber';
import { Coins, MousePointerClick, Target, Zap, Calendar, Trash2 } from 'lucide-react';

// Daily challenges
const DAILY_CHALLENGES = [
  { id: 1, name: 'Bordas x2', description: 'Moedas das bordas dobradas hoje' },
  { id: 2, name: 'Combo Master', description: 'Combos dão +50% moedas' },
  { id: 3, name: 'Speed Run', description: 'Bolinhas 20% mais rápidas' },
  { id: 4, name: 'Golden Day', description: '+10% chance de pinos dourados' },
  { id: 5, name: 'Auto Boost', description: 'Produção automática +25%' },
];

function StatCard({ icon: Icon, label, value, color = 'text-amber-400' }) {
  return (
    <div className="stat-card flex items-center gap-4">
      <div className={`p-3 rounded-xl bg-zinc-800/50 ${color}`}>
        <Icon size={24} />
      </div>
      <div>
        <p className="text-sm text-zinc-400">{label}</p>
        <p className={`text-xl font-mono font-bold tabular-nums ${color}`}>
          {value}
        </p>
      </div>
    </div>
  );
}

export default function StatsModal({ isOpen, onClose, gameState, onResetSave }) {
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  
  // Get today's challenge based on date
  const today = new Date();
  const challengeIndex = today.getDate() % DAILY_CHALLENGES.length;
  const todayChallenge = DAILY_CHALLENGES[challengeIndex];

  const passivePerMinute = gameState.autoDropsPerMinute * 
    gameState.ballsPerClick * 
    50 * // avg coins per drop
    gameState.globalMultiplier * 
    (1 + gameState.prestigePoints * 0.1);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-lg bg-zinc-950 border-zinc-800" data-testid="stats-modal" aria-describedby="stats-description">
        <DialogHeader>
          <DialogTitle className="text-2xl font-heading gold-text">ESTATÍSTICAS</DialogTitle>
          <p id="stats-description" className="sr-only">Veja suas estatísticas de jogo</p>
        </DialogHeader>

        <div className="space-y-4">
          <StatCard
            icon={Coins}
            label="Total de moedas ganhas"
            value={formatNumber(gameState.totalCoinsEarned)}
          />
          
          <StatCard
            icon={MousePointerClick}
            label="Drops totais"
            value={formatNumber(gameState.totalDrops)}
            color="text-blue-400"
          />
          
          <StatCard
            icon={Target}
            label="Maior distância do centro"
            value={`${gameState.maxDistanceFromCenter} caixas`}
            color="text-green-400"
          />
          
          <StatCard
            icon={Zap}
            label="Produção passiva"
            value={`${formatNumberPrecise(passivePerMinute)}/min`}
            color="text-purple-400"
          />

          {/* Daily Challenge */}
          <div className="stat-card border-amber-500/30">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 rounded-lg bg-amber-500/20 text-amber-400">
                <Calendar size={20} />
              </div>
              <div>
                <p className="text-sm text-zinc-400">Desafio de Hoje</p>
                <p className="text-lg font-bold text-amber-400">{todayChallenge.name}</p>
              </div>
            </div>
            <p className="text-sm text-zinc-400 ml-11">{todayChallenge.description}</p>
          </div>

          {/* Prestige Stats */}
          {gameState.prestigePoints > 0 && (
            <div className="p-4 rounded-xl bg-purple-500/10 border border-purple-500/30">
              <p className="text-sm text-purple-300 mb-1">Bônus de Prestige</p>
              <p className="text-xl font-bold text-purple-400">
                +{(gameState.prestigePoints * 10).toFixed(0)}% moedas permanente
              </p>
            </div>
          )}

          {/* Reset Save Button */}
          <AlertDialog open={showResetConfirm} onOpenChange={setShowResetConfirm}>
            <AlertDialogTrigger asChild>
              <button
                className="w-full py-3 px-4 rounded-xl bg-red-900/30 border border-red-500/50 text-red-400 font-bold flex items-center justify-center gap-2 hover:bg-red-900/50 transition-colors"
                data-testid="reset-save-btn"
              >
                <Trash2 size={18} />
                Resetar Save
              </button>
            </AlertDialogTrigger>
            <AlertDialogContent className="bg-zinc-950 border-zinc-800">
              <AlertDialogHeader>
                <AlertDialogTitle className="text-red-400">Resetar Save?</AlertDialogTitle>
                <AlertDialogDescription className="text-zinc-400">
                  Esta ação vai apagar TODO o seu progresso permanentemente. 
                  Não será possível recuperar suas moedas, upgrades e pontos de prestige.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel className="bg-zinc-800 text-white border-zinc-700 hover:bg-zinc-700">
                  Cancelar
                </AlertDialogCancel>
                <AlertDialogAction
                  onClick={() => {
                    onResetSave();
                    onClose();
                  }}
                  className="bg-red-600 text-white hover:bg-red-700"
                  data-testid="confirm-reset"
                >
                  Sim, Resetar Tudo
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </DialogContent>
    </Dialog>
  );
}
