import type { FilterState, StatusCount } from '../data/types';
import { hasActiveFilters } from '../data/catalog';
import { SearchIcon } from './Icons';

interface FilterBarProps {
  filters: FilterState;
  totalProjects: number;
  statusCounts: StatusCount[];
  categories: string[];
  tags: string[];
  onChange: (next: FilterState) => void;
  onReset: () => void;
}

export function FilterBar({
  filters,
  totalProjects,
  statusCounts,
  categories,
  tags,
  onChange,
  onReset,
}: FilterBarProps) {
  const active = hasActiveFilters(filters);

  return (
    <div class="filter-bar" role="search" aria-label="Filter projects">
      {statusCounts.length > 1 && (
        <ul
          role="list"
          class="filter-pills"
          aria-label="Filter by availability"
        >
          <li>
            <button
              type="button"
              class="filter-pill"
              aria-pressed={filters.status === ''}
              onClick={() => onChange({ ...filters, status: '' })}
            >
              <span>All</span>
              <span class="filter-pill__count">{totalProjects}</span>
            </button>
          </li>
          {statusCounts.map((item) => (
            <li key={item.raw}>
              <button
                type="button"
                class="filter-pill"
                aria-pressed={filters.status === item.raw}
                onClick={() =>
                  onChange({
                    ...filters,
                    status: filters.status === item.raw ? '' : item.raw,
                  })
                }
                dir="auto"
              >
                <span
                  class={`status-dot status-dot--${item.tone}`}
                  aria-hidden="true"
                />
                <span class="wrap-text">{item.label}</span>
                <span class="filter-pill__count">{item.count}</span>
              </button>
            </li>
          ))}
        </ul>
      )}

      <div class="filter-bar__controls">
        <div class="filter-search-wrap">
          <label class="visually-hidden" htmlFor="project-search">
            Search projects
          </label>
          <SearchIcon size={15} className="filter-search-wrap__icon" />
          <input
            id="project-search"
            type="search"
            class="filter-input filter-input--with-icon"
            placeholder="Search by name, what it does, or who it is for..."
            value={filters.query}
            onInput={(event) =>
              onChange({
                ...filters,
                query: (event.currentTarget as HTMLInputElement).value,
              })
            }
          />
        </div>

        {categories.length > 0 && (
          <div class="filter-select-wrap">
            <label class="visually-hidden" htmlFor="category-filter">
              Filter by type
            </label>
            <select
              id="category-filter"
              class="filter-select"
              value={filters.category}
              onChange={(event) =>
                onChange({
                  ...filters,
                  category: (event.currentTarget as HTMLSelectElement).value,
                })
              }
            >
              <option value="">All types</option>
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>
        )}

        {tags.length > 0 && (
          <div class="filter-select-wrap">
            <label class="visually-hidden" htmlFor="tag-filter">
              Filter by topic
            </label>
            <select
              id="tag-filter"
              class="filter-select"
              value={filters.tag}
              onChange={(event) =>
                onChange({
                  ...filters,
                  tag: (event.currentTarget as HTMLSelectElement).value,
                })
              }
            >
              <option value="">All topics</option>
              {tags.map((tag) => (
                <option key={tag} value={tag}>
                  {tag}
                </option>
              ))}
            </select>
          </div>
        )}

        {active && (
          <button type="button" class="filter-reset-btn" onClick={onReset}>
            Clear filters
          </button>
        )}
      </div>
    </div>
  );
}
