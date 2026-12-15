import { cities } from '../../data/categories.js';
import { eventCategories } from '../../data/eventCreation.js';
import FormField from './FormField.jsx';
import FormPanel from './FormPanel.jsx';
import ImageUpload from './ImageUpload.jsx';

export default function EventInfoStep({ draft, errors, updateInfo, updateVenue, setImageUploading }) {
  const field = (id) => ({
    id,
    value: draft[id],
    error: errors[id],
    onChange: (event) => updateInfo(id, event.target.value),
  });
  const venueField = (key) => ({
    id: `venue.${key}`,
    value: draft.venue[key],
    error: errors[`venue.${key}`],
    onChange: (event) => updateVenue(key, event.target.value),
  });

  return (
    <div className="grid min-w-0 gap-5 xl:grid-cols-[minmax(0,1.35fr)_minmax(280px,0.85fr)]">
      <div className="min-w-0 space-y-5">
        <FormPanel
          title="Thông tin cơ bản"
          description="Tên, danh mục và nội dung hiển thị trên trang sự kiện."
        >
          <FormField
            label="Tên sự kiện"
            required
            maxLength={120}
            placeholder="Ví dụ: Đêm nhạc mùa hè"
            {...field('name')}
          />
          <FormField as="select" label="Danh mục" required {...field('category')}>
            <option value="">Chọn danh mục sự kiện</option>
            {eventCategories.map(({ id, label }) => (
              <option key={id} value={id}>{label}</option>
            ))}
          </FormField>
          <ImageUpload
            id="description"
            label="Ảnh giới thiệu sự kiện"
            caption="Ảnh mô tả chi tiết nội dung chương trình và lưu ý khi tham dự"
            required
            naturalPreview
            value={draft.description}
            error={errors.description}
            onBusyChange={setImageUploading}
            onChange={(value) => updateInfo('description', value)}
          />
        </FormPanel>

        <FormPanel
          title="Địa điểm"
          description="Thông tin Venue được dùng chung cho các suất diễn của sự kiện."
        >
          <FormField
            label="Tên địa điểm"
            required
            maxLength={160}
            placeholder="Nhà hát, sân vận động…"
            {...venueField('name')}
          />
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div className="min-w-0 space-y-2">
              <FormField
                label="Tỉnh / Thành phố"
                required
                maxLength={80}
                list="event-cities"
                placeholder="Nhập tỉnh/thành phố"
                {...venueField('city')}
              />
              <datalist id="event-cities">
                {cities.filter(({ id }) => id !== 'all').map(({ id, label }) => (
                  <option key={id} value={label} />
                ))}
              </datalist>
            </div>
            <FormField
              label="Sức chứa (không bắt buộc)"
              numericFormat
              placeholder="Số người"
              hint="Theo thông tin địa điểm."
              {...venueField('capacity')}
            />
          </div>
          <FormField
            label="Địa chỉ"
            required
            maxLength={300}
            placeholder="Số nhà, đường, phường/xã…"
            {...venueField('address')}
          />
        </FormPanel>
      </div>

      <aside className="min-w-0 space-y-5">
        <FormPanel
          title="Ảnh sự kiện"
          description="Hình ảnh được lưu trong bản nháp trên trình duyệt này."
        >
          <div className="grid gap-5">
            <ImageUpload
              id="cover"
              label="Ảnh bìa"
              caption="Ảnh ngang 16:9 · dùng làm thumbnail sự kiện"
              required
              value={draft.cover}
              error={errors.cover}
              onBusyChange={setImageUploading}
              onChange={(value) => updateInfo('cover', value)}
            />
            <ImageUpload
              id="banner"
              label="Banner sự kiện"
              caption="Ảnh ngang 33:10 · Không bắt buộc"
              aspectRatio="33 / 10"
              compact
              contain
              value={draft.banner}
              onBusyChange={setImageUploading}
              onChange={(value) => updateInfo('banner', value)}
            />
          </div>
        </FormPanel>

        <FormPanel
          title="Sơ đồ chỗ ngồi"
          description="Không bắt buộc. Thêm sơ đồ khu vực hoặc chỗ ngồi nếu sự kiện có."
        >
          <ImageUpload
            id="seatingMap"
            label="Ảnh sơ đồ"
            value={draft.seatingMap}
            onBusyChange={setImageUploading}
            onChange={(value) => updateInfo('seatingMap', value)}
          />
        </FormPanel>

        <div className="rounded-2xl border border-[#E8E2D7] bg-[#F6F4EF] p-4 sm:p-5">
          <p className="text-sm font-bold text-[#20252B]">Chuẩn bị nội dung tốt hơn</p>
          <p className="mt-1.5 text-sm leading-6 text-[#68727C]">
            Dùng ảnh bìa rõ nét, tên sự kiện dễ nhận biết và mô tả ngắn gọn để người tham dự nắm được nội dung.
          </p>
        </div>
      </aside>
    </div>
  );
}
