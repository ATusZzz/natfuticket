import useBannerDrag from '../../hooks/useBannerDrag.js';
import './SelectedBannerList.css';

function previewIndex(index, preview) {
  if (!preview) return index;
  const { from, to } = preview;
  if (index === from) return to;
  if (index > from && index <= to) return index - 1;
  if (index < from && index >= to) return index + 1;
  return index;
}

export default function SelectedBannerList({ items, busy, onReorder, onRemove }) {
  const { list, preview, controls } = useBannerDrag(items.length, busy, onReorder);

  return (
    <>
      <p id="banner-sort-help" className="admin-muted">
        Nhấn giữ sự kiện rồi kéo lên hoặc xuống để đổi thứ tự. Có thể dùng phím ↑ hoặc ↓ khi chọn sự kiện.
      </p>
      <ul
        ref={list}
        className={preview ? 'selected-banner-list is-sorting' : 'selected-banner-list'}
        aria-label="Thứ tự sự kiện trên trang chủ"
        aria-busy={busy}
      >
        {items.map((item, index) => {
          const position = previewIndex(index, preview);
          const dragging = preview?.from === index;
          const shift = !dragging && position !== index ? (position - index) * preview.step : 0;
          return (
            <li
              key={item.id}
              data-banner-id={item.id}
              className={dragging ? 'selected-banner-row is-dragging' : 'selected-banner-row'}
              style={shift ? { translate: `0 ${shift}px` } : undefined}
            >
              <div
                role="button"
                tabIndex={busy ? -1 : 0}
                className="selected-banner-drag"
                aria-label={`Sắp xếp ${item.title}`}
                aria-describedby="banner-sort-help"
                aria-disabled={busy}
                {...controls(index)}
              >
                <span className="selected-banner-handle" aria-hidden="true">
                  ⠿
                </span>
                <span className="selected-banner-order" aria-hidden="true">
                  {position + 1}
                </span>
                <img className="admin-thumbnail" src={item.imageUrl} alt="" draggable={false} />
                <div className="selected-banner-info">
                  <strong>{item.title}</strong>
                  <small>{item.visible ? 'Đang hiển thị' : 'Đã ẩn do trạng thái hoặc lịch diễn'}</small>
                </div>
              </div>
              <div className="admin-actions">
                <button
                  type="button"
                  className="secondary"
                  disabled={busy}
                  aria-label={`Gỡ ${item.title} khỏi trang chủ`}
                  onClick={() => onRemove(item.id)}
                >
                  Gỡ
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}
