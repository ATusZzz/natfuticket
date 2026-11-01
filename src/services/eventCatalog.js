import events from '../data/events.json';
import { eventDetails } from '../data/eventDetails.js';

// Keep event reads behind one small boundary so a future API client can replace this mock.
export function getPublicEvents() {
  return events;
}

export function getPublicEventById(eventId) {
  return events.find((event) => event.id === eventId) ?? null;
}

export function getPublicEventDetails(eventId) {
  return eventId === 'anh-trai' ? eventDetails : null;
}
