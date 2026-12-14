const paths = {
  home: 'M12 3 2 12h3v9h6v-6h2v6h6v-9h3L12 3z',
  receipt_long:
    'M5 2 3 4v18l3-2 3 2 3-2 3 2 3-2 3 2V4l-2-2-2 2-2-2-2 2-2-2-2 2-2-2zm1 5h12v2H6zm0 4h12v2H6zm0 4h8v2H6z',
  account_balance_wallet:
    'M21 7V5a2 2 0 0 0-2-2H5a3 3 0 0 0-3 3v13a2 2 0 0 0 2 2h15a2 2 0 0 0 2-2v-2h1V7h-1zM5 5h14v2H5a1 1 0 0 1 0-2zm14 14H4V9h15v2h-6v6h6zm1-4h-5v-2h5z',
  arrow_back: 'M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z',
  arrow_forward: 'M12 4l-1.41 1.41L16.17 11H4v2h12.17l-5.58 5.59L12 20l8-8z',
  calendar_month: 'M19 4h-1V2h-2v2H8V2H6v2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 16H5V9h14v11zM7 11h4v4H7z',
  check_circle: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm-2 15-5-5 1.41-1.41L10 14.17l7.59-7.58L19 8z',
  check: 'M9 16.17 4.83 12 3.41 13.41 9 19l12-12-1.41-1.41z',
  chevron_right: 'M9.29 6.71 13.17 10.6 9.29 14.5 10.7 15.9 16 10.6l-5.3-5.3z',
  chevron_left: 'M14.71 6.71 10.83 10.6l3.88 3.9-1.41 1.4L8 10.6l5.3-5.3z',
  content_copy: 'M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11z',
  mail: 'M20 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2zm0 4-8 5-8-5V6l8 5 8-5z',
  call: 'M6.62 10.79a15.05 15.05 0 0 0 6.59 6.59l2.2-2.2a1 1 0 0 1 1.01-.24c1.12.37 2.32.57 3.58.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1C10.61 21 3 13.39 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1.02z',
  add_circle: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 18a8 8 0 1 1 0-16 8 8 0 0 1 0 16zm1-9V7h-2v4H7v2h4v4h2v-4h4v-2z',
  close: 'M19 6.41 17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z',
  confirmation_number: 'M22 10V6c0-1.1-.9-2-2-2H4c-1.1 0-2 .9-2 2v4a2 2 0 0 1 0 4v4c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2v-4a2 2 0 0 1 0-4zm-2 7.5c-.8.2-1.5.8-1.5 1.5h-13c0-.7-.6-1.3-1.5-1.5v-2.7a4 4 0 0 0 0-7.6V6h13c0 .7.7 1.3 1.5 1.5z',
  description: 'M14 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V8zm4 18H6V4h7v5h5zM8 13h8v2H8zm0 4h8v2H8z',
  event: 'M19 4h-1V2h-2v2H8V2H6v2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 16H5V9h14v11z',
  info: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm1 15h-2v-6h2zm0-8h-2V7h2z',
  location_on: 'M12 2a7 7 0 0 0-7 7c0 5.25 7 13 7 13s7-7.75 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z',
  pan_tool: 'M21 11.5c0-.83-.67-1.5-1.5-1.5h-.8V6.5a1.5 1.5 0 0 0-3 0V10h-.4V4.5a1.5 1.5 0 0 0-3 0V10h-.4V3.5a1.5 1.5 0 0 0-3 0v9L7.1 10.6a1.6 1.6 0 0 0-2.3 2.2l4.1 6.1A4.8 4.8 0 0 0 13 21h3.5a4.5 4.5 0 0 0 4.5-4.5v-5z',
  mouse_pointer: 'M5 2v17l4.5-4.5 3.1 6.5 2.2-1.1-3-6.4H18L5 2z',
  login: 'M10 17l5-5-5-5v3H3v4h7zm9-14H5c-1.1 0-2 .9-2 2v3h2V5h14v14H5v-3H3v3c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2z',
  logout: 'M10 17l5-5-5-5v3H3v4h7zm9-14H5c-1.1 0-2 .9-2 2v3h2V5h14v14H5v-3H3v3c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2z',
  notifications: 'M12 22a2 2 0 0 0 2-2h-4a2 2 0 0 0 2 2zm6-6V11a6 6 0 0 0-5-5.91V4a1 1 0 0 0-2 0v1.09A6 6 0 0 0 6 11v5l-2 2v1h16v-1z',
  person: 'M12 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10zm0 2c-3.33 0-10 1.67-10 5v3h20v-3c0-3.33-6.67-5-10-5z',
  priority_high: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm1 15h-2v-2h2zm0-4h-2V7h2z',
  pentagon: 'M12 2 2.5 8.9 6.1 20h11.8l3.6-11.1L12 2zm0 2.47 7.15 5.2L16.45 18h-8.9L4.85 9.67 12 4.47z',
  qr_code_2: 'M3 3h8v8H3zm2 2v4h4V5zm8-2h8v8h-8zm2 2v4h4V5zM3 13h8v8H3zm2 2v4h4v-4zm8-2h2v2h-2zm3 0h5v2h-2v2h-2v-2h-1zm-3 4h2v4h-2zm3 1h2v3h-2zm3-1h2v2h-2z',
  rectangle: 'M4 5h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zm0 2v10h16V7H4z',
  save: 'M17 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V7zm-5 16a3 3 0 1 1 0-6 3 3 0 0 1 0 6zm3-11H5V5h10z',
  schedule: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 18a8 8 0 1 1 0-16 8 8 0 0 1 0 16zm1-14h-2v7h7v-2h-5z',
  search: 'M15.5 14h-.79l-.28-.27a6.5 6.5 0 1 0-.71.71l.27.28v.78L20 21.49 21.49 20zm-5 0A4.5 4.5 0 1 1 10.5 5a4.5 4.5 0 0 1 0 9z',
  sell: 'M20.59 13.41 11 3.83A2.8 2.8 0 0 0 9 3H4a1 1 0 0 0-1 1v5c0 .8.32 1.56.88 2.12l9.58 9.59a2 2 0 0 0 2.83 0l4.3-4.3a2 2 0 0 0 0-2.83zM6.5 8A1.5 1.5 0 1 1 6.5 5a1.5 1.5 0 0 1 0 3z',
  undo: 'M12.5 8H7.83l2.59-2.59L9 4 4 9l5 5 1.41-1.41L7.83 10h4.67a4.5 4.5 0 0 1 0 9H7v2h5.5a6.5 6.5 0 0 0 0-13z',
  warning: 'M1 21h22L12 2 1 21zm12-3h-2v-2h2zm0-4h-2v-4h2z',
};

export default function Icon({ children, className = '', ...props }) {
  const classes = new Set(['material-symbols-outlined', ...className.split(/\s+/).filter(Boolean)]);
  const path = typeof children === 'string' ? paths[children.trim()] : undefined;
  return (
    <span {...props} className={[...classes].join(' ')}>
      {path ? (
        <svg aria-hidden="true" className="block h-[1em] w-[1em]" viewBox="0 0 24 24" fill="currentColor">
          <path d={path} />
        </svg>
      ) : (
        children
      )}
    </span>
  );
}
