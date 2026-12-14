import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import AppLink from '../common/AppLink.jsx';
import Button from '../common/Button.jsx';
import Icon from '../common/Icon.jsx';
import { eventSearchUrl } from '../../utils/eventSearch.js';

export default function HeaderSearch({ discoveryActive, formClassName = '' }) {
  const [params] = useSearchParams();
  const q = params.get('q') || '';
  const [keyword, setKeyword] = useState(q);
  const navigate = useNavigate();
  useEffect(() => setKeyword(q), [q]);

  function submit(event) {
    event.preventDefault();
    navigate(eventSearchUrl({ q: keyword.trim() }));
  }
  return (
    <>
      <form
        className={`hidden h-11 max-w-xl flex-1 items-center rounded-full border border-[#E2DED5] bg-[#F6F4EF] px-4 transition-shadow focus-within:border-[#C94932]/40 focus-within:ring-2 focus-within:ring-[#C94932]/15 md:flex ${formClassName}`}
        onSubmit={submit}
        aria-label="Tìm kiếm trên Header"
      >
        <div className="relative flex items-center flex-1 min-w-0">
          <Button
            type="submit"
            aria-label="Tìm kiếm"
            className="mr-2 flex shrink-0 items-center justify-center rounded-full p-1 text-[#7A838B] hover:text-[#C94932] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C94932]"
          >
            <Icon className="material-symbols-outlined text-[20px]" aria-hidden="true">
              search
            </Icon>
          </Button>
          <input
            value={keyword}
            onChange={(event) => setKeyword(event.target.value)}
            className="w-full min-w-0 border-0 bg-transparent p-0 font-sans text-[14px] leading-[20px] text-[#20252B] placeholder:text-[#899199] focus:outline-none focus:ring-0"
            aria-label="Tìm kiếm sự kiện"
            placeholder="Bạn tìm gì hôm nay?"
            type="search"
          />
        </div>
      </form>
      <AppLink
        to={eventSearchUrl()}
        aria-label="Khám phá"
        aria-current={discoveryActive ? 'page' : undefined}
        className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#E2DED5] lg:hidden ${discoveryActive ? 'bg-[#FAE8E1] text-[#A93624]' : 'text-[#68727C] hover:bg-[#F0EEE8] hover:text-[#20252B]'}`}
      >
        <Icon className="material-symbols-outlined text-[20px]" aria-hidden="true">
          search
        </Icon>
      </AppLink>
    </>
  );
}
