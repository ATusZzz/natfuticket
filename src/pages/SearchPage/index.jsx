import { useEffect, useLayoutEffect, useState } from 'react';
import Button from '../../components/common/Button.jsx';
import Icon from '../../components/common/Icon.jsx';
import Header from '../../components/layout/Header.jsx';
import Footer from '../../components/layout/Footer.jsx';
import PageShell from '../../components/layout/PageShell.jsx';
import useEventResults from '../../hooks/useEventResults.js';
import ResultsToolbar from './ResultsToolbar.jsx';
import EventItemCard from '../../components/common/EventItemCard.jsx';
import metadata from './metadata.json';
import css from '../../styles/generated/tim_kiem_su_kien.css?inline';

export default function SearchPage() {
  const {
    filters,
    total,
    events,
    hasMore,
    loading,
    error,
    provinces,
    provinceError,
    retryProvinces,
    updateFilters,
    clearFilters,
    loadMore,
    retrySearch,
  } = useEventResults();
  const [query, setQuery] = useState(filters.q);

  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    setQuery(filters.q);
  }, [filters.q]);

  function submitSearch(event) {
    event.preventDefault();
    updateFilters({ q: query.trim() });
  }

  return (
    <PageShell metadata={metadata} css={css}>
      <Header variant="tim_kiem_su_kien" />

      <main className="min-h-screen w-full bg-[#F6F4EF] pt-[72px]">
        {/* ── Hero tìm kiếm ─────────────────────────────────────────── */}
        <section
          className="w-full border-b border-[#E2DED5] bg-white py-8 shadow-sm"
          aria-label="Tìm kiếm sự kiện"
        >
          <div className="mx-auto max-w-3xl px-4 lg:px-8">
            <div className="mb-4 text-center">
              <p className="mb-1 text-xs font-bold uppercase tracking-[0.16em] text-[#C94932]">
                NATFU Ticket
              </p>
              <h1 className="text-2xl font-extrabold tracking-tight text-[#20252B] sm:text-3xl">
                Khám phá sự kiện
              </h1>
              <p className="mt-1 text-sm text-[#68727C]">Tìm kiếm theo tên sự kiện, có dấu hoặc không dấu</p>
            </div>

            {/* Search bar lớn */}
            <form
              onSubmit={submitSearch}
              className="flex items-center gap-2 rounded-2xl border border-[#E2DED5] bg-[#F6F4EF] p-2 shadow-[0_4px_18px_rgba(32,37,43,0.07)] transition focus-within:border-[#C94932]/60 focus-within:shadow-[0_4px_24px_rgba(201,73,50,0.15)]"
              role="search"
              aria-label="Tìm sự kiện"
            >
              <Icon
                className="material-symbols-outlined ml-2 shrink-0 text-[22px] text-[#68727C]"
                aria-hidden="true"
              >
                search
              </Icon>
              <input
                id="search-input"
                type="search"
                aria-label="Từ khóa tìm kiếm"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Nhập tên sự kiện..."
                className="min-w-0 flex-1 border-0 bg-transparent text-base text-[#20252B] placeholder:text-[#899199] focus:ring-0"
              />
              {query && (
                <Button
                  type="button"
                  aria-label="Xóa từ khóa"
                  onClick={() => {
                    setQuery('');
                    updateFilters({ q: '' });
                  }}
                  className="rounded-full p-1.5 text-[#68727C] transition hover:bg-[#E2DED5]"
                >
                  <Icon className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    close
                  </Icon>
                </Button>
              )}
              <Button
                type="submit"
                aria-label="Tìm kiếm"
                className="vv-cta-text flex shrink-0 items-center gap-1.5 rounded-xl bg-[#C94932] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#A93624]"
              >
                <Icon className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  search
                </Icon>
                <span className="hidden sm:inline">Tìm kiếm</span>
              </Button>
            </form>
          </div>
        </section>

        {/* ── Nội dung kết quả ──────────────────────────────────────── */}
        <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 lg:px-8 lg:py-10">
          {/* Toolbar: tiêu đề kết quả + bộ lọc */}
          <ResultsToolbar
            filters={filters}
            total={!events.length && (loading || error) ? null : total}
            onChange={updateFilters}
            onClear={clearFilters}
            provinces={provinces}
            provinceError={provinceError}
            retryProvinces={retryProvinces}
          />

          {/* Danh sách sự kiện */}
          <section aria-labelledby="event-results-heading" className="space-y-6">
            {/* Tiêu đề section ẩn cho SR, tiêu đề hiển thị trong Toolbar */}
            <h2 id="event-results-heading" className="sr-only">
              Danh sách sự kiện tìm thấy
            </h2>

            {events.length > 0 ? (
              <>
                <div
                  className="grid grid-cols-1 gap-x-4 gap-y-5 sm:grid-cols-2 lg:grid-cols-4 lg:gap-x-5 lg:gap-y-6"
                  data-testid="event-results-grid"
                >
                  {events.map((event) => (
                    <EventItemCard key={event.id} event={event} data-testid="event-result" />
                  ))}
                </div>

                {/* Nút xem thêm */}
                {hasMore && !error && (
                  <div className="flex justify-center pt-2">
                    <Button
                      type="button"
                      onClick={loadMore}
                      disabled={loading}
                      className="vv-cta-text inline-flex items-center gap-2 rounded-full bg-[#C94932] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#A93624] disabled:opacity-60"
                    >
                      {loading ? 'Đang tải thêm…' : 'Xem thêm sự kiện'}
                      <Icon className="material-symbols-outlined text-[18px]" aria-hidden="true">
                        expand_more
                      </Icon>
                    </Button>
                  </div>
                )}
              </>
            ) : loading ? (
              <p role="status" className="py-12 text-center text-sm text-[#68727C]">
                Đang tải sự kiện…
              </p>
            ) : (
              !error && (
                /* Exception Flow: Không tìm thấy sự kiện */
                <div
                  className="flex flex-col items-center space-y-4 rounded-[24px] border border-[#E2DED5] bg-white px-6 py-20 text-center shadow-sm"
                  role="status"
                  aria-live="polite"
                >
                  <span className="flex h-16 w-16 items-center justify-center rounded-2xl border border-[#E2DED5] bg-[#F6F4EF]">
                    <Icon className="material-symbols-outlined text-[36px] text-[#899199]" aria-hidden="true">
                      search_off
                    </Icon>
                  </span>
                  <div>
                    <h3 className="text-lg font-bold text-[#20252B]">Không tìm thấy sự kiện phù hợp</h3>
                    <p className="mt-1 text-sm text-[#68727C]">
                      Thử từ khóa khác hoặc thay đổi bộ lọc để khám phá thêm sự kiện.
                    </p>
                  </div>
                  <Button
                    type="button"
                    onClick={clearFilters}
                    className="vv-cta-text inline-flex items-center gap-2 rounded-full bg-[#C94932] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#A93624]"
                  >
                    <Icon className="material-symbols-outlined text-[16px]" aria-hidden="true">
                      filter_alt_off
                    </Icon>
                    Xóa bộ lọc
                  </Button>
                </div>
              )
            )}
            {error && (
              <div className="space-y-3 rounded-2xl border border-[#E2DED5] bg-white p-6 text-center">
                <p role="alert" className="text-sm text-[#A93624]">
                  {error}
                </p>
                <Button
                  type="button"
                  onClick={retrySearch}
                  className="vv-cta-text rounded-full bg-[#C94932] px-4 py-2 text-sm font-semibold text-white hover:bg-[#A93624]"
                >
                  Thử lại
                </Button>
              </div>
            )}
          </section>
        </div>
      </main>

      <Footer variant="trang_chu" />
    </PageShell>
  );
}
