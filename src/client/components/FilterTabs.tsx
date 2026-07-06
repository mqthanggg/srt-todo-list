interface FilterTabsProps {
  filter: 'all' | 'completed' | 'incomplete';
  onFilterChange: (filter: 'all' | 'completed' | 'incomplete') => void;
  searchQuery: string;
  onSearchChange: (value: string) => void;
}

export function FilterTabs({ filter, onFilterChange, searchQuery, onSearchChange }: FilterTabsProps) {
  return (
    <section className="task-filter-panel" aria-label="Find and filter tasks">
      <input
        id="todo-search-input"
        className="todo-search-input"
        type="search"
        placeholder="Search tasks by name"
        value={searchQuery}
        onChange={(event) => onSearchChange(event.target.value)}
        aria-label="Search tasks by name"
      />

      <div className="filter-tabs" role="group" aria-label="Filter tasks">
        <button
          id="filter-all-btn"
          onClick={() => onFilterChange('all')}
          className={`filter-tab ${filter === 'all' ? 'active' : ''}`}
          aria-pressed={filter === 'all'}
        >
          All
        </button>
        <button
          id="filter-incomplete-btn"
          onClick={() => onFilterChange('incomplete')}
          className={`filter-tab ${filter === 'incomplete' ? 'active' : ''}`}
          aria-pressed={filter === 'incomplete'}
        >
          Active
        </button>
        <button
          id="filter-completed-btn"
          onClick={() => onFilterChange('completed')}
          className={`filter-tab ${filter === 'completed' ? 'active' : ''}`}
          aria-pressed={filter === 'completed'}
        >
          Completed
        </button>
      </div>
    </section>
  );
}
