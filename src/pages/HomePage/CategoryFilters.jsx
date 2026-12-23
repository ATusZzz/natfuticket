import AppLink from '../../components/common/AppLink.jsx';
import useEventCategories from '../../hooks/useEventCategories.js';
import { eventSearchUrl } from '../../utils/eventSearch.js';

export default function CategoryFilters() {
  const { categories, loading, error, retry } = useEventCategories();
  return (
    <section
      className="sticky top-[72px] z-30 w-full border-b border-[#E2DED5] bg-white/95 backdrop-blur-md"
      aria-label="Danh mục sự kiện"
    >
      <div className="max-w-7xl mx-auto px-4 lg:px-8 py-space-sm">
        <nav aria-busy={loading} className="flex items-center gap-2 overflow-x-auto py-1.5 [scrollbar-width:none]">
          {categories.map((category) => (
            <AppLink
              key={category.id}
              to={eventSearchUrl({ category: category.id })}
              data-category={category.id}
              data-visual-tone={category.id === 'all' ? 'dark' : undefined}
              className={
                category.id === 'all'
                  ? 'shrink-0 rounded-full bg-[#20252B] px-4 py-2 font-label-md text-label-md text-white shadow-sm transition-all hover:bg-[#383F45]'
                  : 'shrink-0 rounded-full border border-[#E2DED5] bg-white px-4 py-2 font-label-md text-label-md text-[#68727C] transition-colors hover:border-[#C94932]/40 hover:bg-[#FAE8E1] hover:text-[#A93624]'
              }
            >
              {category.label}
            </AppLink>
          ))}
          {error && (
            <button type="button" className="shrink-0 text-sm text-[#A93624] underline" onClick={retry}>
              Tải lại danh mục
            </button>
          )}
        </nav>
      </div>
    </section>
  );
}
