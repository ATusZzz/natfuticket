import Button from '../../components/common/Button.jsx';
import Icon from '../../components/common/Icon.jsx';

const labels = ['Chọn vé', 'Thông tin khách hàng', 'Thanh toán'];
export default function CheckoutSteps({ step, onRevisit }) {
  return (
    <nav
      aria-label="Các bước mua vé"
      className="bg-[#0f172a] border border-[#222f43] rounded-2xl shadow-lg p-4 lg:p-6"
    >
      <div className="relative max-w-3xl mx-auto">
        <div className="absolute left-[16.67%] right-[16.67%] top-5 h-1 bg-[#1e293b]" aria-hidden="true">
          <div
            className="h-full bg-primary-container transition-all duration-300"
            style={{ width: `${(step - 1) * 50}%` }}
          />
        </div>
        <ol className="grid grid-cols-3 gap-2">
          {labels.map((label, index) => (
            <li key={label} className="relative z-10">
              <Button
                type="button"
                aria-label={`Bước ${index + 1}: ${label}`}
                aria-current={step === index + 1 ? 'step' : undefined}
                disabled={index + 1 >= step}
                onClick={() => onRevisit(index + 1)}
                className="w-full flex flex-col items-center gap-2 text-center disabled:cursor-default"
              >
                <span
                  className={`w-10 h-10 rounded-full ring-4 ring-[#0f172a] flex items-center justify-center font-bold ${index + 1 <= step ? 'bg-primary-container text-white shadow-md' : 'bg-[#1e293b] text-[#94a3b8]'}`}
                >
                  {index + 1 < step ? (
                    <Icon className="material-symbols-outlined text-[20px]" aria-hidden="true">
                      check
                    </Icon>
                  ) : (
                    index + 1
                  )}
                </span>
                <span
                  className={`text-xs sm:text-sm font-label-md font-semibold max-w-[150px] ${index + 1 === step ? 'text-white' : 'text-[#94a3b8]'}`}
                >
                  {label}
                </span>
              </Button>
            </li>
          ))}
        </ol>
      </div>
    </nav>
  );
}
