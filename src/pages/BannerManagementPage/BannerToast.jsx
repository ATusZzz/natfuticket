import Icon from '../../components/common/Icon.jsx';
import { replaceClasses } from '../../utils/classes.js';
import { usePageController } from '../../hooks/PageControllerContext.jsx';

export default function BannerToast() {
  const controller = usePageController();
  return (
    <div
      id={'toast-message'}
      className={replaceClasses(
        'fixed bottom-6 right-6 z-50 translate-y-20 opacity-0 transition-all duration-300 pointer-events-none px-4 py-3 rounded-xl bg-surface-container-high border border-primary/30 text-on-surface shadow-2xl flex items-center gap-3',
        ['translate-y-20', 'opacity-0', 'pointer-events-none'],
        controller.toast.visible
          ? ['translate-y-0', 'opacity-100']
          : ['translate-y-20', 'opacity-0', 'pointer-events-none'],
      )}
    >
      {'\n'}
      <Icon className={'material-symbols-outlined text-primary text-[24px]'}>{'check_circle'}</Icon>
      {'\n'}
      <div>
        {'\n'}
        <p className={'font-label-lg font-bold'} id={'toast-title'}>
          {controller.toast.title}
        </p>
        {'\n'}
        <p className={'font-body-sm text-on-surface-variant'} id={'toast-desc'}>
          {controller.toast.description}
        </p>
        {'\n'}
      </div>
      {'\n'}
    </div>
  );
}
