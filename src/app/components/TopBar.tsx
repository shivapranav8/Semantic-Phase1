import { ChevronDown, Clock, X, Search, MessageSquare, Bell, Settings, HelpCircle } from 'lucide-react';

export function TopBar() {
  return (
    <div className="h-12 bg-neutral-900 text-white flex items-center justify-between px-4">
      {/* Left Section */}
      <div className="flex items-center space-x-4">
        {/* Logo */}
        <div className="flex items-center">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M4 4L12 8L20 4L12 0L4 4Z" fill="white"/>
            <path d="M4 8L12 12L20 8" stroke="white" strokeWidth="1.5"/>
            <path d="M4 12L12 16L20 12" stroke="white" strokeWidth="1.5"/>
          </svg>
        </div>

        {/* Navigation */}
        <button className="text-sm hover:text-neutral-300">Home</button>
        
        <button className="flex items-center space-x-1 text-sm hover:text-neutral-300">
          <span>Workspace - 1</span>
          <ChevronDown className="w-4 h-4" />
        </button>

        {/* Tab */}
        <div className="flex items-center bg-neutral-800 rounded px-3 py-1 space-x-2">
          <Clock className="w-4 h-4" />
          <span className="text-sm">Untitled-2</span>
          <button className="hover:text-neutral-400">
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Right Section */}
      <div className="flex items-center space-x-4">
        <div className="flex items-center space-x-2 text-xs">
          <span>Free Edition</span>
          <button className="bg-white text-neutral-900 px-2 py-1 rounded text-xs font-medium hover:bg-neutral-200">
            UPGRADE
          </button>
        </div>

        <button className="hover:text-neutral-300">
          <Search className="w-5 h-5" />
        </button>

        <button className="hover:text-neutral-300">
          <MessageSquare className="w-5 h-5" />
        </button>

        <button className="relative hover:text-neutral-300">
          <Bell className="w-5 h-5" />
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] rounded-full w-4 h-4 flex items-center justify-center">
            1
          </span>
        </button>

        <button className="hover:text-neutral-300">
          <Settings className="w-5 h-5" />
        </button>

        <button className="hover:text-neutral-300">
          <HelpCircle className="w-5 h-5" />
        </button>

        {/* Avatar */}
        <button className="w-8 h-8 rounded-full bg-neutral-700 border border-neutral-600 hover:border-neutral-500" />
      </div>
    </div>
  );
}
