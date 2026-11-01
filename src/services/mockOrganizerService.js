import { eventDetails } from '../data/eventDetails.js';
import { getPublicEvents } from './eventCatalog.js';
import { readEventDraft } from './eventDrafts.js';

export const demoOrganizer = {
  id: 'org-yeah1-spacespeakers-demo',
  name: eventDetails.organizer.name,
};

// Explicit mock ownership relation: only the detailed event currently names its organizer.
const eventOwnerById = {
  'anh-trai': demoOrganizer.id,
};

export function getEventsForOrganizer(organizerId) {
  return getPublicEvents().filter((event) => eventOwnerById[event.id] === organizerId);
}

export async function getDraftForOrganizer(organizerId) {
  const record = await readEventDraft();
  return record?.ownerId === organizerId ? record : null;
}
