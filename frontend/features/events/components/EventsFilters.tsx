import {
  CATEGORY_META,
} from "../utils/events.utils";

import type {
  CategoryFilter,
  FormatFilter,
  PriceFilter,
  SortOption,
} from "../types/events.types";

interface FilterOption<T> {
  value: T;
  label: string;
}

interface EventsFiltersProps {
  category: CategoryFilter;
  setCategory: (value: CategoryFilter) => void;

  format: FormatFilter;
  setFormat: (value: FormatFilter) => void;

  price: PriceFilter;
  setPrice: (value: PriceFilter) => void;

  sort: SortOption;
  setSort: (value: SortOption) => void;

  labels: {
    categories: FilterOption<CategoryFilter>[];
    formats: FilterOption<FormatFilter>[];
    prices: FilterOption<PriceFilter>[];

    sort: {
      earliest: string;
      latest: string;
      priceAsc: string;
      priceDesc: string;
      titleAsc: string;
    };
  };
}

export function EventsFilters({
  category,
  setCategory,
  format,
  setFormat,
  price,
  setPrice,
  sort,
  setSort,
  labels,
}: EventsFiltersProps) {
  return (
    <div className="sticky top-0 z-10 border-b border-zinc-200 bg-white/95 px-4 py-4 backdrop-blur sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-2">
        {/* Categories */}
        {labels.categories.map((filter) => (
          <button
            key={filter.value}
            type="button"
            onClick={() =>
              setCategory(filter.value)
            }
            className={`flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm font-medium transition ${
              category === filter.value
                ? "border-indigo-600 bg-indigo-600 text-white"
                : "border-zinc-200 text-zinc-600 hover:border-zinc-300 hover:bg-zinc-50"
            }`}
          >
            {filter.value !== "all" &&
              CATEGORY_META[filter.value].icon}

            {filter.label}
          </button>
        ))}

        <div className="mx-1 h-6 w-px bg-zinc-200" />

        {/* Formats */}
        {labels.formats.map((filter) => (
          <button
            key={filter.value}
            type="button"
            onClick={() =>
              setFormat(filter.value)
            }
            className={`rounded-full border px-3.5 py-1.5 text-sm font-medium transition ${
              format === filter.value
                ? "border-emerald-600 bg-emerald-50 text-emerald-700"
                : "border-zinc-200 text-zinc-600 hover:border-zinc-300 hover:bg-zinc-50"
            }`}
          >
            {filter.label}
          </button>
        ))}

        <div className="mx-1 h-6 w-px bg-zinc-200" />

        {/* Price */}
        {labels.prices.map((filter) => (
          <button
            key={filter.value}
            type="button"
            onClick={() =>
              setPrice(filter.value)
            }
            className={`rounded-full border px-3.5 py-1.5 text-sm font-medium transition ${
              price === filter.value
                ? "border-orange-500 bg-orange-50 text-orange-700"
                : "border-zinc-200 text-zinc-600 hover:border-zinc-300 hover:bg-zinc-50"
            }`}
          >
            {filter.label}
          </button>
        ))}

        {/* Sort */}
        <div className="ml-auto">
          <select
            value={sort}
            onChange={(event) =>
              setSort(
                event.target.value as SortOption,
              )
            }
            className="rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-sm font-medium text-zinc-700 focus:outline-none focus:ring-2 focus:ring-indigo-400"
          >
            <option value="earliest">
              {labels.sort.earliest}
            </option>

            <option value="latest">
              {labels.sort.latest}
            </option>

            <option value="price-asc">
              {labels.sort.priceAsc}
            </option>

            <option value="price-desc">
              {labels.sort.priceDesc}
            </option>

            <option value="title-asc">
              {labels.sort.titleAsc}
            </option>
          </select>
        </div>
      </div>
    </div>
  );
}