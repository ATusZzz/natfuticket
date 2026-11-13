import { ApiError, getJson, patchForm } from './api.js';

function readProfile(data) {
  if (
    !Number.isSafeInteger(data?.userId) ||
    data.userId <= 0 ||
    typeof data.email !== 'string' ||
    typeof data.fullName !== 'string' ||
    !['MALE', 'FEMALE', 'OTHER'].includes(data.gender)
  ) {
    throw new ApiError('Chưa nhận đủ thông tin hồ sơ. Vui lòng thử lại.');
  }
  return data;
}

export async function fetchProfile({ signal } = {}) {
  return readProfile(await getJson('/api/users/me', { signal }));
}

export async function updateProfile(form, avatar, removeAvatar) {
  const data = new FormData();
  data.append(
    'profile',
    new Blob(
      [
        JSON.stringify({
          fullName: form.fullName.trim(),
          phone: form.phone.trim() || null,
          dateOfBirth: form.dateOfBirth || null,
          gender: form.gender,
          removeAvatar,
        }),
      ],
      { type: 'application/json' },
    ),
    'profile.json',
  );
  if (avatar) data.append('avatar', avatar);
  return readProfile(await patchForm('/api/users/me', data));
}
