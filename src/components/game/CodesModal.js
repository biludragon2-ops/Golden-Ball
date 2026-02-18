import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../ui/dialog';
import { Input } from '../ui/input';
import { Gift, CheckCircle, XCircle, AlertCircle } from 'lucide-react';

export default function CodesModal({ isOpen, onClose, onRedeemCode, usedCodes }) {
  const [code, setCode] = useState('');
  const [result, setResult] = useState(null); // 'success', 'already_used', 'invalid'
  const [message, setMessage] = useState('');

  const handleRedeem = () => {
    if (!code.trim()) return;
    
    const upperCode = code.toUpperCase().trim();
    
    // Check if already used
    if (usedCodes.includes(upperCode)) {
      setResult('already_used');
      setMessage('Este código já foi utilizado!');
      return;
    }
    
    // Try to redeem
    onRedeemCode(code);
    
    // Check result based on valid codes
    const validCodes = ['BOLINHA', 'JOGOBOM', 'ADM250732', 'BUFF'];
    if (validCodes.includes(upperCode)) {
      setResult('success');
      setMessage('Código resgatado com sucesso!');
      setCode('');
    } else {
      setResult('invalid');
      setMessage('Código inválido!');
    }
    
    // Clear message after 3 seconds
    setTimeout(() => {
      setResult(null);
      setMessage('');
    }, 3000);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleRedeem();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md bg-zinc-950 border-zinc-800" data-testid="codes-modal" aria-describedby="codes-description">
        <DialogHeader>
          <DialogTitle className="text-2xl font-heading flex items-center gap-2">
            <Gift className="text-amber-400" />
            <span className="gold-text">CÓDIGOS</span>
          </DialogTitle>
          <p id="codes-description" className="sr-only">Resgate códigos promocionais</p>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <p className="text-sm text-zinc-400">
            Digite um código promocional para receber recompensas especiais!
          </p>
          
          <div className="flex gap-2">
            <Input
              type="text"
              placeholder="Digite o código..."
              value={code}
              onChange={(e) => setCode(e.target.value)}
              onKeyPress={handleKeyPress}
              className="bg-zinc-900 border-zinc-700 text-white placeholder:text-zinc-500"
              data-testid="code-input"
            />
            <button
              onClick={handleRedeem}
              className="btn-gold px-6 py-2 rounded-lg"
              data-testid="redeem-code-btn"
            >
              Resgatar
            </button>
          </div>

          {/* Result message */}
          {result && (
            <div className={`p-3 rounded-lg flex items-center gap-2 ${
              result === 'success' 
                ? 'bg-green-500/20 border border-green-500/50 text-green-400'
                : result === 'already_used'
                  ? 'bg-orange-500/20 border border-orange-500/50 text-orange-400'
                  : 'bg-red-500/20 border border-red-500/50 text-red-400'
            }`}>
              {result === 'success' ? (
                <CheckCircle size={20} />
              ) : result === 'already_used' ? (
                <AlertCircle size={20} />
              ) : (
                <XCircle size={20} />
              )}
              <span className="font-medium">{message}</span>
            </div>
          )}

          {/* Used codes count */}
          {usedCodes.length > 0 && (
            <div className="pt-4 border-t border-zinc-800">
              <p className="text-xs text-zinc-500">
                Códigos já utilizados: {usedCodes.length}
              </p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
