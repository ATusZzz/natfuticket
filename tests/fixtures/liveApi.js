import { expect } from '@playwright/test';

const target = process.env.NATFU_LIVE_API_URL || 'http://127.0.0.1:8081';

export async function connectLiveApi(page) {
  if (!['127.0.0.1', 'localhost'].includes(new URL(target).hostname))
    throw new Error('Test live chỉ dùng BE local với DB kiểm thử riêng.');
  await page.route('**/api/**', async (route) => {
    const original = new URL(route.request().url());
    const response = await route.fetch({ url: target + original.pathname + original.search });
    await route.fulfill({ response });
  });
}

export async function readLiveJson(page, path) {
  const response = await page.request.get(target + path);
  expect(response.ok(), `API kiểm thử phải sẵn sàng: ${path}`).toBe(true);
  return response.json();
}
