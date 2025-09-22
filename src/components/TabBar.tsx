import '../styles/tabBar.css';

type TabBarProps = {
  tabs: Array<{
    label: string;
    icon?: React.ReactNode;
    onClick: () => void;
    active?: boolean;
  }>;
};

export default function TabBar({ tabs }: TabBarProps) {
  return (
    <nav className="tabBar">
      {tabs.map((tab) => (
        <button
          key={tab.label}
          className={`tabBarItem${tab.active ? ' active' : ''}`}
          onClick={tab.onClick}
        >
          {tab.icon && <span className="tabBarIcon">{tab.icon}</span>}
          <span className="tabBarLabel">{tab.label}</span>
        </button>
      ))}
    </nav>
  );
}