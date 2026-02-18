import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '../ui/dialog';
import { formatNumber } from '../../utils/formatNumber';
import { Sparkles, AlertTriangle } from 'lucide-react';

export default function PrestigeModal({ isOpen, onClose, gameState, onPrestige }) {
  const prestigeThreshold = 1e12; // 1 trillion
  const canPrestige = gameState.coins >= prestigeThreshold;
  const newPrestigePoints = Math.floor(Math.sqrt(gameState.coins / 1e10));
  const currentBonus = gameState.prestigePoints * 10;
  const newBonus = (gameState.prestigePoints + newPrestigePoints) * 10;

  const handlePrestige = () => {
    if (canPrestige) {
      onPrestige();
      onClose();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md bg-zinc-950 border-purple-500/50" data-testid="prestige-modal">
        <DialogHeader>
          <DialogTitle className="text-2xl font-heading flex items-center gap-2">
            <Sparkles className="text-purple-400" />
            <span className="bg-gradient-to-r from-purple-400 to-violet-400 bg-clip-text text-transparent">
              PRESTIGE
            </span>
          </DialogTitle>
          <DialogDescription className="text-zinc-400">
            Resete seu progresso em troca de bônus permanentes
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Current Status */}
          <div className="p-4 rounded-xl bg-zinc-900 border border-zinc-800">
            <p className="text-sm text-zinc-400 mb-2">Suas moedas atuais</p>
            <p className="text-2xl font-mono font-bold text-amber-400 tabular-nums">
              {formatNumber(gameState.coins)}
            </p>
            <p className="text-sm text-zinc-500 mt-1">
              Necessário: {formatNumber(prestigeThreshold)}
            </p>
          </div>

          {/* Prestige Reward */}
          {canPrestige ? (
            <div className="p-4 rounded-xl bg-purple-500/10 border border-purple-500/30">
              <p className="text-sm text-purple-300 mb-2">Você receberá</p>
              <p className="text-3xl font-bold text-purple-400">
                +{newPrestigePoints} pontos de prestige
              </p>
              <div className="mt-3 pt-3 border-t border-purple-500/20">
                <p className="text-sm text-zinc-400">
                  Bônus total: <span className="text-purple-400">{currentBonus}%</span> → 
                  <span className="text-purple-300 font-bold"> {newBonus}%</span>
                </p>
              </div>
            </div>
          ) : (
            <div className="p-4 rounded-xl bg-zinc-900 border border-zinc-800">
              <div className="flex items-center gap-2 text-zinc-400 mb-2">
                <AlertTriangle size={16} />
                <p className="text-sm">Moedas insuficientes</p>
              </div>
              <p className="text-sm text-zinc-500">
                Você precisa de {formatNumber(prestigeThreshold)} moedas para fazer prestige.
              </p>
            </div>
          )}

          {/* Warning */}
          {canPrestige && (
            <div className="p-3 rounded-lg bg-orange-500/10 border border-orange-500/30 flex items-start gap-2">
              <AlertTriangle size={18} className="text-orange-400 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-orange-300">
                Prestige reseta: moedas, upgrades, nível do tabuleiro. 
                Mantém: pontos de prestige e bônus permanente.
              </p>
            </div>
          )}
        </div>

        <DialogFooter className="flex gap-3">
          <button
            onClick={onClose}
            className="btn-secondary px-6 py-3 rounded-xl"
          >
            Cancelar
          </button>
          <button
            onClick={handlePrestige}
            disabled={!canPrestige}
            className="btn-prestige px-6 py-3 rounded-xl flex items-center gap-2"
            data-testid="confirm-prestige"
          >
            <Sparkles size={18} />
            Fazer Prestige
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
