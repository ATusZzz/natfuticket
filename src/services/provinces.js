const provincesUrl = 'https://provinces.open-api.vn/api/v2/?depth=1';
const legacyCityCodes = { hn: '01', dn: '48', hcm: '79', ct: '92' };

export function provinceCode(value) {
  const code = String(value ?? '');
  if (Object.hasOwn(legacyCityCodes, code)) return legacyCityCodes[code];
  return /^\d{1,2}$/.test(code) ? code.padStart(2, '0') : 'all';
}

export async function fetchProvinces(signal) {
  const response = await fetch(provincesUrl, {
    credentials: 'omit',
    signal: AbortSignal.any([signal, AbortSignal.timeout(10000)]),
  });
  if (!response.ok) throw new Error('Không tải được danh sách tỉnh thành.');

  const provinces = await response.json();
  if (
    !Array.isArray(provinces) ||
    !provinces.length ||
    provinces.some(({ code, name }) => !Number.isInteger(code) || typeof name !== 'string')
  ) {
    throw new Error('Danh sách tỉnh thành không hợp lệ.');
  }

  return provinces
    .map(({ code, name }) => ({ id: String(code).padStart(2, '0'), label: name }))
    .sort((first, second) => first.label.localeCompare(second.label, 'vi'));
}
