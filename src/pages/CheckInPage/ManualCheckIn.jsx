import Button from '../../components/common/Button.jsx';
import Icon from '../../components/common/Icon.jsx';
import { replaceClasses } from '../../utils/classes.js';
import { usePageController } from '../../hooks/PageControllerContext.jsx';

export default function ManualCheckIn() {
  const controller = usePageController();
  return (
    <form
      className={'flex flex-wrap flex-col sm:flex-row gap-space-xs'}
      id={'manualCheckinForm'}
      onSubmit={controller.submitManual}
    >
      {'\n'}
      <div className={'relative flex-1'}>
        {'\n'}
        <span className={'absolute inset-y-0 left-3.5 flex items-center text-outline pointer-events-none'}>
          {'\n'}
          <Icon className={'material-symbols-outlined text-[20px]'}>{'search'}</Icon>
          {'\n'}
        </span>
        {'\n'}
        <input
          id={'manualInput'}
          aria-label="Mã vé demo"
          placeholder={'Nhập mã demo: VV-AT-998812'}
          type={'text'}
          value={controller.manualValue}
          onChange={(event) => controller.setManualValue(event.target.value)}
          ref={controller.manualInputRef}
          className={replaceClasses(
            'w-full h-12 pl-11 pr-3 rounded-xl bg-[#141b2b] border border-[#232f45] text-on-surface font-body-md text-body-md placeholder:text-outline focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary focus:bg-[#191f2f] transition-all uppercase',
            [],
            controller.manualSuccess ? ['border-emerald-400', 'bg-emerald-950/30'] : [],
          )}
        />
        {'\n'}
      </div>
      {'\n'}
      <Button
        className={
          'h-12 px-6 rounded-xl bg-primary hover:bg-primary-container text-on-primary font-label-lg text-label-lg font-bold flex items-center justify-center gap-2 shrink-0 transition-all shadow-[0_0_16px_rgba(173,198,255,0.25)]'
        }
        type={'submit'}
      >
        {'\n'}
        <Icon className={'material-symbols-outlined text-[20px]'}>{'check_circle'}</Icon>
        {'\n'}
        <span>{'Kiểm Tra Ngay'}</span>
        {'\n'}
      </Button>
      {'\n'}
      {controller.manualResult === 'valid' && <p role="status" className="w-full text-sm text-emerald-300 sm:basis-full">Mã mẫu hợp lệ trong phiên demo. Xác nhận cho vào để xem trạng thái tiếp theo.</p>}
      {controller.manualResult === 'invalid' && <p role="alert" className="w-full text-sm text-rose-300 sm:basis-full">Không khớp mã vé mẫu. Chưa có dữ liệu vé thật để xác minh.</p>}
      {controller.manualResult === 'used' && <p role="status" className="w-full text-sm text-amber-300 sm:basis-full">Mã mẫu đã được xác nhận trong phiên demo này.</p>}
      {controller.manualResult === 'empty' && <p role="alert" className="w-full text-sm text-rose-300 sm:basis-full">Nhập mã vé mẫu để xem giao diện xác minh.</p>}
    </form>
  );
}
