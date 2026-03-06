interface SettingsSidebarProps {
  activeItem: string;
  onItemClick: (item: string) => void;
}

const settingItems = [
  'General',
  'Workspaces',
  'Users',
  'Team',
  'SSO',
  'Authentication Policy',
  'Email Schedules',
  'Variables',
  'Semantic View',
  'PRD Agent',
  'Slideshows',
  'Alerts',
];

export function SettingsSidebar({ activeItem, onItemClick }: SettingsSidebarProps) {
  return (
    <div className="w-64 bg-neutral-100 border-r border-neutral-300 overflow-y-auto">
      <div className="py-2">
        {settingItems.map((item) => {
          const isActive = item === activeItem;
          
          return (
            <button
              key={item}
              onClick={() => onItemClick(item)}
              className={`w-full px-6 py-3 text-left text-sm hover:bg-neutral-200 transition-colors ${
                isActive ? 'bg-white border-r-2 border-blue-600 text-neutral-900 font-medium' : 'text-neutral-700'
              }`}
            >
              {item}
            </button>
          );
        })}
      </div>
    </div>
  );
}