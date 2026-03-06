import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router';
import { ArrowLeft, Save, Plus, Trash2, Search, Edit2, TrendingUp, TrendingDown, Minus, X } from 'lucide-react';
import { TopBar } from '../components/TopBar';
import { Sidebar } from '../components/Sidebar';
import { useSemanticLayer } from '../context/SemanticLayerContext';

export default function SemanticLayerDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { getSemanticLayer, updateSemanticLayer } = useSemanticLayer();
  const [activeTab, setActiveTab] = useState<'overview' | 'general' | 'attributes' | 'relationships' | 'questions' | 'tables' | 'metrics'>('overview');
  const [activeAttributeTab, setActiveAttributeTab] = useState<'dimensions' | 'measures' | 'filters' | 'time' | 'formulas' | 'aggregate'>('dimensions');
  const [activeMetricsTab, setActiveMetricsTab] = useState<'aggregate' | 'kpis'>('aggregate');

  const layer = getSemanticLayer(id || '');

  const [generalInstruction, setGeneralInstruction] = useState(layer?.generalInstruction || '');
  const [sampleQuestions, setSampleQuestions] = useState(layer?.sampleQuestions || []);
  const [newQuestion, setNewQuestion] = useState('');
  const [questionType, setQuestionType] = useState<'query' | 'report'>('query');
  const [questionContent, setQuestionContent] = useState('');

  const [dimensions, setDimensions] = useState(layer?.dimensions || []);
  const [measures, setMeasures] = useState(layer?.measures || []);

  // Side pane state
  const [sidePaneOpen, setSidePaneOpen] = useState(false);
  const [sidePaneType, setSidePaneType] = useState<'dimension' | 'measure' | 'formula' | 'filter' | 'hierarchy' | 'aggregateFormula' | 'kpi' | null>(null);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [editingIndex, setEditingIndex] = useState<number>(-1);

  // Metrics state
  const [aggregateFormulas, setAggregateFormulas] = useState([
    {
      id: 'avg_order_value',
      name: 'Average Order Value',
      expression: 'SUM(Order Amount) / COUNT(DISTINCT Order ID)',
      description: 'Average value per order',
      format: '$0.00'
    },
    {
      id: 'total_customers',
      name: 'Total Customers',
      expression: 'COUNT(DISTINCT Customer ID)',
      description: 'Total number of unique customers',
      format: '0,0'
    }
  ]);

  const [kpis, setKpis] = useState([
    {
      id: 'revenue_growth',
      name: 'Revenue Growth',
      expression: '(SUM(Orders.Order Amount) - SUM(Orders.Order Amount, previous_period)) / SUM(Orders.Order Amount, previous_period)',
      tables: ['Orders'],
      sentiment: 'positive',
      target: '15%',
      description: 'Year over year revenue growth'
    },
    {
      id: 'customer_retention',
      name: 'Customer Retention Rate',
      expression: 'COUNT(DISTINCT Customers.Customer ID WHERE Orders.Order Date >= DATEADD(month, -12)) / COUNT(DISTINCT Customers.Customer ID)',
      tables: ['Customers', 'Orders'],
      sentiment: 'positive',
      target: '80%',
      description: 'Percentage of customers retained over 12 months'
    }
  ]);

  // Tables and Columns state
  const [selectedTable, setSelectedTable] = useState('Orders');
  const [tableSearchQuery, setTableSearchQuery] = useState('');
  const [tables, setTables] = useState([
    {
      id: 'orders',
      name: 'Orders',
      physicalTable: 'public.tbl_orders_v3',
      grain: 'One row per Order ID',
      description: '',
      dimensions: [
        {
          id: 'order_id',
          columnName: 'Order ID',
          dataType: 'INTEGER',
          synonyms: 'order number, order identifier',
          description: 'Unique identifier for each order'
        },
        {
          id: 'order_date',
          columnName: 'Order Date',
          dataType: 'DATE',
          synonyms: 'purchase date, transaction date',
          description: 'Date when the order was placed'
        },
        {
          id: 'order_status',
          columnName: 'Order Status',
          dataType: 'STRING',
          synonyms: 'status, order state',
          description: 'Current status of the order'
        }
      ],
      measures: [
        {
          id: 'order_amount',
          columnName: 'Order Amount',
          dataType: 'DECIMAL',
          synonyms: 'total, amount, price',
          description: 'Total amount of the order'
        }
      ],
      formulas: [
        {
          id: 'total_revenue',
          name: 'Total Revenue',
          expression: 'SUM(Order Amount)',
          sentiment: 'positive',
          goal: '$1M',
          description: 'Total revenue from all orders'
        },
        {
          id: 'cancellation_rate',
          name: 'Cancellation Rate',
          expression: 'COUNT(CASE WHEN Order Status = \'Cancelled\' THEN 1 END) / COUNT(*)',
          sentiment: 'negative',
          goal: '5%',
          description: 'Percentage of cancelled orders'
        }
      ],
      semanticFilters: [
        {
          id: 'completed_orders',
          name: 'Completed Orders',
          expression: 'Order Status = \'Completed\''
        },
        {
          id: 'high_value_orders',
          name: 'High Value Orders',
          expression: 'Order Amount > 500'
        }
      ],
      hierarchies: [
        {
          id: 'time_hierarchy',
          name: 'Time Hierarchy',
          levels: ['Year', 'Quarter', 'Month', 'Day']
        }
      ]
    },
    {
      id: 'customers',
      name: 'Customers',
      physicalTable: 'public.tbl_customers',
      grain: 'One row per Customer ID',
      description: '',
      dimensions: [],
      measures: [],
      formulas: [],
      semanticFilters: [],
      hierarchies: []
    },
    {
      id: 'products',
      name: 'Products',
      physicalTable: 'public.tbl_products',
      grain: 'One row per Product ID',
      description: '',
      dimensions: [],
      measures: [],
      formulas: [],
      semanticFilters: [],
      hierarchies: []
    },
    {
      id: 'cities',
      name: 'Cities',
      physicalTable: 'public.tbl_cities',
      grain: 'One row per City ID',
      description: '',
      dimensions: [],
      measures: [],
      formulas: [],
      semanticFilters: [],
      hierarchies: [
        {
          id: 'geo_hierarchy',
          name: 'Geographic Hierarchy',
          levels: ['Country', 'State', 'City']
        }
      ]
    }
  ]);

  const currentTable = tables.find(t => t.name === selectedTable);
  const filteredTables = tables.filter(t =>
    t.name.toLowerCase().includes(tableSearchQuery.toLowerCase())
  );

  useEffect(() => {
    if (layer) {
      setGeneralInstruction(layer.generalInstruction || '');
      setSampleQuestions(layer.sampleQuestions || []);
      setDimensions(layer.dimensions || []);
      setMeasures(layer.measures || []);
    }
  }, [layer]);

  if (!layer) {
    return (
      <div className="h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-medium text-neutral-900 mb-2">Semantic View Not Found</h2>
          <button
            onClick={() => navigate('/')}
            className="text-blue-600 hover:text-blue-800 text-sm font-medium"
          >
            Return to Workspace
          </button>
        </div>
      </div>
    );
  }

  const handleAddQuestion = () => {
    if (newQuestion && questionContent) {
      const updatedQuestions = [...sampleQuestions, {
        id: Date.now().toString(),
        question: newQuestion,
        type: questionType,
        content: questionContent
      }];
      setSampleQuestions(updatedQuestions);
      setNewQuestion('');
      setQuestionContent('');
    }
  };

  const handleDeleteQuestion = (questionId: string) => {
    const updatedQuestions = sampleQuestions.filter(q => q.id !== questionId);
    setSampleQuestions(updatedQuestions);
  };

  const handleDeleteDimension = (dimensionId: string) => {
    const updatedDimensions = dimensions.filter(d => d.id !== dimensionId);
    setDimensions(updatedDimensions);
  };

  const handleDeleteMeasure = (measureId: string) => {
    const updatedMeasures = measures.filter(m => m.id !== measureId);
    setMeasures(updatedMeasures);
  };

  const handleSave = () => {
    if (id) {
      updateSemanticLayer(id, {
        generalInstruction,
        sampleQuestions,
        dimensions,
        measures,
      });
      alert('Changes saved successfully!');
    }
  };

  const openSidePane = (type: 'dimension' | 'measure' | 'formula' | 'filter' | 'hierarchy' | 'aggregateFormula' | 'kpi', item: any = null, index: number = -1) => {
    setSidePaneType(type);
    setEditingItem(item || getDefaultItem(type));
    setEditingIndex(index);
    setSidePaneOpen(true);
  };

  const closeSidePane = () => {
    setSidePaneOpen(false);
    setSidePaneType(null);
    setEditingItem(null);
    setEditingIndex(-1);
  };

  const getDefaultItem = (type: string) => {
    switch (type) {
      case 'dimension':
        return { columnName: '', dataType: 'STRING', synonyms: '', description: '' };
      case 'measure':
        return { columnName: '', dataType: 'DECIMAL', synonyms: '', description: '' };
      case 'formula':
        return { name: '', expression: '', sentiment: 'neutral', goal: '', description: '' };
      case 'filter':
        return { name: '', expression: '' };
      case 'hierarchy':
        return { name: '', levels: [''] };
      case 'aggregateFormula':
        return { name: '', expression: '', description: '', format: '' };
      case 'kpi':
        return { name: '', expression: '', tables: [], sentiment: 'neutral', target: '', description: '' };
      default:
        return {};
    }
  };

  const saveSidePaneItem = () => {
    if (!sidePaneType) return;

    // Handle metrics separately (not tied to currentTable)
    if (sidePaneType === 'aggregateFormula') {
      if (editingIndex >= 0) {
        const updated = [...aggregateFormulas];
        updated[editingIndex] = editingItem;
        setAggregateFormulas(updated);
      } else {
        setAggregateFormulas([...aggregateFormulas, { ...editingItem, id: Date.now().toString() }]);
      }
      closeSidePane();
      return;
    }

    if (sidePaneType === 'kpi') {
      if (editingIndex >= 0) {
        const updated = [...kpis];
        updated[editingIndex] = editingItem;
        setKpis(updated);
      } else {
        setKpis([...kpis, { ...editingItem, id: Date.now().toString() }]);
      }
      closeSidePane();
      return;
    }

    // Handle table-specific items
    if (!currentTable) return;

    const updatedTables = tables.map(t => {
      if (t.id === currentTable.id) {
        const updatedTable = { ...t };

        if (sidePaneType === 'dimension') {
          if (editingIndex >= 0) {
            updatedTable.dimensions[editingIndex] = editingItem;
          } else {
            updatedTable.dimensions = [...updatedTable.dimensions, { ...editingItem, id: Date.now().toString() }];
          }
        } else if (sidePaneType === 'measure') {
          if (editingIndex >= 0) {
            updatedTable.measures[editingIndex] = editingItem;
          } else {
            updatedTable.measures = [...updatedTable.measures, { ...editingItem, id: Date.now().toString() }];
          }
        } else if (sidePaneType === 'formula') {
          if (editingIndex >= 0) {
            updatedTable.formulas[editingIndex] = editingItem;
          } else {
            updatedTable.formulas = [...updatedTable.formulas, { ...editingItem, id: Date.now().toString() }];
          }
        } else if (sidePaneType === 'filter') {
          if (editingIndex >= 0) {
            updatedTable.semanticFilters[editingIndex] = editingItem;
          } else {
            updatedTable.semanticFilters = [...updatedTable.semanticFilters, { ...editingItem, id: Date.now().toString() }];
          }
        } else if (sidePaneType === 'hierarchy') {
          if (editingIndex >= 0) {
            updatedTable.hierarchies[editingIndex] = editingItem;
          } else {
            updatedTable.hierarchies = [...updatedTable.hierarchies, { ...editingItem, id: Date.now().toString() }];
          }
        }

        return updatedTable;
      }
      return t;
    });

    setTables(updatedTables);
    closeSidePane();
  };

  const deleteItem = (type: string, index: number) => {
    // Handle metrics separately
    if (type === 'aggregateFormula') {
      setAggregateFormulas(aggregateFormulas.filter((_, i) => i !== index));
      return;
    }

    if (type === 'kpi') {
      setKpis(kpis.filter((_, i) => i !== index));
      return;
    }

    // Handle table-specific items
    if (!currentTable) return;

    const updatedTables = tables.map(t => {
      if (t.id === currentTable.id) {
        const updatedTable = { ...t };

        if (type === 'dimension') {
          updatedTable.dimensions = updatedTable.dimensions.filter((_, i) => i !== index);
        } else if (type === 'measure') {
          updatedTable.measures = updatedTable.measures.filter((_, i) => i !== index);
        } else if (type === 'formula') {
          updatedTable.formulas = updatedTable.formulas.filter((_, i) => i !== index);
        } else if (type === 'filter') {
          updatedTable.semanticFilters = updatedTable.semanticFilters.filter((_, i) => i !== index);
        } else if (type === 'hierarchy') {
          updatedTable.hierarchies = updatedTable.hierarchies.filter((_, i) => i !== index);
        }

        return updatedTable;
      }
      return t;
    });

    setTables(updatedTables);
  };

  return (
    <div className="h-screen flex flex-col bg-white">
      <TopBar />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar activeItem="Settings" />

        <div className="flex-1 flex flex-col">
          {/* Header */}
          <div className="bg-neutral-200 border-b border-neutral-300 px-6 py-4">
            <div className="flex items-center gap-4 mb-2">
              <button
                onClick={() => navigate('/')}
                className="text-neutral-600 hover:text-neutral-900 transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div className="flex-1">
                <h1 className="text-xl font-medium text-neutral-900">Semantic View Details</h1>
                <p className="text-sm text-neutral-600 mt-0.5">Configure your semantic view</p>
              </div>
              <button
                onClick={handleSave}
                className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition-colors text-sm font-medium flex items-center gap-2"
              >
                <Save className="w-4 h-4" />
                Save Changes
              </button>
            </div>
          </div>

          {/* Tabs Navigation */}
          <div className="border-b border-neutral-300 bg-white">
            <div className="px-6 flex gap-6">
              <button
                onClick={() => setActiveTab('overview')}
                className={`py-3 text-sm font-medium border-b-2 transition-colors ${activeTab === 'overview'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-neutral-600 hover:text-neutral-900'
                  }`}
              >
                Overview
              </button>
              <button
                onClick={() => setActiveTab('general')}
                className={`py-3 text-sm font-medium border-b-2 transition-colors ${activeTab === 'general'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-neutral-600 hover:text-neutral-900'
                  }`}
              >
                General Instruction
              </button>
              <button
                onClick={() => setActiveTab('attributes')}
                className={`py-3 text-sm font-medium border-b-2 transition-colors ${activeTab === 'attributes'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-neutral-600 hover:text-neutral-900'
                  }`}
              >
                Attributes
              </button>
              <button
                onClick={() => setActiveTab('relationships')}
                className={`py-3 text-sm font-medium border-b-2 transition-colors ${activeTab === 'relationships'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-neutral-600 hover:text-neutral-900'
                  }`}
              >
                Relationships
              </button>
              <button
                onClick={() => setActiveTab('questions')}
                className={`py-3 text-sm font-medium border-b-2 transition-colors ${activeTab === 'questions'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-neutral-600 hover:text-neutral-900'
                  }`}
              >
                Sample Questions
              </button>
              <button
                onClick={() => setActiveTab('tables')}
                className={`py-3 text-sm font-medium border-b-2 transition-colors ${activeTab === 'tables'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-neutral-600 hover:text-neutral-900'
                  }`}
              >
                Tables and Columns
              </button>
              <button
                onClick={() => setActiveTab('metrics')}
                className={`py-3 text-sm font-medium border-b-2 transition-colors ${activeTab === 'metrics'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-neutral-600 hover:text-neutral-900'
                  }`}
              >
                Metrics
              </button>
            </div>
          </div>

          {/* Tab Content */}
          <div className="flex-1 overflow-hidden">
            <div className="h-full overflow-y-auto">
              {/* Overview Tab */}
              {activeTab === 'overview' && (
                <div className="p-6 max-w-6xl mx-auto">
                  <div className="mb-8">
                    <h3 className="text-2xl font-medium text-neutral-900 mb-2">Semantic View Progress</h3>
                    <p className="text-sm text-neutral-600">
                      Track your progress and earn achievements as you build your semantic view
                    </p>
                  </div>

                  {/* Overall Progress Card */}
                  <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-200 rounded-lg p-6 mb-6">
                    <div className="flex items-center gap-6">
                      {/* Progress Ring */}
                      <div className="relative w-32 h-32">
                        <svg className="w-32 h-32 transform -rotate-90">
                          <circle
                            cx="64"
                            cy="64"
                            r="56"
                            stroke="#e5e7eb"
                            strokeWidth="8"
                            fill="none"
                          />
                          <circle
                            cx="64"
                            cy="64"
                            r="56"
                            stroke="#3b82f6"
                            strokeWidth="8"
                            fill="none"
                            strokeDasharray={`${2 * Math.PI * 56}`}
                            strokeDashoffset={`${2 * Math.PI * 56 * (1 - (
                              (tables.reduce((sum, t) => sum + t.dimensions.length + t.measures.length + t.formulas.length + t.semanticFilters.length + t.hierarchies.length, 0) +
                                aggregateFormulas.length +
                                kpis.length +
                                sampleQuestions.length +
                                (generalInstruction ? 1 : 0)) / 50
                            ))}`}
                            strokeLinecap="round"
                            className="transition-all duration-500"
                          />
                        </svg>
                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="text-center">
                            <div className="text-3xl font-bold text-blue-600">
                              {Math.round((
                                (tables.reduce((sum, t) => sum + t.dimensions.length + t.measures.length + t.formulas.length + t.semanticFilters.length + t.hierarchies.length, 0) +
                                  aggregateFormulas.length +
                                  kpis.length +
                                  sampleQuestions.length +
                                  (generalInstruction ? 1 : 0)) / 50 * 100
                              ))}%
                            </div>
                            <div className="text-xs text-neutral-600">Complete</div>
                          </div>
                        </div>
                      </div>

                      {/* Progress Details */}
                      <div className="flex-1">
                        <h4 className="text-xl font-semibold text-neutral-900 mb-2">
                          {Math.round((
                            (tables.reduce((sum, t) => sum + t.dimensions.length + t.measures.length + t.formulas.length + t.semanticFilters.length + t.hierarchies.length, 0) +
                              aggregateFormulas.length +
                              kpis.length +
                              sampleQuestions.length +
                              (generalInstruction ? 1 : 0)) / 50 * 100
                          )) < 30 ? "Just Getting Started!" :
                            Math.round((
                              (tables.reduce((sum, t) => sum + t.dimensions.length + t.measures.length + t.formulas.length + t.semanticFilters.length + t.hierarchies.length, 0) +
                                aggregateFormulas.length +
                                kpis.length +
                                sampleQuestions.length +
                                (generalInstruction ? 1 : 0)) / 50 * 100
                            )) < 60 ? "Making Great Progress!" :
                              Math.round((
                                (tables.reduce((sum, t) => sum + t.dimensions.length + t.measures.length + t.formulas.length + t.semanticFilters.length + t.hierarchies.length, 0) +
                                  aggregateFormulas.length +
                                  kpis.length +
                                  sampleQuestions.length +
                                  (generalInstruction ? 1 : 0)) / 50 * 100
                              )) < 90 ? "Almost There!" : "Semantic View Master!"}
                        </h4>
                        <p className="text-sm text-neutral-600 mb-4">
                          You've configured {
                            tables.reduce((sum, t) => sum + t.dimensions.length + t.measures.length + t.formulas.length + t.semanticFilters.length + t.hierarchies.length, 0) +
                            aggregateFormulas.length +
                            kpis.length +
                            sampleQuestions.length +
                            (generalInstruction ? 1 : 0)
                          } out of 50 recommended items
                        </p>
                        <div className="flex gap-2">
                          <span className="inline-flex items-center px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-medium">
                            🎯 {tables.reduce((sum, t) => sum + t.dimensions.length + t.measures.length, 0)} Attributes
                          </span>
                          <span className="inline-flex items-center px-3 py-1 bg-green-100 text-green-800 rounded-full text-xs font-medium">
                            📊 {aggregateFormulas.length + kpis.length} Metrics
                          </span>
                          <span className="inline-flex items-center px-3 py-1 bg-purple-100 text-purple-800 rounded-full text-xs font-medium">
                            ❓ {sampleQuestions.length} Questions
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Section Progress */}
                  <div className="mb-6">
                    <h4 className="text-lg font-medium text-neutral-900 mb-4">Section Progress</h4>
                    <div className="space-y-4">
                      {/* General Instructions */}
                      <div className="bg-white border border-neutral-300 rounded-lg p-4">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-3">
                            <div className={`w-6 h-6 rounded-full flex items-center justify-center ${generalInstruction ? 'bg-green-500' : 'bg-neutral-300'}`}>
                              {generalInstruction && <span className="text-white text-sm">✓</span>}
                            </div>
                            <span className="font-medium text-neutral-900">General Instructions</span>
                          </div>
                          <span className="text-sm text-neutral-600">{generalInstruction ? '100%' : '0%'}</span>
                        </div>
                        <div className="w-full bg-neutral-200 rounded-full h-2">
                          <div
                            className="bg-green-500 h-2 rounded-full transition-all duration-500"
                            style={{ width: generalInstruction ? '100%' : '0%' }}
                          ></div>
                        </div>
                      </div>

                      {/* Tables & Columns */}
                      <div className="bg-white border border-neutral-300 rounded-lg p-4">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-3">
                            <div className={`w-6 h-6 rounded-full flex items-center justify-center ${tables.reduce((sum, t) => sum + t.dimensions.length + t.measures.length, 0) >= 10 ? 'bg-green-500' :
                                tables.reduce((sum, t) => sum + t.dimensions.length + t.measures.length, 0) > 0 ? 'bg-yellow-500' : 'bg-neutral-300'
                              }`}>
                              {tables.reduce((sum, t) => sum + t.dimensions.length + t.measures.length, 0) >= 10 && <span className="text-white text-sm">✓</span>}
                            </div>
                            <span className="font-medium text-neutral-900">Tables & Columns</span>
                          </div>
                          <span className="text-sm text-neutral-600">
                            {Math.min(100, Math.round(tables.reduce((sum, t) => sum + t.dimensions.length + t.measures.length, 0) / 10 * 100))}%
                          </span>
                        </div>
                        <div className="w-full bg-neutral-200 rounded-full h-2 mb-2">
                          <div
                            className={`h-2 rounded-full transition-all duration-500 ${tables.reduce((sum, t) => sum + t.dimensions.length + t.measures.length, 0) >= 10 ? 'bg-green-500' : 'bg-yellow-500'
                              }`}
                            style={{ width: `${Math.min(100, Math.round(tables.reduce((sum, t) => sum + t.dimensions.length + t.measures.length, 0) / 10 * 100))}%` }}
                          ></div>
                        </div>
                        <p className="text-xs text-neutral-500">
                          {tables.reduce((sum, t) => sum + t.dimensions.length + t.measures.length, 0)} of 10 attributes configured
                        </p>
                      </div>

                      {/* Metrics */}
                      <div className="bg-white border border-neutral-300 rounded-lg p-4">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-3">
                            <div className={`w-6 h-6 rounded-full flex items-center justify-center ${(aggregateFormulas.length + kpis.length) >= 5 ? 'bg-green-500' :
                                (aggregateFormulas.length + kpis.length) > 0 ? 'bg-yellow-500' : 'bg-neutral-300'
                              }`}>
                              {(aggregateFormulas.length + kpis.length) >= 5 && <span className="text-white text-sm">✓</span>}
                            </div>
                            <span className="font-medium text-neutral-900">Metrics & KPIs</span>
                          </div>
                          <span className="text-sm text-neutral-600">
                            {Math.min(100, Math.round((aggregateFormulas.length + kpis.length) / 5 * 100))}%
                          </span>
                        </div>
                        <div className="w-full bg-neutral-200 rounded-full h-2 mb-2">
                          <div
                            className={`h-2 rounded-full transition-all duration-500 ${(aggregateFormulas.length + kpis.length) >= 5 ? 'bg-green-500' : 'bg-yellow-500'
                              }`}
                            style={{ width: `${Math.min(100, Math.round((aggregateFormulas.length + kpis.length) / 5 * 100))}%` }}
                          ></div>
                        </div>
                        <p className="text-xs text-neutral-500">
                          {aggregateFormulas.length + kpis.length} of 5 metrics configured
                        </p>
                      </div>

                      {/* Sample Questions */}
                      <div className="bg-white border border-neutral-300 rounded-lg p-4">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-3">
                            <div className={`w-6 h-6 rounded-full flex items-center justify-center ${sampleQuestions.length >= 5 ? 'bg-green-500' :
                                sampleQuestions.length > 0 ? 'bg-yellow-500' : 'bg-neutral-300'
                              }`}>
                              {sampleQuestions.length >= 5 && <span className="text-white text-sm">✓</span>}
                            </div>
                            <span className="font-medium text-neutral-900">Sample Questions</span>
                          </div>
                          <span className="text-sm text-neutral-600">
                            {Math.min(100, Math.round(sampleQuestions.length / 5 * 100))}%
                          </span>
                        </div>
                        <div className="w-full bg-neutral-200 rounded-full h-2 mb-2">
                          <div
                            className={`h-2 rounded-full transition-all duration-500 ${sampleQuestions.length >= 5 ? 'bg-green-500' : 'bg-yellow-500'
                              }`}
                            style={{ width: `${Math.min(100, Math.round(sampleQuestions.length / 5 * 100))}%` }}
                          ></div>
                        </div>
                        <p className="text-xs text-neutral-500">
                          {sampleQuestions.length} of 5 questions added
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Next Steps */}
                  <div className="bg-white border border-neutral-300 rounded-lg p-6">
                    <h4 className="text-lg font-medium text-neutral-900 mb-4">Recommended Next Steps</h4>
                    <div className="space-y-3">
                      {!generalInstruction && (
                        <div className="flex items-start gap-3 p-3 bg-blue-50 border border-blue-200 rounded">
                          <div className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">1</div>
                          <div>
                            <div className="font-medium text-sm text-neutral-900">Add General Instructions</div>
                            <div className="text-xs text-neutral-600 mt-1">Provide context and guidelines for using this semantic view</div>
                            <button
                              onClick={() => setActiveTab('general')}
                              className="mt-2 text-xs text-blue-600 hover:text-blue-700 font-medium"
                            >
                              Go to General Instructions →
                            </button>
                          </div>
                        </div>
                      )}
                      {tables.reduce((sum, t) => sum + t.dimensions.length + t.measures.length, 0) < 10 && (
                        <div className="flex items-start gap-3 p-3 bg-green-50 border border-green-200 rounded">
                          <div className="w-5 h-5 rounded-full bg-green-600 text-white flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">2</div>
                          <div>
                            <div className="font-medium text-sm text-neutral-900">Configure More Attributes</div>
                            <div className="text-xs text-neutral-600 mt-1">Add dimensions and measures to enrich your data model</div>
                            <button
                              onClick={() => setActiveTab('tables')}
                              className="mt-2 text-xs text-green-600 hover:text-green-700 font-medium"
                            >
                              Go to Tables & Columns →
                            </button>
                          </div>
                        </div>
                      )}
                      {(aggregateFormulas.length + kpis.length) < 5 && (
                        <div className="flex items-start gap-3 p-3 bg-purple-50 border border-purple-200 rounded">
                          <div className="w-5 h-5 rounded-full bg-purple-600 text-white flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">3</div>
                          <div>
                            <div className="font-medium text-sm text-neutral-900">Define Key Metrics</div>
                            <div className="text-xs text-neutral-600 mt-1">Create aggregate formulas and KPIs for better insights</div>
                            <button
                              onClick={() => setActiveTab('metrics')}
                              className="mt-2 text-xs text-purple-600 hover:text-purple-700 font-medium"
                            >
                              Go to Metrics →
                            </button>
                          </div>
                        </div>
                      )}
                      {sampleQuestions.length < 5 && (
                        <div className="flex items-start gap-3 p-3 bg-yellow-50 border border-yellow-200 rounded">
                          <div className="w-5 h-5 rounded-full bg-yellow-600 text-white flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">4</div>
                          <div>
                            <div className="font-medium text-sm text-neutral-900">Add Sample Questions</div>
                            <div className="text-xs text-neutral-600 mt-1">Help users understand what they can ask</div>
                            <button
                              onClick={() => setActiveTab('questions')}
                              className="mt-2 text-xs text-yellow-600 hover:text-yellow-700 font-medium"
                            >
                              Go to Sample Questions →
                            </button>
                          </div>
                        </div>
                      )}
                      {generalInstruction &&
                        tables.reduce((sum, t) => sum + t.dimensions.length + t.measures.length, 0) >= 10 &&
                        (aggregateFormulas.length + kpis.length) >= 5 &&
                        sampleQuestions.length >= 5 && (
                          <div className="flex items-start gap-3 p-3 bg-green-50 border border-green-200 rounded">
                            <div className="text-4xl mr-2">🎉</div>
                            <div>
                              <div className="font-medium text-sm text-neutral-900">Congratulations!</div>
                              <div className="text-xs text-neutral-600 mt-1">
                                You've completed all recommended steps. Your semantic view is ready to use!
                              </div>
                            </div>
                          </div>
                        )}
                    </div>
                  </div>
                </div>
              )}

              {/* General Instruction Tab */}
              {activeTab === 'general' && (
                <div className="p-6 max-w-4xl">
                  <h3 className="text-lg font-medium text-neutral-900 mb-2">General Instruction</h3>
                  <p className="text-sm text-neutral-600 mb-6">
                    Provide general instructions and guidelines for using this semantic view
                  </p>
                  <textarea
                    value={generalInstruction}
                    onChange={(e) => setGeneralInstruction(e.target.value)}
                    placeholder="Enter general instructions for this semantic view..."
                    rows={12}
                    className="w-full px-4 py-3 border border-neutral-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm resize-none"
                  />
                </div>
              )}

              {/* Attributes Tab */}
              {activeTab === 'attributes' && (
                <div className="p-6">
                  <h3 className="text-lg font-medium text-neutral-900 mb-2">Attributes</h3>
                  <p className="text-sm text-neutral-600 mb-6">
                    Define dimensions, measures, and other attributes for your semantic view
                  </p>

                  {/* Attribute Sub-tabs */}
                  <div className="border-b border-neutral-300 mb-6">
                    <div className="flex gap-4">
                      <button
                        onClick={() => setActiveAttributeTab('dimensions')}
                        className={`pb-2 text-sm font-medium border-b-2 transition-colors ${activeAttributeTab === 'dimensions'
                            ? 'border-blue-600 text-blue-600'
                            : 'border-transparent text-neutral-600 hover:text-neutral-900'
                          }`}
                      >
                        Dimensions
                      </button>
                      <button
                        onClick={() => setActiveAttributeTab('measures')}
                        className={`pb-2 text-sm font-medium border-b-2 transition-colors ${activeAttributeTab === 'measures'
                            ? 'border-blue-600 text-blue-600'
                            : 'border-transparent text-neutral-600 hover:text-neutral-900'
                          }`}
                      >
                        Measures
                      </button>
                      <button
                        onClick={() => setActiveAttributeTab('filters')}
                        className={`pb-2 text-sm font-medium border-b-2 transition-colors ${activeAttributeTab === 'filters'
                            ? 'border-blue-600 text-blue-600'
                            : 'border-transparent text-neutral-600 hover:text-neutral-900'
                          }`}
                      >
                        Filters
                      </button>
                      <button
                        onClick={() => setActiveAttributeTab('time')}
                        className={`pb-2 text-sm font-medium border-b-2 transition-colors ${activeAttributeTab === 'time'
                            ? 'border-blue-600 text-blue-600'
                            : 'border-transparent text-neutral-600 hover:text-neutral-900'
                          }`}
                      >
                        Time Dimensions
                      </button>
                      <button
                        onClick={() => setActiveAttributeTab('formulas')}
                        className={`pb-2 text-sm font-medium border-b-2 transition-colors ${activeAttributeTab === 'formulas'
                            ? 'border-blue-600 text-blue-600'
                            : 'border-transparent text-neutral-600 hover:text-neutral-900'
                          }`}
                      >
                        Formulas
                      </button>
                      <button
                        onClick={() => setActiveAttributeTab('aggregate')}
                        className={`pb-2 text-sm font-medium border-b-2 transition-colors ${activeAttributeTab === 'aggregate'
                            ? 'border-blue-600 text-blue-600'
                            : 'border-transparent text-neutral-600 hover:text-neutral-900'
                          }`}
                      >
                        Aggregate Formulas
                      </button>
                    </div>
                  </div>

                  {/* Dimensions Content */}
                  {activeAttributeTab === 'dimensions' && (
                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <h4 className="text-base font-medium text-neutral-900">Dimensions</h4>
                        <button className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition-colors text-sm font-medium flex items-center gap-2">
                          <Plus className="w-4 h-4" />
                          Add Dimension
                        </button>
                      </div>
                      {dimensions.length === 0 ? (
                        <div className="border border-neutral-300 rounded-lg p-8 text-center">
                          <p className="text-sm text-neutral-600">No dimensions defined</p>
                        </div>
                      ) : (
                        <div className="border border-neutral-300 rounded-lg overflow-hidden">
                          <table className="w-full">
                            <thead className="bg-neutral-100 border-b border-neutral-300">
                              <tr>
                                <th className="px-4 py-3 text-left text-sm font-medium text-neutral-700">Name</th>
                                <th className="px-4 py-3 text-left text-sm font-medium text-neutral-700">Type</th>
                                <th className="px-4 py-3 text-left text-sm font-medium text-neutral-700">Source</th>
                                <th className="px-4 py-3 text-left text-sm font-medium text-neutral-700">Table</th>
                                <th className="px-4 py-3 text-left text-sm font-medium text-neutral-700">Actions</th>
                              </tr>
                            </thead>
                            <tbody>
                              {dimensions.map((dim) => (
                                <tr key={dim.id} className="border-b border-neutral-200 hover:bg-neutral-50">
                                  <td className="px-4 py-3 text-sm text-neutral-900">{dim.name}</td>
                                  <td className="px-4 py-3 text-sm text-neutral-600">{dim.type}</td>
                                  <td className="px-4 py-3 text-sm text-neutral-600">{dim.source}</td>
                                  <td className="px-4 py-3 text-sm text-neutral-600">{dim.table}</td>
                                  <td className="px-4 py-3 text-sm">
                                    <button
                                      onClick={() => handleDeleteDimension(dim.id)}
                                      className="text-red-600 hover:text-red-800"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </button>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Measures Content */}
                  {activeAttributeTab === 'measures' && (
                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <h4 className="text-base font-medium text-neutral-900">Measures</h4>
                        <button className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition-colors text-sm font-medium flex items-center gap-2">
                          <Plus className="w-4 h-4" />
                          Add Measure
                        </button>
                      </div>
                      {measures.length === 0 ? (
                        <div className="border border-neutral-300 rounded-lg p-8 text-center">
                          <p className="text-sm text-neutral-600">No measures defined</p>
                        </div>
                      ) : (
                        <div className="border border-neutral-300 rounded-lg overflow-hidden">
                          <table className="w-full">
                            <thead className="bg-neutral-100 border-b border-neutral-300">
                              <tr>
                                <th className="px-4 py-3 text-left text-sm font-medium text-neutral-700">Name</th>
                                <th className="px-4 py-3 text-left text-sm font-medium text-neutral-700">Aggregation</th>
                                <th className="px-4 py-3 text-left text-sm font-medium text-neutral-700">Source</th>
                                <th className="px-4 py-3 text-left text-sm font-medium text-neutral-700">Table</th>
                                <th className="px-4 py-3 text-left text-sm font-medium text-neutral-700">Actions</th>
                              </tr>
                            </thead>
                            <tbody>
                              {measures.map((measure) => (
                                <tr key={measure.id} className="border-b border-neutral-200 hover:bg-neutral-50">
                                  <td className="px-4 py-3 text-sm text-neutral-900">{measure.name}</td>
                                  <td className="px-4 py-3 text-sm text-neutral-600">{measure.aggregation}</td>
                                  <td className="px-4 py-3 text-sm text-neutral-600">{measure.source}</td>
                                  <td className="px-4 py-3 text-sm text-neutral-600">{measure.table}</td>
                                  <td className="px-4 py-3 text-sm">
                                    <button
                                      onClick={() => handleDeleteMeasure(measure.id)}
                                      className="text-red-600 hover:text-red-800"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </button>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Relationships Tab */}
              {activeTab === 'relationships' && (
                <div className="p-6">
                  <h3 className="text-lg font-medium text-neutral-900 mb-2">Relationships</h3>
                  <p className="text-sm text-neutral-600 mb-6">
                    Define relationships between different data sources
                  </p>
                  <div className="border border-neutral-300 rounded-lg p-8 text-center">
                    <p className="text-sm text-neutral-600">No relationships defined yet</p>
                    <button className="mt-4 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition-colors text-sm font-medium flex items-center gap-2 mx-auto">
                      <Plus className="w-4 h-4" />
                      Add Relationship
                    </button>
                  </div>
                </div>
              )}

              {/* Sample Questions Tab */}
              {activeTab === 'questions' && (
                <div className="p-6 max-w-4xl">
                  <h3 className="text-lg font-medium text-neutral-900 mb-2">Sample Questions</h3>
                  <p className="text-sm text-neutral-600 mb-6">
                    Create sample questions that users can ask about this semantic view
                  </p>

                  {/* Add Question Form */}
                  <div className="border border-neutral-300 rounded-lg p-6 mb-6">
                    <h4 className="text-base font-medium text-neutral-900 mb-4">Add New Question</h4>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-neutral-700 mb-2">
                          Question
                        </label>
                        <input
                          type="text"
                          value={newQuestion}
                          onChange={(e) => setNewQuestion(e.target.value)}
                          placeholder="e.g., What is the total revenue for Q1?"
                          className="w-full px-3 py-2 border border-neutral-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-neutral-700 mb-2">
                          Type
                        </label>
                        <div className="flex gap-4">
                          <label className="flex items-center">
                            <input
                              type="radio"
                              value="query"
                              checked={questionType === 'query'}
                              onChange={(e) => setQuestionType(e.target.value as 'query' | 'report')}
                              className="mr-2"
                            />
                            <span className="text-sm text-neutral-700">Query</span>
                          </label>
                          <label className="flex items-center">
                            <input
                              type="radio"
                              value="report"
                              checked={questionType === 'report'}
                              onChange={(e) => setQuestionType(e.target.value as 'query' | 'report')}
                              className="mr-2"
                            />
                            <span className="text-sm text-neutral-700">Report</span>
                          </label>
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-neutral-700 mb-2">
                          Expected Output / Query
                        </label>
                        <textarea
                          value={questionContent}
                          onChange={(e) => setQuestionContent(e.target.value)}
                          placeholder="Enter the expected SQL query or report description..."
                          rows={4}
                          className="w-full px-3 py-2 border border-neutral-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm resize-none font-mono"
                        />
                      </div>
                      <div className="flex justify-end">
                        <button
                          onClick={handleAddQuestion}
                          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition-colors text-sm font-medium"
                        >
                          Add Question
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Questions List */}
                  <div>
                    <h4 className="text-base font-medium text-neutral-900 mb-4">Saved Questions</h4>
                    {sampleQuestions.length === 0 ? (
                      <div className="border border-neutral-300 rounded-lg p-8 text-center">
                        <p className="text-sm text-neutral-600">No sample questions yet</p>
                        <p className="text-xs text-neutral-500 mt-1">Add your first question above</p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {sampleQuestions.map((q) => (
                          <div key={q.id} className="border border-neutral-300 rounded-lg p-4">
                            <div className="flex items-start justify-between mb-3">
                              <div className="flex-1">
                                <h5 className="text-sm font-medium text-neutral-900">{q.question}</h5>
                                <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium mt-2 ${q.type === 'query'
                                    ? 'bg-blue-100 text-blue-800'
                                    : 'bg-green-100 text-green-800'
                                  }`}>
                                  {q.type === 'query' ? 'Query' : 'Report'}
                                </span>
                              </div>
                              <button
                                onClick={() => handleDeleteQuestion(q.id)}
                                className="text-red-600 hover:text-red-800 text-sm font-medium"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                            <div className="bg-neutral-50 rounded p-3 text-xs font-mono text-neutral-700">
                              {q.content}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Tables and Columns Tab */}
              {activeTab === 'tables' && (
                <div className="flex flex-1 overflow-hidden relative">
                  {/* Left Panel - Tables List */}
                  <div className="w-[250px] bg-neutral-100 border-r border-neutral-300 flex flex-col">
                    <div className="p-4 border-b border-neutral-300">
                      <h3 className="text-base font-medium text-neutral-900 mb-3">Tables</h3>
                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-neutral-400 w-4 h-4" />
                        <input
                          type="text"
                          placeholder="Search tables..."
                          value={tableSearchQuery}
                          onChange={(e) => setTableSearchQuery(e.target.value)}
                          className="w-full pl-9 pr-3 py-2 border border-neutral-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                      </div>
                    </div>

                    {/* Tables List */}
                    <div className="flex-1 overflow-y-auto p-2">
                      {filteredTables.map((table) => (
                        <button
                          key={table.id}
                          onClick={() => setSelectedTable(table.name)}
                          className={`w-full text-left px-3 py-2.5 rounded mb-1 text-sm transition-colors ${selectedTable === table.name
                              ? 'bg-blue-600 text-white'
                              : 'text-neutral-700 hover:bg-neutral-200'
                            }`}
                        >
                          {table.name}
                        </button>
                      ))}
                    </div>

                    {/* Add Table Button */}
                    <div className="p-4 border-t border-neutral-300">
                      <button className="w-full bg-white border border-neutral-300 text-neutral-700 px-4 py-2 rounded hover:bg-neutral-50 transition-colors text-sm font-medium flex items-center justify-center gap-2">
                        <Plus className="w-4 h-4" />
                        Add Table
                      </button>
                    </div>
                  </div>

                  {/* Right Panel - Table Configuration */}
                  {currentTable && (
                    <div className="flex-1 overflow-y-auto p-6">
                      {/* Table Header */}
                      <div className="flex items-center gap-2 mb-6">
                        <h3 className="text-2xl font-medium text-neutral-900">{currentTable.name}</h3>
                        <button className="text-neutral-500 hover:text-neutral-700">
                          <Edit2 className="w-4 h-4" />
                        </button>
                      </div>

                      {/* Physical Table */}
                      <div className="mb-6">
                        <label className="block text-sm font-medium text-neutral-700 mb-2">
                          Physical Table:
                        </label>
                        <div className="inline-flex items-center px-3 py-1.5 bg-neutral-200 text-neutral-800 rounded text-sm">
                          {currentTable.physicalTable}
                        </div>
                      </div>

                      {/* Grain */}
                      <div className="mb-6">
                        <label className="block text-sm font-medium text-neutral-700 mb-2">
                          Grain:
                        </label>
                        <input
                          type="text"
                          value={currentTable.grain}
                          onChange={(e) => {
                            const updatedTables = tables.map(t =>
                              t.id === currentTable.id ? { ...t, grain: e.target.value } : t
                            );
                            setTables(updatedTables);
                          }}
                          className="w-full px-3 py-2 border border-neutral-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          placeholder="e.g., One row per Order ID"
                        />
                      </div>

                      {/* Description */}
                      <div className="mb-8">
                        <label className="block text-sm font-medium text-neutral-700 mb-2">
                          Description:
                        </label>
                        <textarea
                          value={currentTable.description}
                          onChange={(e) => {
                            const updatedTables = tables.map(t =>
                              t.id === currentTable.id ? { ...t, description: e.target.value } : t
                            );
                            setTables(updatedTables);
                          }}
                          rows={3}
                          className="w-full px-3 py-2 border border-neutral-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                          placeholder="Enter table description..."
                        />
                      </div>

                      {/* Dimensions Section */}
                      <div className="mb-8">
                        <div className="flex items-center justify-between mb-4">
                          <h4 className="text-lg font-medium text-neutral-900">Dimensions</h4>
                          <button
                            onClick={() => openSidePane('dimension')}
                            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition-colors text-sm font-medium flex items-center gap-2"
                          >
                            <Plus className="w-4 h-4" />
                            Add Dimension
                          </button>
                        </div>

                        {currentTable.dimensions.length === 0 ? (
                          <div className="border border-neutral-300 rounded-lg p-8 text-center">
                            <p className="text-sm text-neutral-600">No dimensions defined yet</p>
                          </div>
                        ) : (
                          <div className="border border-neutral-300 rounded-lg overflow-hidden">
                            {/* Dimensions Table Header */}
                            <div className="bg-neutral-100 border-b border-neutral-300">
                              <div className="grid grid-cols-12 gap-4 px-4 py-3">
                                <span className="col-span-3 text-sm font-medium text-neutral-700">Column Name</span>
                                <span className="col-span-2 text-sm font-medium text-neutral-700">Data Type</span>
                                <span className="col-span-3 text-sm font-medium text-neutral-700">Synonyms</span>
                                <span className="col-span-3 text-sm font-medium text-neutral-700">Description</span>
                                <span className="col-span-1 text-sm font-medium text-neutral-700 text-center">Actions</span>
                              </div>
                            </div>

                            {/* Dimensions Table Rows */}
                            {currentTable.dimensions.map((dimension, index) => (
                              <div
                                key={dimension.id}
                                className={`bg-white hover:bg-neutral-50 transition-colors cursor-pointer ${index < currentTable.dimensions.length - 1 ? 'border-b border-neutral-200' : ''
                                  }`}
                                onClick={() => openSidePane('dimension', dimension, index)}
                              >
                                <div className="grid grid-cols-12 gap-4 px-4 py-3 items-center">
                                  <span className="col-span-3 text-sm text-neutral-900 font-medium">{dimension.columnName}</span>
                                  <span className="col-span-2 text-sm text-neutral-600">{dimension.dataType}</span>
                                  <span className="col-span-3 text-sm text-neutral-600">{dimension.synonyms || '-'}</span>
                                  <span className="col-span-3 text-sm text-neutral-600 truncate">{dimension.description || '-'}</span>
                                  <div className="col-span-1 flex justify-center">
                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        deleteItem('dimension', index);
                                      }}
                                      className="text-red-600 hover:text-red-800"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </button>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Measures Section */}
                      <div className="mb-8">
                        <div className="flex items-center justify-between mb-4">
                          <div>
                            <h4 className="text-lg font-medium text-neutral-900">Measures</h4>
                            <p className="text-xs text-neutral-500 mt-1">Raw numeric fields that can be aggregated</p>
                          </div>
                          <button
                            onClick={() => openSidePane('measure')}
                            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition-colors text-sm font-medium flex items-center gap-2"
                          >
                            <Plus className="w-4 h-4" />
                            Add Measure
                          </button>
                        </div>

                        {currentTable.measures.length === 0 ? (
                          <div className="border border-neutral-300 rounded-lg p-8 text-center">
                            <p className="text-sm text-neutral-600">No measures defined yet</p>
                          </div>
                        ) : (
                          <div className="border border-neutral-300 rounded-lg overflow-hidden">
                            {/* Measures Table Header */}
                            <div className="bg-neutral-100 border-b border-neutral-300">
                              <div className="grid grid-cols-12 gap-4 px-4 py-3">
                                <span className="col-span-3 text-sm font-medium text-neutral-700">Column Name</span>
                                <span className="col-span-2 text-sm font-medium text-neutral-700">Data Type</span>
                                <span className="col-span-3 text-sm font-medium text-neutral-700">Synonyms</span>
                                <span className="col-span-3 text-sm font-medium text-neutral-700">Description</span>
                                <span className="col-span-1 text-sm font-medium text-neutral-700 text-center">Actions</span>
                              </div>
                            </div>

                            {/* Measures Table Rows */}
                            {currentTable.measures.map((measure, index) => (
                              <div
                                key={measure.id}
                                className={`bg-white hover:bg-neutral-50 transition-colors cursor-pointer ${index < currentTable.measures.length - 1 ? 'border-b border-neutral-200' : ''
                                  }`}
                                onClick={() => openSidePane('measure', measure, index)}
                              >
                                <div className="grid grid-cols-12 gap-4 px-4 py-3 items-center">
                                  <span className="col-span-3 text-sm text-neutral-900 font-medium">{measure.columnName}</span>
                                  <span className="col-span-2 text-sm text-neutral-600">{measure.dataType}</span>
                                  <span className="col-span-3 text-sm text-neutral-600">{measure.synonyms || '-'}</span>
                                  <span className="col-span-3 text-sm text-neutral-600 truncate">{measure.description || '-'}</span>
                                  <div className="col-span-1 flex justify-center">
                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        deleteItem('measure', index);
                                      }}
                                      className="text-red-600 hover:text-red-800"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </button>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Formulas Section */}
                      <div className="mb-8">
                        <div className="flex items-center justify-between mb-4">
                          <div>
                            <h4 className="text-lg font-medium text-neutral-900">Formulas</h4>
                            <p className="text-xs text-neutral-500 mt-1">Calculated metrics with expressions</p>
                          </div>
                          <button
                            onClick={() => openSidePane('formula')}
                            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition-colors text-sm font-medium flex items-center gap-2"
                          >
                            <Plus className="w-4 h-4" />
                            Add Formula
                          </button>
                        </div>

                        {currentTable.formulas.length === 0 ? (
                          <div className="border border-neutral-300 rounded-lg p-8 text-center">
                            <p className="text-sm text-neutral-600">No formulas defined yet</p>
                          </div>
                        ) : (
                          <div className="border border-neutral-300 rounded-lg overflow-hidden">
                            {/* Formulas Table Header */}
                            <div className="bg-neutral-100 border-b border-neutral-300">
                              <div className="grid grid-cols-12 gap-4 px-4 py-3">
                                <span className="col-span-3 text-sm font-medium text-neutral-700">Formula Name</span>
                                <span className="col-span-4 text-sm font-medium text-neutral-700">Expression</span>
                                <span className="col-span-2 text-sm font-medium text-neutral-700">Sentiment</span>
                                <span className="col-span-2 text-sm font-medium text-neutral-700">Goal</span>
                                <span className="col-span-1 text-sm font-medium text-neutral-700 text-center">Actions</span>
                              </div>
                            </div>

                            {/* Formulas Table Rows */}
                            {currentTable.formulas.map((formula, index) => (
                              <div
                                key={formula.id}
                                className={`bg-white hover:bg-neutral-50 transition-colors cursor-pointer ${index < currentTable.formulas.length - 1 ? 'border-b border-neutral-200' : ''
                                  }`}
                                onClick={() => openSidePane('formula', formula, index)}
                              >
                                <div className="grid grid-cols-12 gap-4 px-4 py-3 items-center">
                                  <span className="col-span-3 text-sm text-neutral-900 font-medium">{formula.name}</span>
                                  <span className="col-span-4 text-sm text-neutral-600 font-mono text-xs">{formula.expression}</span>
                                  <div className="col-span-2 flex items-center gap-2">
                                    {formula.sentiment === 'positive' ? (
                                      <TrendingUp className="w-4 h-4 text-green-600" />
                                    ) : formula.sentiment === 'negative' ? (
                                      <TrendingDown className="w-4 h-4 text-red-600" />
                                    ) : (
                                      <Minus className="w-4 h-4 text-neutral-400" />
                                    )}
                                    <span className="text-sm text-neutral-600 capitalize">{formula.sentiment}</span>
                                  </div>
                                  <span className="col-span-2 text-sm text-neutral-600">{formula.goal}</span>
                                  <div className="col-span-1 flex justify-center">
                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        deleteItem('formula', index);
                                      }}
                                      className="text-red-600 hover:text-red-800"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </button>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Semantic Filters Section */}
                      <div className="mb-8">
                        <div className="flex items-center justify-between mb-4">
                          <h4 className="text-lg font-medium text-neutral-900">Semantic Filters</h4>
                          <button
                            onClick={() => openSidePane('filter')}
                            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition-colors text-sm font-medium flex items-center gap-2"
                          >
                            <Plus className="w-4 h-4" />
                            Add Filter
                          </button>
                        </div>

                        {currentTable.semanticFilters.length === 0 ? (
                          <div className="border border-neutral-300 rounded-lg p-8 text-center">
                            <p className="text-sm text-neutral-600">No semantic filters defined yet</p>
                          </div>
                        ) : (
                          <div className="space-y-3">
                            {currentTable.semanticFilters.map((filter, index) => (
                              <div
                                key={filter.id}
                                className="border border-neutral-300 rounded-lg p-4 hover:bg-neutral-50 cursor-pointer transition-colors"
                                onClick={() => openSidePane('filter', filter, index)}
                              >
                                <div className="flex items-start justify-between">
                                  <div className="flex-1">
                                    <h5 className="text-sm font-medium text-neutral-900 mb-1">{filter.name}</h5>
                                    <p className="text-sm text-neutral-600 font-mono bg-neutral-50 px-2 py-1 rounded">{filter.expression}</p>
                                  </div>
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      deleteItem('filter', index);
                                    }}
                                    className="text-red-600 hover:text-red-800 ml-4"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Hierarchies Section */}
                      <div className="mb-8">
                        <div className="flex items-center justify-between mb-4">
                          <h4 className="text-lg font-medium text-neutral-900">Hierarchies</h4>
                          <button
                            onClick={() => openSidePane('hierarchy')}
                            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition-colors text-sm font-medium flex items-center gap-2"
                          >
                            <Plus className="w-4 h-4" />
                            Add Hierarchy
                          </button>
                        </div>

                        {currentTable.hierarchies.length === 0 ? (
                          <div className="border border-neutral-300 rounded-lg p-8 text-center">
                            <p className="text-sm text-neutral-600">No hierarchies defined yet</p>
                          </div>
                        ) : (
                          <div className="space-y-3">
                            {currentTable.hierarchies.map((hierarchy, index) => (
                              <div
                                key={hierarchy.id}
                                className="border border-neutral-300 rounded-lg p-4 hover:bg-neutral-50 cursor-pointer transition-colors"
                                onClick={() => openSidePane('hierarchy', hierarchy, index)}
                              >
                                <div className="flex items-start justify-between mb-3">
                                  <h5 className="text-sm font-medium text-neutral-900">{hierarchy.name}</h5>
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      deleteItem('hierarchy', index);
                                    }}
                                    className="text-red-600 hover:text-red-800"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </div>
                                <div className="flex items-center gap-2">
                                  {hierarchy.levels.map((level, idx) => (
                                    <div key={idx} className="flex items-center gap-2">
                                      <span className="inline-flex items-center px-3 py-1 bg-blue-100 text-blue-800 rounded text-xs font-medium">
                                        {level}
                                      </span>
                                      {idx < hierarchy.levels.length - 1 && (
                                        <span className="text-neutral-400">→</span>
                                      )}
                                    </div>
                                  ))}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Side Pane */}
                  {sidePaneOpen && (
                    <div className="absolute right-0 top-0 bottom-0 w-[400px] bg-white border-l border-neutral-300 shadow-lg flex flex-col">
                      <div className="px-6 py-4 border-b border-neutral-300 flex items-center justify-between">
                        <h3 className="text-lg font-medium text-neutral-900">
                          {editingIndex >= 0 ? 'Edit' : 'Add'} {sidePaneType?.charAt(0).toUpperCase()}{sidePaneType?.slice(1)}
                        </h3>
                        <button onClick={closeSidePane} className="text-neutral-500 hover:text-neutral-700">
                          <X className="w-5 h-5" />
                        </button>
                      </div>

                      <div className="flex-1 overflow-y-auto p-6">
                        {/* Dimension Form */}
                        {sidePaneType === 'dimension' && (
                          <div className="space-y-4">
                            <div>
                              <label className="block text-sm font-medium text-neutral-700 mb-2">Column Name</label>
                              <input
                                type="text"
                                value={editingItem?.columnName || ''}
                                onChange={(e) => setEditingItem({ ...editingItem, columnName: e.target.value })}
                                className="w-full px-3 py-2 border border-neutral-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                placeholder="e.g., Customer Name"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-neutral-700 mb-2">Data Type</label>
                              <select
                                value={editingItem?.dataType || 'STRING'}
                                onChange={(e) => setEditingItem({ ...editingItem, dataType: e.target.value })}
                                className="w-full px-3 py-2 border border-neutral-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                              >
                                <option value="STRING">STRING</option>
                                <option value="INTEGER">INTEGER</option>
                                <option value="DECIMAL">DECIMAL</option>
                                <option value="DATE">DATE</option>
                                <option value="BOOLEAN">BOOLEAN</option>
                              </select>
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-neutral-700 mb-2">Synonyms</label>
                              <input
                                type="text"
                                value={editingItem?.synonyms || ''}
                                onChange={(e) => setEditingItem({ ...editingItem, synonyms: e.target.value })}
                                className="w-full px-3 py-2 border border-neutral-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                placeholder="e.g., name, customer, client"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-neutral-700 mb-2">Description</label>
                              <textarea
                                value={editingItem?.description || ''}
                                onChange={(e) => setEditingItem({ ...editingItem, description: e.target.value })}
                                rows={3}
                                className="w-full px-3 py-2 border border-neutral-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                                placeholder="Describe this dimension..."
                              />
                            </div>
                          </div>
                        )}

                        {/* Measure Form */}
                        {sidePaneType === 'measure' && (
                          <div className="space-y-4">
                            <div>
                              <label className="block text-sm font-medium text-neutral-700 mb-2">Column Name</label>
                              <input
                                type="text"
                                value={editingItem?.columnName || ''}
                                onChange={(e) => setEditingItem({ ...editingItem, columnName: e.target.value })}
                                className="w-full px-3 py-2 border border-neutral-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                placeholder="e.g., Revenue"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-neutral-700 mb-2">Data Type</label>
                              <select
                                value={editingItem?.dataType || 'DECIMAL'}
                                onChange={(e) => setEditingItem({ ...editingItem, dataType: e.target.value })}
                                className="w-full px-3 py-2 border border-neutral-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                              >
                                <option value="DECIMAL">DECIMAL</option>
                                <option value="INTEGER">INTEGER</option>
                                <option value="FLOAT">FLOAT</option>
                              </select>
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-neutral-700 mb-2">Synonyms</label>
                              <input
                                type="text"
                                value={editingItem?.synonyms || ''}
                                onChange={(e) => setEditingItem({ ...editingItem, synonyms: e.target.value })}
                                className="w-full px-3 py-2 border border-neutral-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                placeholder="e.g., total, amount, value"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-neutral-700 mb-2">Description</label>
                              <textarea
                                value={editingItem?.description || ''}
                                onChange={(e) => setEditingItem({ ...editingItem, description: e.target.value })}
                                rows={3}
                                className="w-full px-3 py-2 border border-neutral-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                                placeholder="Describe this measure..."
                              />
                            </div>
                          </div>
                        )}

                        {/* Formula Form */}
                        {sidePaneType === 'formula' && (
                          <div className="space-y-4">
                            <div>
                              <label className="block text-sm font-medium text-neutral-700 mb-2">Formula Name</label>
                              <input
                                type="text"
                                value={editingItem?.name || ''}
                                onChange={(e) => setEditingItem({ ...editingItem, name: e.target.value })}
                                className="w-full px-3 py-2 border border-neutral-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                placeholder="e.g., Total Revenue"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-neutral-700 mb-2">Expression</label>
                              <textarea
                                value={editingItem?.expression || ''}
                                onChange={(e) => setEditingItem({ ...editingItem, expression: e.target.value })}
                                rows={4}
                                className="w-full px-3 py-2 border border-neutral-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none font-mono"
                                placeholder="e.g., SUM(Order Amount)"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-neutral-700 mb-2">Synonyms</label>
                              <input
                                type="text"
                                value={editingItem?.synonyms || ''}
                                onChange={(e) => setEditingItem({ ...editingItem, synonyms: e.target.value })}
                                className="w-full px-3 py-2 border border-neutral-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                placeholder="e.g., total revenue, sales amount, income"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-neutral-700 mb-2">Sentiment</label>
                              <select
                                value={editingItem?.sentiment || 'neutral'}
                                onChange={(e) => setEditingItem({ ...editingItem, sentiment: e.target.value })}
                                className="w-full px-3 py-2 border border-neutral-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                              >
                                <option value="positive">Positive</option>
                                <option value="negative">Negative</option>
                                <option value="neutral">Neutral</option>
                              </select>
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-neutral-700 mb-2">Goal</label>
                              <input
                                type="text"
                                value={editingItem?.goal || ''}
                                onChange={(e) => setEditingItem({ ...editingItem, goal: e.target.value })}
                                className="w-full px-3 py-2 border border-neutral-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                placeholder="e.g., $1M, 5%"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-neutral-700 mb-2">Description</label>
                              <textarea
                                value={editingItem?.description || ''}
                                onChange={(e) => setEditingItem({ ...editingItem, description: e.target.value })}
                                rows={3}
                                className="w-full px-3 py-2 border border-neutral-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                                placeholder="Describe this formula..."
                              />
                            </div>
                          </div>
                        )}

                        {/* Filter Form */}
                        {sidePaneType === 'filter' && (
                          <div className="space-y-4">
                            <div>
                              <label className="block text-sm font-medium text-neutral-700 mb-2">Filter Name</label>
                              <input
                                type="text"
                                value={editingItem?.name || ''}
                                onChange={(e) => setEditingItem({ ...editingItem, name: e.target.value })}
                                className="w-full px-3 py-2 border border-neutral-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                placeholder="e.g., Completed Orders"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-neutral-700 mb-2">Expression</label>
                              <textarea
                                value={editingItem?.expression || ''}
                                onChange={(e) => setEditingItem({ ...editingItem, expression: e.target.value })}
                                rows={4}
                                className="w-full px-3 py-2 border border-neutral-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none font-mono"
                                placeholder="e.g., Order Status = 'Completed'"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-neutral-700 mb-2">Synonyms</label>
                              <input
                                type="text"
                                value={editingItem?.synonyms || ''}
                                onChange={(e) => setEditingItem({ ...editingItem, synonyms: e.target.value })}
                                className="w-full px-3 py-2 border border-neutral-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                placeholder="e.g., finished orders, fulfilled orders"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-neutral-700 mb-2">Description</label>
                              <textarea
                                value={editingItem?.description || ''}
                                onChange={(e) => setEditingItem({ ...editingItem, description: e.target.value })}
                                rows={3}
                                className="w-full px-3 py-2 border border-neutral-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                                placeholder="Describe this filter..."
                              />
                            </div>
                          </div>
                        )}

                        {/* Hierarchy Form */}
                        {sidePaneType === 'hierarchy' && (
                          <div className="space-y-4">
                            <div>
                              <label className="block text-sm font-medium text-neutral-700 mb-2">Hierarchy Name</label>
                              <input
                                type="text"
                                value={editingItem?.name || ''}
                                onChange={(e) => setEditingItem({ ...editingItem, name: e.target.value })}
                                className="w-full px-3 py-2 border border-neutral-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                placeholder="e.g., Geographic Hierarchy"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-neutral-700 mb-2">Levels</label>
                              <div className="space-y-2">
                                {(editingItem?.levels || ['']).map((level: string, idx: number) => (
                                  <div key={idx} className="flex gap-2">
                                    <input
                                      type="text"
                                      value={level}
                                      onChange={(e) => {
                                        const newLevels = [...(editingItem?.levels || [''])];
                                        newLevels[idx] = e.target.value;
                                        setEditingItem({ ...editingItem, levels: newLevels });
                                      }}
                                      className="flex-1 px-3 py-2 border border-neutral-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                      placeholder={`Level ${idx + 1}`}
                                    />
                                    {idx > 0 && (
                                      <button
                                        onClick={() => {
                                          const newLevels = (editingItem?.levels || ['']).filter((_: any, i: number) => i !== idx);
                                          setEditingItem({ ...editingItem, levels: newLevels });
                                        }}
                                        className="text-red-600 hover:text-red-800"
                                      >
                                        <Trash2 className="w-4 h-4" />
                                      </button>
                                    )}
                                  </div>
                                ))}
                              </div>
                              <button
                                onClick={() => {
                                  const newLevels = [...(editingItem?.levels || ['']), ''];
                                  setEditingItem({ ...editingItem, levels: newLevels });
                                }}
                                className="mt-2 text-blue-600 hover:text-blue-800 text-sm font-medium flex items-center gap-1"
                              >
                                <Plus className="w-4 h-4" />
                                Add Level
                              </button>
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-neutral-700 mb-2">Synonyms</label>
                              <input
                                type="text"
                                value={editingItem?.synonyms || ''}
                                onChange={(e) => setEditingItem({ ...editingItem, synonyms: e.target.value })}
                                className="w-full px-3 py-2 border border-neutral-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                placeholder="e.g., location hierarchy, geo structure"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-neutral-700 mb-2">Description</label>
                              <textarea
                                value={editingItem?.description || ''}
                                onChange={(e) => setEditingItem({ ...editingItem, description: e.target.value })}
                                rows={3}
                                className="w-full px-3 py-2 border border-neutral-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                                placeholder="Describe this hierarchy..."
                              />
                            </div>
                          </div>
                        )}

                        {/* Aggregate Formula Form */}
                        {sidePaneType === 'aggregateFormula' && (
                          <div className="space-y-4">
                            <div>
                              <label className="block text-sm font-medium text-neutral-700 mb-2">Formula Name</label>
                              <input
                                type="text"
                                value={editingItem?.name || ''}
                                onChange={(e) => setEditingItem({ ...editingItem, name: e.target.value })}
                                className="w-full px-3 py-2 border border-neutral-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                placeholder="e.g., Average Order Value"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-neutral-700 mb-2">Expression</label>
                              <textarea
                                value={editingItem?.expression || ''}
                                onChange={(e) => setEditingItem({ ...editingItem, expression: e.target.value })}
                                rows={4}
                                className="w-full px-3 py-2 border border-neutral-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none font-mono"
                                placeholder="e.g., SUM(Order Amount) / COUNT(DISTINCT Order ID)"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-neutral-700 mb-2">Format</label>
                              <input
                                type="text"
                                value={editingItem?.format || ''}
                                onChange={(e) => setEditingItem({ ...editingItem, format: e.target.value })}
                                className="w-full px-3 py-2 border border-neutral-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                placeholder="e.g., $0.00, 0,0, 0.0%"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-neutral-700 mb-2">Description</label>
                              <textarea
                                value={editingItem?.description || ''}
                                onChange={(e) => setEditingItem({ ...editingItem, description: e.target.value })}
                                rows={3}
                                className="w-full px-3 py-2 border border-neutral-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                                placeholder="Describe this formula..."
                              />
                            </div>
                          </div>
                        )}

                        {/* KPI Form */}
                        {sidePaneType === 'kpi' && (
                          <div className="space-y-4">
                            <div>
                              <label className="block text-sm font-medium text-neutral-700 mb-2">KPI Name</label>
                              <input
                                type="text"
                                value={editingItem?.name || ''}
                                onChange={(e) => setEditingItem({ ...editingItem, name: e.target.value })}
                                className="w-full px-3 py-2 border border-neutral-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                placeholder="e.g., Revenue Growth"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-neutral-700 mb-2">Expression</label>
                              <textarea
                                value={editingItem?.expression || ''}
                                onChange={(e) => setEditingItem({ ...editingItem, expression: e.target.value })}
                                rows={4}
                                className="w-full px-3 py-2 border border-neutral-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none font-mono"
                                placeholder="e.g., (SUM(Orders.Order Amount) - SUM(Orders.Order Amount, previous_period)) / SUM(Orders.Order Amount, previous_period)"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-neutral-700 mb-2">Tables Used</label>
                              <input
                                type="text"
                                value={(editingItem?.tables || []).join(', ')}
                                onChange={(e) => setEditingItem({ ...editingItem, tables: e.target.value.split(',').map((t: string) => t.trim()).filter(Boolean) })}
                                className="w-full px-3 py-2 border border-neutral-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                placeholder="e.g., Orders, Customers"
                              />
                              <p className="text-xs text-neutral-500 mt-1">Separate table names with commas</p>
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-neutral-700 mb-2">Sentiment</label>
                              <select
                                value={editingItem?.sentiment || 'neutral'}
                                onChange={(e) => setEditingItem({ ...editingItem, sentiment: e.target.value })}
                                className="w-full px-3 py-2 border border-neutral-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                              >
                                <option value="positive">Positive</option>
                                <option value="negative">Negative</option>
                                <option value="neutral">Neutral</option>
                              </select>
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-neutral-700 mb-2">Target</label>
                              <input
                                type="text"
                                value={editingItem?.target || ''}
                                onChange={(e) => setEditingItem({ ...editingItem, target: e.target.value })}
                                className="w-full px-3 py-2 border border-neutral-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                placeholder="e.g., 15%, $1M"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-neutral-700 mb-2">Description</label>
                              <textarea
                                value={editingItem?.description || ''}
                                onChange={(e) => setEditingItem({ ...editingItem, description: e.target.value })}
                                rows={3}
                                className="w-full px-3 py-2 border border-neutral-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                                placeholder="Describe this KPI..."
                              />
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="px-6 py-4 border-t border-neutral-300 flex gap-3">
                        <button
                          onClick={closeSidePane}
                          className="flex-1 px-4 py-2 border border-neutral-300 text-neutral-700 rounded hover:bg-neutral-50 transition-colors text-sm font-medium"
                        >
                          Cancel
                        </button>
                        <button
                          onClick={saveSidePaneItem}
                          className="flex-1 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors text-sm font-medium"
                        >
                          Save
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Metrics Tab */}
              {activeTab === 'metrics' && (
                <div className="flex flex-1 overflow-hidden relative">
                  <div className="flex-1 overflow-y-auto p-6">
                    <h3 className="text-lg font-medium text-neutral-900 mb-2">Metrics</h3>
                    <p className="text-sm text-neutral-600 mb-6">
                      Define aggregate formulas and KPIs that span across multiple tables
                    </p>

                    {/* Metrics Sub-tabs */}
                    <div className="border-b border-neutral-300 mb-6">
                      <div className="flex gap-4">
                        <button
                          onClick={() => setActiveMetricsTab('aggregate')}
                          className={`pb-2 text-sm font-medium border-b-2 transition-colors ${activeMetricsTab === 'aggregate'
                              ? 'border-blue-600 text-blue-600'
                              : 'border-transparent text-neutral-600 hover:text-neutral-900'
                            }`}
                        >
                          Aggregate Formulas
                        </button>
                        <button
                          onClick={() => setActiveMetricsTab('kpis')}
                          className={`pb-2 text-sm font-medium border-b-2 transition-colors ${activeMetricsTab === 'kpis'
                              ? 'border-blue-600 text-blue-600'
                              : 'border-transparent text-neutral-600 hover:text-neutral-900'
                            }`}
                        >
                          KPIs (Multi-Table)
                        </button>
                      </div>
                    </div>

                    {/* Aggregate Formulas Content */}
                    {activeMetricsTab === 'aggregate' && (
                      <div>
                        <div className="flex items-center justify-between mb-4">
                          <div>
                            <h4 className="text-base font-medium text-neutral-900">Aggregate Formulas</h4>
                            <p className="text-xs text-neutral-500 mt-1">Complex calculations across your data</p>
                          </div>
                          <button
                            onClick={() => openSidePane('aggregateFormula')}
                            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition-colors text-sm font-medium flex items-center gap-2"
                          >
                            <Plus className="w-4 h-4" />
                            Add Aggregate Formula
                          </button>
                        </div>

                        {aggregateFormulas.length === 0 ? (
                          <div className="border border-neutral-300 rounded-lg p-8 text-center">
                            <p className="text-sm text-neutral-600">No aggregate formulas defined yet</p>
                          </div>
                        ) : (
                          <div className="space-y-3">
                            {aggregateFormulas.map((formula, index) => (
                              <div
                                key={formula.id}
                                className="border border-neutral-300 rounded-lg p-4 hover:bg-neutral-50 cursor-pointer transition-colors"
                                onClick={(e) => {
                                  console.log('Opening aggregate formula:', formula);
                                  openSidePane('aggregateFormula', formula, index);
                                }}
                                role="button"
                                tabIndex={0}
                              >
                                <div className="flex items-start justify-between mb-2">
                                  <div className="flex-1">
                                    <h5 className="text-sm font-medium text-neutral-900">{formula.name}</h5>
                                    {formula.format && (
                                      <span className="inline-flex items-center px-2 py-0.5 bg-neutral-100 text-neutral-700 rounded text-xs font-medium mt-1">
                                        Format: {formula.format}
                                      </span>
                                    )}
                                  </div>
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      deleteItem('aggregateFormula', index);
                                    }}
                                    className="text-red-600 hover:text-red-800 ml-4"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </div>
                                <p className="text-sm text-neutral-600 font-mono bg-neutral-50 px-2 py-1 rounded mb-2">{formula.expression}</p>
                                {formula.description && (
                                  <p className="text-xs text-neutral-500">{formula.description}</p>
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}

                    {/* KPIs Content */}
                    {activeMetricsTab === 'kpis' && (
                      <div>
                        <div className="flex items-center justify-between mb-4">
                          <div>
                            <h4 className="text-base font-medium text-neutral-900">KPIs (Multi-Table)</h4>
                            <p className="text-xs text-neutral-500 mt-1">Key performance indicators spanning multiple tables</p>
                          </div>
                          <button
                            onClick={() => openSidePane('kpi')}
                            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition-colors text-sm font-medium flex items-center gap-2"
                          >
                            <Plus className="w-4 h-4" />
                            Add KPI
                          </button>
                        </div>

                        {kpis.length === 0 ? (
                          <div className="border border-neutral-300 rounded-lg p-8 text-center">
                            <p className="text-sm text-neutral-600">No KPIs defined yet</p>
                          </div>
                        ) : (
                          <div className="space-y-3">
                            {kpis.map((kpi, index) => (
                              <div
                                key={kpi.id}
                                className="border border-neutral-300 rounded-lg p-4 hover:bg-neutral-50 cursor-pointer transition-colors"
                                onClick={() => openSidePane('kpi', kpi, index)}
                              >
                                <div className="flex items-start justify-between mb-2">
                                  <div className="flex-1">
                                    <div className="flex items-center gap-2 mb-1">
                                      <h5 className="text-sm font-medium text-neutral-900">{kpi.name}</h5>
                                      {kpi.sentiment === 'positive' ? (
                                        <TrendingUp className="w-4 h-4 text-green-600" />
                                      ) : kpi.sentiment === 'negative' ? (
                                        <TrendingDown className="w-4 h-4 text-red-600" />
                                      ) : (
                                        <Minus className="w-4 h-4 text-neutral-400" />
                                      )}
                                    </div>
                                    <div className="flex gap-2 mt-2">
                                      {kpi.tables.map((table, idx) => (
                                        <span key={idx} className="inline-flex items-center px-2 py-0.5 bg-blue-100 text-blue-800 rounded text-xs font-medium">
                                          {table}
                                        </span>
                                      ))}
                                      {kpi.target && (
                                        <span className="inline-flex items-center px-2 py-0.5 bg-green-100 text-green-800 rounded text-xs font-medium">
                                          Target: {kpi.target}
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      deleteItem('kpi', index);
                                    }}
                                    className="text-red-600 hover:text-red-800 ml-4"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </div>
                                <p className="text-sm text-neutral-600 font-mono bg-neutral-50 px-2 py-1 rounded mb-2">{kpi.expression}</p>
                                {kpi.description && (
                                  <p className="text-xs text-neutral-500">{kpi.description}</p>
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Side Pane for Metrics Tab */}
                  {sidePaneOpen && (sidePaneType === 'aggregateFormula' || sidePaneType === 'kpi') && (
                    <div className="fixed right-0 top-[60px] bottom-0 w-[400px] bg-white border-l border-neutral-300 shadow-lg flex flex-col z-50">
                      <div className="px-6 py-4 border-b border-neutral-300 flex items-center justify-between">
                        <h3 className="text-lg font-medium text-neutral-900">
                          {editingIndex >= 0 ? 'Edit' : 'Add'} {sidePaneType === 'aggregateFormula' ? 'Aggregate Formula' : 'KPI'}
                        </h3>
                        <button onClick={closeSidePane} className="text-neutral-500 hover:text-neutral-700">
                          <X className="w-5 h-5" />
                        </button>
                      </div>

                      <div className="flex-1 overflow-y-auto p-6">
                        {/* Aggregate Formula Form */}
                        {sidePaneType === 'aggregateFormula' && (
                          <div className="space-y-4">
                            <div>
                              <label className="block text-sm font-medium text-neutral-700 mb-2">Formula Name</label>
                              <input
                                type="text"
                                value={editingItem?.name || ''}
                                onChange={(e) => setEditingItem({ ...editingItem, name: e.target.value })}
                                className="w-full px-3 py-2 border border-neutral-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                placeholder="e.g., Average Order Value"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-neutral-700 mb-2">Expression</label>
                              <textarea
                                value={editingItem?.expression || ''}
                                onChange={(e) => setEditingItem({ ...editingItem, expression: e.target.value })}
                                rows={4}
                                className="w-full px-3 py-2 border border-neutral-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none font-mono"
                                placeholder="e.g., SUM(Order Amount) / COUNT(DISTINCT Order ID)"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-neutral-700 mb-2">Synonyms</label>
                              <input
                                type="text"
                                value={editingItem?.synonyms || ''}
                                onChange={(e) => setEditingItem({ ...editingItem, synonyms: e.target.value })}
                                className="w-full px-3 py-2 border border-neutral-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                placeholder="e.g., avg order, average sale, mean order"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-neutral-700 mb-2">Format</label>
                              <input
                                type="text"
                                value={editingItem?.format || ''}
                                onChange={(e) => setEditingItem({ ...editingItem, format: e.target.value })}
                                className="w-full px-3 py-2 border border-neutral-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                placeholder="e.g., $0.00, 0,0, 0.0%"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-neutral-700 mb-2">Description</label>
                              <textarea
                                value={editingItem?.description || ''}
                                onChange={(e) => setEditingItem({ ...editingItem, description: e.target.value })}
                                rows={3}
                                className="w-full px-3 py-2 border border-neutral-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                                placeholder="Describe this formula..."
                              />
                            </div>
                          </div>
                        )}

                        {/* KPI Form */}
                        {sidePaneType === 'kpi' && (
                          <div className="space-y-4">
                            <div>
                              <label className="block text-sm font-medium text-neutral-700 mb-2">KPI Name</label>
                              <input
                                type="text"
                                value={editingItem?.name || ''}
                                onChange={(e) => setEditingItem({ ...editingItem, name: e.target.value })}
                                className="w-full px-3 py-2 border border-neutral-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                placeholder="e.g., Revenue Growth"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-neutral-700 mb-2">Expression</label>
                              <textarea
                                value={editingItem?.expression || ''}
                                onChange={(e) => setEditingItem({ ...editingItem, expression: e.target.value })}
                                rows={4}
                                className="w-full px-3 py-2 border border-neutral-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none font-mono"
                                placeholder="e.g., (SUM(Orders.Order Amount) - SUM(Orders.Order Amount, previous_period)) / SUM(Orders.Order Amount, previous_period)"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-neutral-700 mb-2">Synonyms</label>
                              <input
                                type="text"
                                value={editingItem?.synonyms || ''}
                                onChange={(e) => setEditingItem({ ...editingItem, synonyms: e.target.value })}
                                className="w-full px-3 py-2 border border-neutral-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                placeholder="e.g., growth rate, revenue increase, sales growth"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-neutral-700 mb-2">Tables Used</label>
                              <input
                                type="text"
                                value={(editingItem?.tables || []).join(', ')}
                                onChange={(e) => setEditingItem({ ...editingItem, tables: e.target.value.split(',').map((t: string) => t.trim()).filter(Boolean) })}
                                className="w-full px-3 py-2 border border-neutral-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                placeholder="e.g., Orders, Customers"
                              />
                              <p className="text-xs text-neutral-500 mt-1">Separate table names with commas</p>
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-neutral-700 mb-2">Sentiment</label>
                              <select
                                value={editingItem?.sentiment || 'neutral'}
                                onChange={(e) => setEditingItem({ ...editingItem, sentiment: e.target.value })}
                                className="w-full px-3 py-2 border border-neutral-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                              >
                                <option value="positive">Positive</option>
                                <option value="negative">Negative</option>
                                <option value="neutral">Neutral</option>
                              </select>
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-neutral-700 mb-2">Target</label>
                              <input
                                type="text"
                                value={editingItem?.target || ''}
                                onChange={(e) => setEditingItem({ ...editingItem, target: e.target.value })}
                                className="w-full px-3 py-2 border border-neutral-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                placeholder="e.g., 15%, $1M"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-neutral-700 mb-2">Description</label>
                              <textarea
                                value={editingItem?.description || ''}
                                onChange={(e) => setEditingItem({ ...editingItem, description: e.target.value })}
                                rows={3}
                                className="w-full px-3 py-2 border border-neutral-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                                placeholder="Describe this KPI..."
                              />
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="px-6 py-4 border-t border-neutral-300 flex gap-3">
                        <button
                          onClick={closeSidePane}
                          className="flex-1 bg-white text-neutral-700 border border-neutral-300 px-4 py-2 rounded hover:bg-neutral-50 transition-colors text-sm font-medium"
                        >
                          Cancel
                        </button>
                        <button
                          onClick={saveSidePaneItem}
                          className="flex-1 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition-colors text-sm font-medium"
                        >
                          Save
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
