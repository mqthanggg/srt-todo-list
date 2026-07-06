
interface NavItem {
  id: 'dashboard' | 'calendar' | 'todos';
  label: string;
  icon: string;
}

type NavTab = 'dashboard' | 'calendar' | 'todos' | 'quick-create';

const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: '◈' },
  { id: 'calendar', label: 'Calendar', icon: '⊞' },
  { id: 'todos', label: 'All Tasks', icon: '≡' },
];

const LEFT_NAV_ITEMS = NAV_ITEMS.slice(0, 2);
const RIGHT_NAV_ITEMS = NAV_ITEMS.slice(2);

interface SidebarProps {
  activeTab: NavTab;
  onTabChange: (tab: NavTab) => void;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
}

export function Sidebar({ activeTab, onTabChange, theme, onToggleTheme }: SidebarProps) {
  return (
    <nav className="top-nav" aria-label="Main navigation">
      <div className="top-nav-brand">
        <span className="top-nav-brand-icon">✦</span>
        <span className="top-nav-brand-text">SRT Tasks</span>
      </div>

      <div className="top-nav-center">
        <ul className="top-nav-list" role="list">
          {LEFT_NAV_ITEMS.map((item) => (
            <li key={item.id}>
              <button
                id={`nav-${item.id}`}
                className={`top-nav-item ${activeTab === item.id ? 'active' : ''}`}
                onClick={() => onTabChange(item.id)}
                aria-current={activeTab === item.id ? 'page' : undefined}
              >
                <span className="top-nav-icon" aria-hidden="true">{item.icon}</span>
                <span className="top-nav-label">{item.label}</span>
              </button>
            </li>
          ))}
          <li className="top-nav-plus-slot">
            <button
              id="nav-quick-create"
              className={`top-nav-plus-btn ${activeTab === 'quick-create' ? 'active' : ''}`}
              onClick={() => onTabChange('quick-create')}
              aria-label="Quick create"
              title="Quick Create"
              aria-current={activeTab === 'quick-create' ? 'page' : undefined}
            >
              +
            </button>
          </li>
          {RIGHT_NAV_ITEMS.map((item) => (
            <li key={item.id}>
              <button
                id={`nav-${item.id}`}
                className={`top-nav-item ${activeTab === item.id ? 'active' : ''}`}
                onClick={() => onTabChange(item.id)}
                aria-current={activeTab === item.id ? 'page' : undefined}
              >
                <span className="top-nav-icon" aria-hidden="true">{item.icon}</span>
                <span className="top-nav-label">{item.label}</span>
              </button>
            </li>
          ))}
          <li>
            <button
              id="nav-coming-soon"
              className="top-nav-item top-nav-ghost-btn"
              type="button"
              aria-disabled="true"
              title="Coming soon"
            >
              <span className="top-nav-icon" aria-hidden="true">⋯</span>
              <span className="top-nav-label">Soon</span>
            </button>
          </li>
        </ul>
      </div>

      <div className="top-nav-status">
        <button
          id="toggle-theme-btn"
          className="top-nav-theme-btn"
          onClick={onToggleTheme}
          title="Toggle theme"
          aria-label="Toggle theme"
        >
          {theme === 'dark' ? 'Light' : 'Dark'}
        </button>
        <div className="top-nav-status-dot" aria-label="Connected" />
        <span className="top-nav-status-text">Connected</span>
      </div>
    </nav>
  );
}
