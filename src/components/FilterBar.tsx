import type { FilterState, StatusCount } from '../data/types';
import { hasActiveFilters } from '../data/catalog';

interface FilterBarProps {
  filters: FilterState;
  statusCounts: StatusCount[];
  categories: string[];
  tags: string[];
  onChange: (next: FilterState) => void;
  onReset: () => void;
}

export function FilterBar({
  filters,
  statusCounts,
  categories,
  tags,
  onChange,
  onReset,
}: FilterBarProps) {
  const active = hasActiveFilters(filters);

  return (
    <div class="filter-bar" role="search" aria-label="Filter projects">
      <div class="filter-field filter-field--search">
        <label class="filter-field__label" htmlFor="project-search">
          Search
        </label>
        <input
          id="project-search"
          type="search"
          class="filter-input"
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

      {statusCounts.length > 1 && (
        <div class="filter-field">
          <label class="filter-field__label" htmlFor="status-filter">
            Availability
          </label>
          <select
            id="status-filter"
            class="filter-select"
            value={filters.status}
            onChange={(event) =>
              onChange({
                ...filters,
                status: (event.currentTarget as HTMLSelectElement).value,
              })
            }
          >
            <option value="">Any availability</option>
            {statusCounts.map((item) => (
              <option key={item.raw} value={item.raw}>
                {item.label} ({item.count})
              </option>
            ))}
          </select>
        </div>
      )}

      {categories.length > 0 && (
        <div class="filter-field">
          <label class="filter-field__label" htmlFor="category-filter">
            Type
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
        <div class="filter-field">
          <label class="filter-field__label" htmlFor="tag-filter">
            Topic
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
  );
}
