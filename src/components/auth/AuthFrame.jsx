import BrandLogo from '../common/BrandLogo.jsx';

export default function AuthFrame({ title, children }) {
  return (
    <section
      data-auth-frame
      data-visual-tone="dark"
      className="relative w-full min-h-screen flex items-center justify-center p-gutter-mobile lg:p-margin overflow-hidden bg-[#070e1d]"
    >
      <div
        className="absolute inset-0 bg-cover bg-center scale-105 filter blur-sm opacity-55 mix-blend-screen"
        aria-hidden="true"
        style={{
          backgroundImage:
            "url('https://lh3.googleusercontent.com/aida-public/AB6AXuA7lQGcxCghcfYQ_6K_1SH_jcUM84wOTF4puH8uiR3Zn7jwvpvKhn233JNhChA8Thc5CV7TyMlIPTv7jSO6DthZidrBuqF1KojHvCKDVD5D1fBtEckQpRWykS8zgzvfRQ7-cX7dC7KWagDnx1KABsTEeEm_Ab_uwXhLsjKMzqf56I5RGIZ3_VBI6Mzdgjax7MsWKL1uSW35ymlRx1UPzBPz8z73hUg_lCw-GQvvoSZFq4aWjig8j8y3')",
        }}
      />
      <div
        className="absolute inset-0 bg-gradient-to-b from-[#070e1d]/90 via-[#070e1d]/85 to-[#070e1d]"
        aria-hidden="true"
      />
      <div
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(77,142,255,0.18)_0%,_rgba(11,15,25,0.95)_70%)]"
        aria-hidden="true"
      />
      <div className="relative w-full max-w-[520px] my-space-md z-10">
        <div
          className="absolute -inset-1 bg-gradient-to-r from-primary-container/30 via-indigo-600/20 to-secondary-container/30 rounded-[24px] blur-xl opacity-80 pointer-events-none"
          aria-hidden="true"
        />
        <div className="relative bg-[#141b2b]/85 backdrop-blur-2xl rounded-2xl p-space-md sm:p-space-lg shadow-[0_20px_60px_-15px_rgba(0,0,0,0.85)] border border-slate-700/60 ring-1 ring-white/10">
          <div className="flex flex-col items-center text-center mb-space-md">
            <BrandLogo
              className="font-headline-md text-headline-md text-[#3B82F6] font-extrabold tracking-tight"
              linkClassName="mb-space-xs"
            />
            <h1 className="font-headline-sm text-headline-sm text-white font-bold tracking-tight">{title}</h1>
          </div>
          {children}
        </div>
      </div>
    </section>
  );
}
