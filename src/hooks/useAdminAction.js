import { useEffect, useRef, useState } from 'react';

export default function useAdminAction() {
  const locked = useRef(false);
  const mounted = useRef(true);
  const [state, setState] = useState({ busy: false, error: null, notice: '' });
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  async function run(operation, notice = 'Đã lưu thay đổi.') {
    if (locked.current) return { ok: false };
    locked.current = true;
    setState({ busy: true, error: null, notice: '' });
    try {
      const data = await operation();
      if (mounted.current) setState({ busy: false, error: null, notice });
      return { ok: true, data };
    } catch (error) {
      if (mounted.current) setState({ busy: false, error, notice: '' });
      return { ok: false, error };
    } finally {
      locked.current = false;
    }
  }
  return { ...state, run };
}
