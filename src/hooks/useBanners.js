import { useRef, useState } from 'react';
import useTimers from './useTimers.js';

export default function useBanners() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerTitle, setDrawerTitle] = useState('Thêm / Chỉnh Sửa Banner Mới');
  const [campaignName, setCampaignName] = useState('Concert Anh Trai Vượt Ngàn Chông Gai - Mở Bán Đợt 2');
  const [bannerFilter, setBannerFilter] = useState(null);
  const [toast, setToast] = useState({
    visible: false,
    title: '',
    description: '',
  });
  const fileInputRef = useRef(null);
  const schedule = useTimers();
  const toastTimer = useRef(null);
  function showToast(title, description) {
    clearTimeout(toastTimer.current);
    setToast({ visible: true, title, description });
    toastTimer.current = schedule(() => setToast((previous) => ({ ...previous, visible: false })), 3500);
  }
  function openDrawer(edit = false, name = '') {
    setDrawerTitle(edit ? 'Chỉnh Sửa Banner & Tối Ưu Tần Suất' : 'Thêm / Tạo Mới Banner Quảng Cáo');
    if (edit && name) setCampaignName(name);
    setDrawerOpen(true);
  }
  function publishBanner() {
    showToast('Chưa thể xuất bản', 'Bản demo chưa lưu hoặc đồng bộ banner. Cần Backend để thực hiện thao tác này.');
  }
  function saveDraft() {
    showToast('Bản nháp chưa được lưu', 'Nội dung hiện chỉ nằm trong giao diện và sẽ mất khi đóng trang.');
  }
  function uploadFile(event) {
    const file = event.target.files?.[0];
    if (file) showToast('Đã chọn ảnh', `${file.name} chỉ được chọn trong phiên demo, chưa tải lên máy chủ.`);
  }
  return {
    drawerOpen,
    drawerTitle,
    campaignName,
    setCampaignName,
    bannerFilter,
    setBannerFilter,
    toast,
    fileInputRef,
    openDrawer,
    closeDrawer: () => setDrawerOpen(false),
    publishBanner,
    saveDraft,
    uploadFile,
  };
}
