import { useCallback, useLayoutEffect, useRef, useState } from 'react';

const demoTicketCode = 'VV-AT-998812';

export default function useCheckIn() {
  const [checkedInCount, setCheckedInCount] = useState(0);
  const [manualValue, setManualValue] = useState('');
  const [manualResult, setManualResult] = useState(null);
  const [demoTicketUsed, setDemoTicketUsed] = useState(false);
  const manualInputRef = useRef(null);

  const confirmEntry = useCallback(() => {
    if (manualResult !== 'valid') return;
    setCheckedInCount((previous) => previous + 1);
    setDemoTicketUsed(true);
    setManualResult('used');
  }, [manualResult]);

  useLayoutEffect(() => {
    function onKeyDown(event) {
      if (event.key === 'F2') {
        event.preventDefault();
        manualInputRef.current?.focus();
      }
    }
    document.addEventListener('keydown', onKeyDown, true);
    return () => document.removeEventListener('keydown', onKeyDown, true);
  }, []);

  function updateManualValue(value) {
    setManualValue(value);
    setManualResult(null);
  }

  function submitManual(event) {
    event.preventDefault();
    const normalized = manualValue.trim().replace(/^#/, '').replace(/\s+/g, '').toUpperCase();
    if (!normalized) {
      setManualResult('empty');
      return;
    }
    if (normalized !== demoTicketCode) {
      setManualResult('invalid');
      return;
    }
    if (demoTicketUsed) {
      setManualResult('used');
      return;
    }
    setManualResult('valid');
  }

  return {
    checkedInCount,
    manualValue,
    setManualValue: updateManualValue,
    manualResult,
    manualSuccess: manualResult === 'valid',
    manualInputRef,
    confirmEntry,
    submitManual,
  };
}
