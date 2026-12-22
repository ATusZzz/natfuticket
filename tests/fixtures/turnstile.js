export async function mockBookingCaptcha(page, { manual = false, expiresInSeconds = 900 } = {}) {
  await page.route('https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit', (route) =>
    route.fulfill({
      contentType: 'text/javascript',
      body: `
        window.turnstile = {
          render(element, options) {
            const submit = () => options.callback('test-turnstile-token');
            if (${manual}) {
              const button = document.createElement('button');
              button.textContent = 'Xác minh CAPTCHA';
              button.onclick = submit;
              element.append(button);
            } else {
              Promise.resolve().then(submit);
            }
            return 1;
          },
          remove() {}
        };
      `,
    }),
  );
  await page.route('**/api/bookings/captcha/verify', (route) =>
    route.fulfill({ json: { token: 'test-booking-grant', expiresInSeconds } }),
  );
}
