import { adminQuery, adminWrite } from './adminApi.js';
import { fetchApi, readResponse } from './api.js';
import { saveCsv } from './adminReports.js';

export const payoutsPath = '/api/admin/payouts';

export function updatePayout(detail, action, values) {
  const { item, revision, preview } = detail;
  if (action === 'create') return adminWrite(payoutsPath, 'POST', { eventId: item.eventId, preview });
  return adminWrite(payoutsPath + '/' + item.payoutId + '/' + action, 'POST', {
    revision,
    preview: action === 'reopen' ? preview : undefined,
    ...values,
  });
}

export async function exportPayouts(filters) {
  const response = await fetchApi(payoutsPath + '/export?' + adminQuery(filters), {
    credentials: 'include',
    cache: 'no-store',
    signal: AbortSignal.timeout(60000),
  });
  if (!response.ok) await readResponse(response);
  if (!response.headers.get('content-type')?.includes('text/csv'))
    throw new Error('Không thể xuất đối soát.');
  saveCsv(await response.blob(), 'doi-soat.csv');
}
