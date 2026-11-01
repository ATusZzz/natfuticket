import { useRef, useState } from 'react';
import useTimers from './useTimers.js';

export default function useElectronicTicket() {
  const [walletVisible, setWalletVisible] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const walletTimer = useRef(null);
  const schedule = useTimers();
  function toggleWalletToast() {
    clearTimeout(walletTimer.current);
    setWalletVisible(true);
    walletTimer.current = schedule(() => setWalletVisible(false), 4000);
  }
  return {
    walletVisible,
    shareOpen,
    toggleWalletToast,
    toggleShareModal: () => setShareOpen((previous) => !previous),
  };
}
