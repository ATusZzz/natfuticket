import BrandLogo from '../common/BrandLogo.jsx';

const footerClasses = {
  trang_chu: 'w-full bg-white text-[#20252B] border-t border-[#E2DED5]',
  tim_kiem_su_kien: 'w-full bg-white text-[#20252B] border-t border-[#E2DED5]',
  chi_tiet_su_kien: 'w-full bg-white text-[#20252B] border-t border-[#E2DED5]',
  dang_nhap: 'w-full bg-white text-[#20252B] border-t border-[#E2DED5]',
  ve_cua_toi: 'w-full bg-white text-[#20252B] border-t border-[#E2DED5]',
  thanh_toan: 'w-full bg-white text-[#20252B] border-t border-[#E2DED5]',
  ticket_qr: 'w-full bg-white text-[#20252B] border-t border-[#E2DED5]',
};

export default function Footer({ variant }) {
  return (
    <footer
      className={footerClasses[variant] || 'w-full bg-white text-[#20252B] border-t border-[#E2DED5]'}
    >
      <div className="max-w-7xl mx-auto px-4 lg:px-8 py-8 flex flex-col items-center gap-3 text-center">
        <BrandLogo />
        <p className="font-body-sm text-sm text-[#68727C]">© 2026 NATFU Ticket. Tất cả quyền được bảo lưu.</p>
      </div>
    </footer>
  );
}
