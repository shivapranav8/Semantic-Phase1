import { HelpCircle, Plus, Search, MoreVertical } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { CreateSemanticLayerModal } from './CreateSemanticLayerModal';
import { useSemanticLayer, SemanticLayer } from '../context/SemanticLayerContext';

export function SemanticLayerContent() {
  const navigate = useNavigate();
  const { semanticLayers, addSemanticLayer, updateSemanticLayer } = useSemanticLayer();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [editingLayer, setEditingLayer] = useState<SemanticLayer | null>(null);

  useEffect(() => {
    if (!openMenuId) return;
    const handler = (e: MouseEvent) => {
      if (!(e.target as Element).closest('[data-menu-container]')) {
        setOpenMenuId(null);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [openMenuId]);

  const handleCreateLayer = (layer: {
    name: string;
    description: string;
    dataSources: string[];
    columns: Record<string, Record<string, string[]>>;
    semanticTags?: string[];
  }) => {
    addSemanticLayer(layer);
  };

  const handleUpdateLayer = (layer: {
    name: string;
    description: string;
    dataSources: string[];
    columns: Record<string, Record<string, string[]>>;
    semanticTags?: string[];
  }) => {
    if (editingLayer) {
      updateSemanticLayer(editingLayer.id, layer);
    }
    setEditingLayer(null);
  };

  const handleEditInfo = (e: React.MouseEvent, layer: SemanticLayer) => {
    e.stopPropagation();
    setEditingLayer(layer);
    setOpenMenuId(null);
    setIsModalOpen(true);
  };

  const calculateCompletion = (layer: { 
    name: string; 
    description: string; 
    dataSources: string[]; 
    columns: Record<string, Record<string, string[]>> 
  }) => {
    let filledFields = 0;
    let totalFields = 4;

    // Check name (always filled if created)
    if (layer.name) filledFields++;

    // Check description
    if (layer.description && layer.description.trim() !== '') filledFields++;

    // Check data sources
    if (layer.dataSources && layer.dataSources.length > 0) filledFields++;

    // Check if columns are selected
    const hasColumns = Object.keys(layer.columns).some(sourceId => 
      Object.keys(layer.columns[sourceId]).some(tableName => 
        layer.columns[sourceId][tableName].length > 0
      )
    );
    if (hasColumns) filledFields++;

    return Math.round((filledFields / totalFields) * 100);
  };

  const handleLayerClick = (layerId: string) => {
    navigate(`/semantic-layer/${layerId}`);
  };

  return (
    <div className="flex-1 bg-white overflow-y-auto">
      <div className="p-6">
        {/* Header */}
        <div className="flex items-start justify-between mb-6">
          <div>
            <h2 className="text-xl font-medium text-neutral-900">Semantic View</h2>
            <p className="text-sm text-neutral-600 mt-1">
              Define business logic and metrics that can be reused across reports and dashboards.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button className="text-neutral-400 hover:text-neutral-600">
              <HelpCircle className="w-5 h-5" />
            </button>
            <button 
              onClick={() => setIsModalOpen(true)}
              className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition-colors text-sm font-medium flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              Create Semantic View
            </button>
          </div>
        </div>

        {/* Search Bar */}
        <div className="mb-6">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-neutral-400" />
            <input
              type="text"
              placeholder="Search semantic views..."
              className="w-full pl-10 pr-4 py-2 border border-neutral-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
            />
          </div>
        </div>

        {/* Semantic Layer List */}
        <div className="border border-neutral-300 rounded-lg">
          {/* Header */}
          <div className="bg-neutral-100 border-b border-neutral-300 px-6 py-3 flex items-center rounded-t-lg">
            <div className="flex items-center gap-8 flex-1">
              <span className="text-sm font-medium text-neutral-700 w-64">Name</span>
              <span className="text-sm font-medium text-neutral-700 flex-1">Description</span>
              <span className="text-sm font-medium text-neutral-700 w-40">Completion</span>
            </div>
            <span className="text-sm font-medium text-neutral-700 w-24 text-right">Actions</span>
          </div>

          {/* Semantic Layer Rows */}
          {semanticLayers.map((layer, index) => {
            const completionPercentage = calculateCompletion(layer);
            
            return (
              <div 
                key={layer.id}
                className={`bg-white px-6 py-4 hover:bg-neutral-50 transition-colors ${
                  index < semanticLayers.length - 1 ? 'border-b border-neutral-200' : 'rounded-b-lg'
                }`}
                onClick={() => handleLayerClick(layer.id)}
              >
                <div className="flex items-center">
                  <div className="flex items-center gap-8 flex-1">
                    <div className="w-64">
                      <span className="text-sm font-medium text-neutral-900">{layer.name}</span>
                      <div className="flex items-center gap-2 mt-1">
                        {layer.isActive && (
                          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800">
                            Active
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex-1">
                      <span className="text-sm text-neutral-600">
                        {layer.description}
                      </span>
                    </div>
                    <div className="w-40">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-2 bg-neutral-200 rounded-full overflow-hidden">
                          <div 
                            className={`h-full transition-all ${
                              completionPercentage === 100 
                                ? 'bg-green-500' 
                                : completionPercentage >= 50 
                                ? 'bg-blue-500' 
                                : 'bg-yellow-500'
                            }`}
                            style={{ width: `${completionPercentage}%` }}
                          />
                        </div>
                        <span className="text-xs font-medium text-neutral-700 w-10 text-right">
                          {completionPercentage}%
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="w-24 flex items-center justify-end gap-2">
                    <button
                      className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                      onClick={(e) => { e.stopPropagation(); handleLayerClick(layer.id); }}
                    >
                      Edit
                    </button>
                    <div className="relative" data-menu-container>
                      <button
                        className="text-neutral-400 hover:text-neutral-600"
                        onClick={(e) => { e.stopPropagation(); setOpenMenuId(openMenuId === layer.id ? null : layer.id); }}
                      >
                        <MoreVertical className="w-4 h-4" />
                      </button>
                      {openMenuId === layer.id && (
                        <div className="absolute right-0 top-full mt-1 w-36 bg-white border border-neutral-200 rounded shadow-lg z-20 py-1">
                          <button
                            type="button"
                            onClick={(e) => handleEditInfo(e, layer)}
                            className="w-full text-left px-4 py-2 text-sm text-neutral-700 hover:bg-neutral-50"
                          >
                            Edit Info
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Modal */}
      <CreateSemanticLayerModal
        isOpen={isModalOpen}
        onClose={() => { setIsModalOpen(false); setEditingLayer(null); }}
        onSubmit={editingLayer ? handleUpdateLayer : handleCreateLayer}
        editMode={!!editingLayer}
        initialValues={editingLayer ? {
          name: editingLayer.name,
          description: editingLayer.description,
          dataSources: editingLayer.dataSources,
          columns: editingLayer.columns,
          semanticTags: editingLayer.semanticTags,
        } : undefined}
      />
    </div>
  );
}