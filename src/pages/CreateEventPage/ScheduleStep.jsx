import Button from '../../components/common/Button.jsx';
import Icon from '../../components/common/Icon.jsx';
import DateTimeField from './DateTimeField.jsx';
import FormField from './FormField.jsx';
import FormPanel from './FormPanel.jsx';
import { effectiveOrderLimit, orderLimitError, ticketPalette } from '../../data/eventCreation.js';

function TicketEditor({ orderLimit, show, ticket, number, errors, updateTicket, removeTicket }) {
  const max = effectiveOrderLimit(ticket.totalQuantity, orderLimit);
  const prefix = `shows.${show.id}.tickets.${ticket.id}`;
  const field = (key) => ({
    id: `${prefix}.${key}`,
    value: ticket[key],
    error: errors[`${prefix}.${key}`],
    onChange: (event) => updateTicket(show.id, ticket.id, key, event.target.value),
  });

  return (
    <fieldset className="min-w-0 space-y-5 rounded-2xl border border-[#E7E2D8] bg-[#FCFBF9] p-4 sm:p-5">
      <legend className="px-2 text-sm font-bold text-[#20252B]">Loại vé {number}</legend>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-[#20252B]">Thông tin loại vé</p>
          <p className="mt-1 text-xs leading-5 text-[#68727C]">Giá, số lượng phát hành và giới hạn mỗi đơn.</p>
        </div>
        {show.tickets.length > 1 && (
          <Button
            type="button"
            className="shrink-0 rounded-lg px-2 py-1 text-xs font-semibold text-[#A93624] hover:bg-[#FAE8E1] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#A93624]"
            aria-label={`Xóa loại vé ${number}`}
            onClick={() => removeTicket(show.id, ticket.id)}
          >
            Xóa
          </Button>
        )}
      </div>

      <div className="space-y-2">
        <p className="text-sm font-semibold text-[#20252B]">Màu loại vé</p>
        <div className="flex flex-wrap gap-2" role="group" aria-label={`Màu loại vé ${number}`}>
          {ticketPalette.map((color) => (
            <button key={color} type="button" aria-label={`Màu ${color}`} aria-pressed={(ticket.colorCode || ticketPalette[0]) === color}
              onClick={() => updateTicket(show.id, ticket.id, 'colorCode', color)}
              className={`h-9 w-9 rounded-full border-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A93624] ${(ticket.colorCode || ticketPalette[0]) === color ? 'border-[#20252B] ring-2 ring-[#D8D2C8] ring-offset-2' : 'border-white'}`}
              style={{ backgroundColor: color }} />
          ))}
          <label className="inline-flex min-h-9 cursor-pointer items-center gap-2 rounded-lg border border-[#D8D2C8] bg-white px-2 text-xs font-semibold text-[#414A52] focus-within:outline focus-within:outline-2 focus-within:outline-[#A93624]">
            <input type="color" aria-label={`Màu tùy chỉnh loại vé ${number}`}
              value={ticket.colorCode || ticketPalette[0]}
              onChange={(event) => updateTicket(show.id, ticket.id, 'colorCode', event.target.value)}
              className="h-6 w-6 cursor-pointer rounded border-0 bg-transparent p-0" />
            Tùy chỉnh
          </label>
        </div>
      </div>

      <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <FormField
            label="Tên loại vé"
            required
            maxLength={80}
            placeholder="Ví dụ: Vé tiêu chuẩn, Vé VIP"
            {...field('name')}
          />
        </div>
        <FormField
          label="Giá vé (VNĐ)"
          numericFormat
          min={0}
          max={1000000000}
          step={1}
          required
          placeholder="0"
          hint="Nhập 0 nếu vé miễn phí."
          {...field('price')}
        />
        <FormField
          label="Tổng số vé"
          numericFormat
          min={1}
          max={1000000}
          step={1}
          required
          placeholder="Số lượng phát hành"
          {...field('totalQuantity')}
        />
        <FormField
          label="Số vé tối đa / đơn"
          numericFormat
          min={1}
          max={max ?? undefined}
          step={1}
          required
          hint={max ? `Tối đa ${max} vé mỗi đơn.` : undefined}
          {...field('maxPerOrder')}
          error={errors[`${prefix}.maxPerOrder`] || orderLimitError(ticket, orderLimit)}
        />
        <FormField
          as="textarea"
          label="Mô tả loại vé (không bắt buộc)"
          rows={2}
          maxLength={2000}
          placeholder="Thông tin về loại vé…"
          {...field('description')}
        />
      </div>

      <div className="border-t border-[#E7E2D8] pt-4">
        <p className="mb-3 flex items-center gap-2 text-sm font-semibold text-[#20252B]">
          <Icon className="material-symbols-outlined text-[18px] text-[#A93624]" aria-hidden="true">schedule</Icon>
          Thời gian mở bán của loại vé
        </p>
        <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2">
          <DateTimeField label="Mở bán lúc" required {...field('saleStart')} />
          <DateTimeField label="Đóng bán lúc" required {...field('saleEnd')} />
        </div>
      </div>
    </fieldset>
  );
}

export default function ScheduleStep({
  orderLimit,
  draft,
  errors,
  updateShow,
  updateTicket,
  addShow,
  removeShow,
  addTicket,
  removeTicket,
}) {
  return (
    <div className="space-y-5">
      <div className="flex items-start gap-3 rounded-2xl border border-[#DDD8CA] bg-[#F6F4EF] px-4 py-3.5 text-sm leading-6 text-[#4F5B60]">
        <Icon className="mt-0.5 shrink-0 text-[20px] text-[#A93624]" aria-hidden="true">info</Icon>
        <p>Nhập ngày giờ theo dạng dd/mm/yyyy HH:mm hoặc nhấn biểu tượng lịch. Tất cả thời gian đều theo giờ Việt Nam (UTC+7).</p>
      </div>

      {draft.shows.map((show, index) => {
        const key = `shows.${show.id}`;
        const dateField = (field) => ({
          id: `${key}.${field}`,
          required: true,
          value: show[field],
          error: errors[`${key}.${field}`],
          onChange: (event) => updateShow(show.id, field, event.target.value),
        });

        return (
          <FormPanel
            key={show.id}
            title={`Suất diễn ${index + 1}`}
            description="Thời gian bắt đầu và kết thúc của suất diễn."
            action={draft.shows.length > 1 && (
              <Button
                type="button"
                className="shrink-0 rounded-lg px-2 py-1 text-xs font-semibold text-[#A93624] hover:bg-[#FAE8E1] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#A93624]"
                aria-label={`Xóa suất diễn ${index + 1}`}
                onClick={() => removeShow(show.id)}
              >
                Xóa suất diễn
              </Button>
            )}
          >
            <FormField
              label="Tên suất diễn (không bắt buộc)"
              id={`${key}.name`}
              maxLength={160}
              placeholder={`Suất diễn ${index + 1}`}
              hint="Nếu để trống, hệ thống đặt tên theo thứ tự suất diễn."
              value={show.name ?? ''}
              error={errors[`${key}.name`]}
              onChange={(event) => updateShow(show.id, 'name', event.target.value)}
            />
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <DateTimeField label="Bắt đầu suất diễn" {...dateField('start')} />
              <DateTimeField label="Kết thúc suất diễn" {...dateField('end')} />
            </div>
            {errors[`${key}.tickets`] && <p className="text-xs text-[#A93624]" role="alert">{errors[`${key}.tickets`]}</p>}
            <div className="space-y-4 border-t border-[#EEEAE2] pt-5">
              {show.tickets.map((ticket, ticketIndex) => (
                <TicketEditor
                  orderLimit={orderLimit}
                  key={ticket.id}
                  show={show}
                  ticket={ticket}
                  number={ticketIndex + 1}
                  errors={errors}
                  updateTicket={updateTicket}
                  removeTicket={removeTicket}
                />
              ))}
              <Button
                type="button"
                className="creation-secondary min-h-11 w-full border-dashed"
                onClick={() => addTicket(show.id)}
              >
                + Thêm loại vé
              </Button>
            </div>
          </FormPanel>
        );
      })}

      <Button
        type="button"
        className="creation-secondary min-h-11 w-full"
        aria-describedby="copy-show-note"
        onClick={addShow}
      >
        + Thêm suất diễn
      </Button>
      <p id="copy-show-note" className="text-center text-xs text-[#4F5B60]">
        Suất mới sao chép các hạng vé từ suất đầu tiên. Bạn có thể chỉnh sửa riêng từng suất và cần đặt lại lịch bán.
      </p>
    </div>
  );
}
