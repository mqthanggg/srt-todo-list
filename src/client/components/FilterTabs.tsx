interface FilterTabsProps {
  filter: 'all' | 'completed' | 'incomplete';
  onFilterChange: (filter: 'all' | 'completed' | 'incomplete') => void;
}

export function FilterTabs({ filter, onFilterChange }: FilterTabsProps) {
  return (
    <div className="filter-tabs">
      <button
        onClick={() => onFilterChange('all')}
        className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
      >
        All
      </button>
      <button
        onClick={() => onFilterChange('incomplete')}
        className={`filter-btn ${filter === 'incomplete' ? 'active' : ''}`}
      >
        Active
      </button>
      <button
        onClick={() => onFilterChange('completed')}
        className={`filter-btn ${filter === 'completed' ? 'active' : ''}`}
      >
        Completed
      </button>
    </div>
  );
}
