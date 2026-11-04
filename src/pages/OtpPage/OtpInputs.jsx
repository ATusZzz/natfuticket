export default function OtpInputs({ controller }) {
  return (
    <fieldset className="space-y-3">
      <legend className="otp-label w-full text-center text-sm font-semibold mb-3">Mã OTP gồm 6 số</legend>
      <div className="grid grid-cols-6 gap-2 sm:gap-3">
        {controller.digits.map((digit, index) => (
          <input
            key={index}
            ref={(node) => {
              controller.inputRefs.current[index] = node;
            }}
            type="text"
            inputMode="numeric"
            autoComplete={index === 0 ? 'one-time-code' : 'off'}
            maxLength={6}
            aria-label={`Số OTP ${index + 1}`}
            value={digit}
            disabled={!controller.pending || controller.busy}
            aria-invalid={Boolean(controller.error)}
            aria-describedby={controller.error ? 'otp-error' : undefined}
            onChange={(event) => controller.enterDigits(index, event.target.value)}
            onFocus={(event) => event.target.select()}
            onKeyDown={(event) => controller.handleKey(index, event)}
            onPaste={(event) => {
              event.preventDefault();
              controller.enterDigits(index, event.clipboardData.getData('text'));
            }}
            className="otp-input min-w-0 w-full h-12 sm:h-14 rounded-xl text-center text-xl sm:text-2xl font-bold p-0 disabled:opacity-60"
          />
        ))}
      </div>
    </fieldset>
  );
}
