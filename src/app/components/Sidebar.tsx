import { 
  Home, 
  FolderOpen, 
  LayoutGrid, 
  PieChart, 
  Table2, 
  Sparkles, 
  Database,
  Settings,
  Trash2
} from 'lucide-react';
import { useNavigate } from 'react-router';

interface SidebarProps {
  activeItem: string;
}

const mainNavItems = [
  { icon: Home, label: 'Home', path: '/' },
  { icon: FolderOpen, label: 'Explorer', path: '#' },
  { icon: LayoutGrid, label: 'Dashboards', path: '#' },
  { icon: PieChart, label: 'Reports', path: '#' },
  { icon: Table2, label: 'Data', path: '#' },
  { icon: Sparkles, label: 'Ask Zia', path: '#' },
  { icon: Database, label: 'Data Sources', path: '#' },
  { icon: Settings, label: 'Settings', path: '/workspace-settings' },
  { icon: Trash2, label: 'Trash', path: '#' },
];

export function Sidebar({ activeItem }: SidebarProps) {
  const navigate = useNavigate();

  const handleNavigation = (path: string) => {
    if (path !== '#') {
      navigate(path);
    }
  };

  return (
    <div className="w-16 bg-neutral-900 text-white flex flex-col">
      {/* Top Section */}
      <div className="flex-1 flex flex-col items-center py-4 space-y-1">
        {mainNavItems.map((item, index) => {
          const Icon = item.icon;
          const isActive = item.label === activeItem;
          
          return (
            <button
              key={item.label}
              onClick={() => handleNavigation(item.path)}
              className={`w-full h-12 flex flex-col items-center justify-center text-xs hover:bg-neutral-800 transition-colors relative ${
                isActive ? 'bg-blue-600 hover:bg-blue-700' : ''
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="mt-1 text-center">{item.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}