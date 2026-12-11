import Button from '../../components/common/Button.jsx';

export default function EventStepper({ step, allowedStep, goToStep, busy, creationSteps }) {
  return (
    <nav
      aria-label="Các bước tạo sự kiện"
      className="w-full rounded-[20px] border border-[#E2DED5] bg-white p-3 shadow-sm lg:p-4"
    >
      <ol className={`grid gap-1 lg:gap-2 ${creationSteps.length === 4 ? 'grid-cols-4' : 'grid-cols-3'}`}>
        {creationSteps.map((item, index) => (
          <li key={item.id}>
            <Button
              type="button"
              onClick={() => goToStep(index)}
              disabled={busy || index > allowedStep}
              aria-current={index === step ? 'step' : undefined}
              aria-label={`Bước ${index + 1}: ${item.title}`}
              className={`flex h-full w-full items-center justify-center rounded-xl p-2 text-center transition-colors disabled:cursor-not-allowed disabled:opacity-50 lg:p-3 lg:text-left ${index === step ? 'bg-[#FAE8E1] text-[#A93624]' : 'text-[#68727C] hover:bg-[#F6F4EF]'}`}
            >
              <span className="flex flex-col lg:flex-row items-center gap-2 lg:gap-3 min-w-0 max-w-full">
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-sm ${index === step ? 'vv-cta-text border-[#C94932] bg-[#C94932] text-white' : index < step ? 'border-[#E7C2B7] bg-[#FAE8E1] text-[#A93624]' : 'border-[#E2DED5] text-[#68727C]'}`}
                >
                  {index + 1}
                </span>
                <span className="min-w-0">
                  <span className="text-[10px] sm:text-xs lg:hidden">{item.shortTitle}</span>
                  <span className="hidden lg:block text-sm">{item.title}</span>
                </span>
              </span>
            </Button>
          </li>
        ))}
      </ol>
    </nav>
  );
}
