import { useState } from 'react';
import { Sidebar } from '../components/Sidebar';
import { TopBar } from '../components/TopBar';
import { SettingsSidebar } from '../components/SettingsSidebar';
import { VariablesContent } from '../components/VariablesContent';
import { SemanticLayerContent } from '../components/SemanticLayerContent';
import { PRDAgentContent } from '../components/PRDAgentContent';

export default function WorkspaceSettings() {
  const [isSettingsOpen, setIsSettingsOpen] = useState(true);
  const [activeSettingsTab, setActiveSettingsTab] = useState('Semantic View');

  return (
    <div className="h-screen flex flex-col bg-white">
      <TopBar />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar activeItem="Settings" />
        {isSettingsOpen && (
          <div className="flex flex-1">
            <SettingsSidebar 
              activeItem={activeSettingsTab} 
              onItemClick={setActiveSettingsTab}
            />
            <div className="flex-1 flex flex-col">
              <div className="bg-neutral-200 border-b border-neutral-300 px-6 py-4 flex items-center justify-between">
                <div>
                  <h1 className="text-xl font-medium text-neutral-900">Workspace - 1</h1>
                  <p className="text-sm text-neutral-600 mt-0.5">Manage the settings of this workspace</p>
                </div>
                <button 
                  onClick={() => setIsSettingsOpen(false)}
                  className="text-neutral-600 hover:text-neutral-900"
                >
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M15 5L5 15M5 5L15 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </button>
              </div>
              {activeSettingsTab === 'Variables' && <VariablesContent />}
              {activeSettingsTab === 'Semantic View' && <SemanticLayerContent />}
              {activeSettingsTab === 'PRD Agent' && <PRDAgentContent />}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}