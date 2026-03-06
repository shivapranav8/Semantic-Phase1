import { 
  Home, 
  FolderOpen, 
  LayoutGrid, 
  PieChart, 
  Table2, 
  Sparkles, 
  Database,
  Settings,
  Trash2,
  Eye,
  LayoutList,
  MessageSquare,
  Hash,
  Mail,
  Users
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

const bottomNavItems = [
  { icon: Eye, label: 'Viewer' },
  { icon: LayoutList, label: 'My Tors', badge: 1 },
  { icon: MessageSquare, label: 'Chats' },
  { icon: Hash, label: 'Channels' },
  { icon: Mail, label: 'Threads' },
  { icon: Users, label: 'People' },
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
              <span className="mt-1">{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* Bottom Section */}
      <div className="flex flex-col items-center pb-4 space-y-1 border-t border-neutral-800 pt-4">
        {bottomNavItems.map((item) => {
          const Icon = item.icon;
          
          return (
            <button
              key={item.label}
              className="w-full h-12 flex flex-col items-center justify-center text-xs hover:bg-neutral-800 transition-colors relative"
            >
              <Icon className="w-5 h-5" />
              <span className="mt-1">{item.label}</span>
              {item.badge && (
                <span className="absolute top-1 right-2 bg-red-500 text-white text-[10px] rounded-full w-4 h-4 flex items-center justify-center">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}