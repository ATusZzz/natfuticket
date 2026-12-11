import { useState } from 'react';
import FormPanel from './FormPanel.jsx';
import ZoneMapEditor from './ZoneMapEditor.jsx';

export default function ZoneMapStep({ draft, updateZones, pending, onPendingChange }) {
  const [selectedShowId, setSelectedShowId] = useState(draft.shows[0]?.id);
  const show = draft.shows.find((item) => item.id === selectedShowId) || draft.shows[0];
  if (!show || !draft.seatingMap) return null;
  return (
    <FormPanel title="Thiết lập khu vực vé" description="Không bắt buộc. Chọn loại vé và vẽ trực tiếp lên ảnh sơ đồ.">
      {draft.shows.length > 1 && <label className="block text-sm font-semibold text-[#20252B]">Suất diễn
        <select value={show.id} disabled={pending} onChange={(event) => setSelectedShowId(event.target.value)} className="creation-input mt-2">
          {draft.shows.map((item, index) => <option key={item.id} value={item.id}>{item.name || `Suất diễn ${index + 1}`}</option>)}
        </select>
      </label>}
      <ZoneMapEditor key={show.id} image={draft.seatingMap} show={show} onSave={(zones) => updateZones(show.id, zones)} onPendingChange={onPendingChange} />
      <p className="text-xs leading-5 text-[#68727C]">Vùng đã đóng được giữ trong bản nháp. Chọn Lưu bản nháp hoặc gửi kiểm duyệt để lưu lên máy chủ.</p>
    </FormPanel>
  );
}
