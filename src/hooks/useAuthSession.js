import { useContext } from 'react';
import { AuthSessionContext } from '../context/AuthSessionContext.js';

export default function useAuthSession() {
  const session = useContext(AuthSessionContext);
  if (!session) throw new Error('AuthSessionProvider is missing');
  return session;
}
