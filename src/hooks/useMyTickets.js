import { useCallback, useState } from 'react';

export default function useMyTickets() {
  const [selectedTicket, setSelectedTicket] = useState(null);
  const closeTicket = useCallback(() => setSelectedTicket(null), []);
  return {
    selectedTicket,
    openTicket: setSelectedTicket,
    closeTicket,
  };
}
