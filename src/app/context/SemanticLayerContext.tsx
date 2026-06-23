import { createContext, useContext, useState, ReactNode } from 'react';

export interface SemanticLayer {
  id: string;
  name: string;
  description: string;
  dataSources: string[];
  columns: Record<string, Record<string, string[]>>;
  isActive: boolean;
  semanticTags?: string[];
  dimensions?: Array<{ id: string; name: string; type: string; source: string; table: string }>;
  measures?: Array<{ id: string; name: string; aggregation: string; source: string; table: string }>;
  generalInstruction?: string;
  relationships?: Array<{ id: string; from: string; to: string; type: string }>;
  sampleQuestions?: Array<{ id: string; question: string; type: 'query' | 'report'; content: string }>;
}

interface SemanticLayerContextType {
  semanticLayers: SemanticLayer[];
  addSemanticLayer: (layer: Omit<SemanticLayer, 'id' | 'isActive'>) => void;
  updateSemanticLayer: (id: string, updates: Partial<SemanticLayer>) => void;
  getSemanticLayer: (id: string) => SemanticLayer | undefined;
}

const SemanticLayerContext = createContext<SemanticLayerContextType | undefined>(undefined);

export function SemanticLayerProvider({ children }: { children: ReactNode }) {
  const [semanticLayers, setSemanticLayers] = useState<SemanticLayer[]>([
    {
      id: '1',
      name: 'Default Semantic View',
      description: 'Default semantic view for workspace operations and metrics',
      dataSources: [],
      columns: {},
      isActive: true,
      dimensions: [],
      measures: [],
    }
  ]);

  const addSemanticLayer = (layer: Omit<SemanticLayer, 'id' | 'isActive'>) => {
    const newLayer: SemanticLayer = {
      id: Date.now().toString(),
      ...layer,
      isActive: false,
    };

    // Auto-generate dimensions and measures from selected columns
    const dimensions: Array<{ id: string; name: string; type: string; source: string; table: string }> = [];
    const measures: Array<{ id: string; name: string; aggregation: string; source: string; table: string }> = [];

    // Iterate through data sources and their columns
    Object.keys(newLayer.columns).forEach(sourceId => {
      const sourceName = newLayer.dataSources.find(ds => ds === sourceId) || sourceId;
      
      Object.keys(newLayer.columns[sourceId]).forEach(tableName => {
        const columns = newLayer.columns[sourceId][tableName];
        
        columns.forEach(columnName => {
          // Determine if column should be a dimension or measure based on naming patterns
          const isNumeric = columnName.toLowerCase().includes('amount') ||
                          columnName.toLowerCase().includes('count') ||
                          columnName.toLowerCase().includes('total') ||
                          columnName.toLowerCase().includes('price') ||
                          columnName.toLowerCase().includes('revenue') ||
                          columnName.toLowerCase().includes('cost') ||
                          columnName.toLowerCase().includes('quantity') ||
                          columnName.toLowerCase().includes('value');

          if (isNumeric) {
            // Add as measure
            measures.push({
              id: `${sourceId}_${tableName}_${columnName}_${Date.now()}_${Math.random()}`,
              name: columnName,
              aggregation: columnName.toLowerCase().includes('count') ? 'COUNT' : 'SUM',
              source: sourceName,
              table: tableName,
            });
          } else {
            // Add as dimension
            let type = 'String';
            if (columnName.toLowerCase().includes('date') || columnName.toLowerCase().includes('time')) {
              type = 'Date';
            } else if (columnName.toLowerCase().includes('id')) {
              type = 'ID';
            }

            dimensions.push({
              id: `${sourceId}_${tableName}_${columnName}_${Date.now()}_${Math.random()}`,
              name: columnName,
              type: type,
              source: sourceName,
              table: tableName,
            });
          }
        });
      });
    });

    newLayer.dimensions = dimensions;
    newLayer.measures = measures;

    setSemanticLayers(prev => [...prev, newLayer]);
  };

  const updateSemanticLayer = (id: string, updates: Partial<SemanticLayer>) => {
    setSemanticLayers(prev => 
      prev.map(layer => layer.id === id ? { ...layer, ...updates } : layer)
    );
  };

  const getSemanticLayer = (id: string) => {
    return semanticLayers.find(layer => layer.id === id);
  };

  return (
    <SemanticLayerContext.Provider value={{ semanticLayers, addSemanticLayer, updateSemanticLayer, getSemanticLayer }}>
      {children}
    </SemanticLayerContext.Provider>
  );
}

export function useSemanticLayer() {
  const context = useContext(SemanticLayerContext);
  if (context === undefined) {
    throw new Error('useSemanticLayer must be used within a SemanticLayerProvider');
  }
  return context;
}