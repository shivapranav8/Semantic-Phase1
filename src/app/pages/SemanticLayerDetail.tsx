import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router';
import { ArrowLeft, Save, Plus, Trash2, Search, Edit2, TrendingUp, TrendingDown, Minus, X, Upload, File, Sparkles, Wand2, Check, Zap, ChevronRight, Send, Hash, Type, Calendar, ToggleLeft, Clock, ChevronDown } from 'lucide-react';
import { TopBar } from '../components/TopBar';
import { Sidebar } from '../components/Sidebar';
import { useSemanticLayer } from '../context/SemanticLayerContext';

export default function SemanticLayerDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { getSemanticLayer, updateSemanticLayer } = useSemanticLayer();
  const [activeTab, setActiveTab] = useState<'overview' | 'general' | 'relationships' | 'questions' | 'tables' | 'metrics' | 'glossary'>('overview');
  const [activeAttributeTab, setActiveAttributeTab] = useState<'entities' | 'dimensions' | 'measures' | 'filters' | 'time' | 'formulas' | 'aggregate'>('entities');
  const [activeMetricsTab, setActiveMetricsTab] = useState<'aggregate' | 'kpis'>('aggregate');

  const layer = getSemanticLayer(id || '');

  const [generalInstruction, setGeneralInstruction] = useState(layer?.generalInstruction || '');
  const [useSampleData, setUseSampleData] = useState(false);
  const [uploadedPDFs, setUploadedPDFs] = useState<File[]>([]);
  const [sampleQuestions, setSampleQuestions] = useState(layer?.sampleQuestions || []);
  const [newQuestion, setNewQuestion] = useState('');
  const [questionType, setQuestionType] = useState<'query' | 'report'>('query');
  const [questionContent, setQuestionContent] = useState('');

  const availableReports = [
    { id: 'rep_revenue_summary', name: 'Revenue Summary' },
    { id: 'rep_sales_by_region', name: 'Sales by Region' },
    { id: 'rep_customer_acquisition', name: 'Customer Acquisition' },
    { id: 'rep_churn_analysis', name: 'Churn Analysis' },
    { id: 'rep_top_accounts', name: 'Top Accounts by Revenue' },
    { id: 'rep_open_opportunities', name: 'Open Opportunities Pipeline' },
    { id: 'rep_support_tickets', name: 'Support Tickets by Status' },
    { id: 'rep_agent_performance', name: 'Agent Performance' },
    { id: 'rep_invoice_aging', name: 'Invoice Aging Report' },
    { id: 'rep_payment_collection', name: 'Payment Collection Rate' },
  ];
  const [dialectConfig, setDialectConfig] = useState({ dialect: 'standard' });
  const [viewDomain, setViewDomain] = useState('');
  const [primaryAudience, setPrimaryAudience] = useState('');
  const [businessDescription, setBusinessDescription] = useState('');
  const [viewDomainTags, setViewDomainTags] = useState('Sales, Operations');
  const [glossaryTerms, setGlossaryTerms] = useState([
    { id: 'new_customer', term: 'New Customer', definition: 'Customer with first order placed within the current reporting period', sql: '' },
    { id: 'active_customer', term: 'Active Customer', definition: 'Customer who has placed at least one order in the last 90 days', sql: 'COUNT(Orders.order_id WHERE order_date >= DATEADD(day, -90, TODAY())) > 0' }
  ]);
  const [newGlossaryTerm, setNewGlossaryTerm] = useState('');
  const [newGlossaryDefinition, setNewGlossaryDefinition] = useState('');
  const [newGlossarySql, setNewGlossarySql] = useState('');

  const [entities, setEntities] = useState([
    {
      id: 'order_id',
      columnName: 'Order ID',
      keyType: 'primary',
      dataType: 'INTEGER',
      synonyms: 'order number, order identifier',
      description: 'Unique identifier for each order'
    },
    {
      id: 'email_id',
      columnName: 'Email ID',
      keyType: 'unique',
      dataType: 'STRING',
      synonyms: 'email address, email',
      description: 'Unique email address'
    }
  ]);
  const [dimensions, setDimensions] = useState(layer?.dimensions || []);
  const [measures, setMeasures] = useState(layer?.measures || []);

  // Time Dimensions state
  const [timeDimensions, setTimeDimensions] = useState([
    {
      id: 'order_placed_date',
      columnName: 'Order Placed Date',
      timeGranularity: 'Day',
      synonyms: 'order date, purchase date, transaction date',
      description: 'Date when the order was placed'
    }
  ]);

  // Side pane state
  const [sidePaneOpen, setSidePaneOpen] = useState(false);
  const [sidePaneType, setSidePaneType] = useState<'entity' | 'dimension' | 'measure' | 'formula' | 'hierarchy' | 'aggregateFormula' | 'kpi' | 'relationship' | 'timeDimension' | null>(null);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [editingIndex, setEditingIndex] = useState<number>(-1);
  const [exprValidation, setExprValidation] = useState<{ valid: boolean; message: string } | null>(null);
  const [questionSqlValidation, setQuestionSqlValidation] = useState<{ valid: boolean; message: string } | null>(null);
  const [glossarySqlValidation, setGlossarySqlValidation] = useState<{ valid: boolean; message: string } | null>(null);

  // Question side pane state
  const [questionSidePaneOpen, setQuestionSidePaneOpen] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState<any>(null);
  const [editingQuestionIndex, setEditingQuestionIndex] = useState<number>(-1);

  // Glossary side pane state
  const [glossarySidePaneOpen, setGlossarySidePaneOpen] = useState(false);
  const [editingGlossaryTerm, setEditingGlossaryTerm] = useState<any>(null);
  const [editingGlossaryIndex, setEditingGlossaryIndex] = useState<number>(-1);

  // Relationship state
  const [relationships, setRelationships] = useState(layer?.relationships || []);
  const [relationshipStep, setRelationshipStep] = useState(1);
  const [selectedLookup, setSelectedLookup] = useState<any>(null);
  const [availablePaths, setAvailablePaths] = useState<any[]>([]);
  const [selectedPath, setSelectedPath] = useState<string>('');

  // Metrics state
  const [aggregateFormulas, setAggregateFormulas] = useState([
    {
      id: 'avg_order_value',
      name: 'Average Order Value',
      expression: 'SUM(Order Amount) / COUNT(DISTINCT Order ID)',
      description: 'Average value per order',
      format: '$0.00',
      sentiment: 'positive',
      type: 'ratio'
    },
    {
      id: 'total_customers',
      name: 'Total Customers',
      expression: 'COUNT(DISTINCT Customer ID)',
      description: 'Total number of unique customers',
      format: '0,0',
      sentiment: 'neutral',
      type: 'simple'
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
  const [editingTableName, setEditingTableName] = useState(false);
  const [tableNameDraft, setTableNameDraft] = useState('');
  const [tables, setTables] = useState([
    {
      id: 'orders',
      name: 'Orders',
      physicalTable: 'public.tbl_orders_v3',
      dataSource: 'Sales DB',
      columns: [
        { name: 'order_id', type: 'INTEGER' },
        { name: 'customer_id', type: 'INTEGER' },
        { name: 'order_date', type: 'DATE' },
        { name: 'order_status', type: 'STRING' },
        { name: 'total_amount', type: 'DECIMAL' },
        { name: 'shipping_address', type: 'STRING' },
        { name: 'payment_method', type: 'STRING' },
        { name: 'discount_amount', type: 'DECIMAL' },
        { name: 'created_at', type: 'DATETIME' },
        { name: 'updated_at', type: 'DATETIME' },
      ],
      primaryKey: 'order_id',
      uniqueKey: '',
      grain: 'One row per placed order',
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
      dataSource: 'CRM DB',
      columns: [
        { name: 'customer_id', type: 'INTEGER' },
        { name: 'first_name', type: 'STRING' },
        { name: 'last_name', type: 'STRING' },
        { name: 'email', type: 'STRING' },
        { name: 'phone', type: 'STRING' },
        { name: 'signup_date', type: 'DATE' },
        { name: 'country', type: 'STRING' },
        { name: 'city', type: 'STRING' },
        { name: 'segment', type: 'STRING' },
        { name: 'lifetime_value', type: 'DECIMAL' },
      ],
      primaryKey: 'customer_id',
      uniqueKey: 'email',
      grain: 'One row per registered customer',
      description: '',
      dimensions: [],
      measures: [],
      formulas: [],
      hierarchies: []
    },
    {
      id: 'products',
      name: 'Products',
      physicalTable: 'public.tbl_products',
      dataSource: 'Inventory DB',
      columns: [
        { name: 'product_id', type: 'INTEGER' },
        { name: 'product_name', type: 'STRING' },
        { name: 'category', type: 'STRING' },
        { name: 'subcategory', type: 'STRING' },
        { name: 'price', type: 'DECIMAL' },
        { name: 'cost', type: 'DECIMAL' },
        { name: 'sku', type: 'STRING' },
        { name: 'stock_quantity', type: 'INTEGER' },
        { name: 'brand', type: 'STRING' },
        { name: 'is_active', type: 'BOOLEAN' },
      ],
      primaryKey: 'product_id',
      uniqueKey: 'sku',
      grain: 'One row per product SKU',
      description: '',
      dimensions: [],
      measures: [],
      formulas: [],
      hierarchies: []
    },
    {
      id: 'cities',
      name: 'Cities',
      physicalTable: 'public.tbl_cities',
      dataSource: 'Reference DB',
      columns: [
        { name: 'city_id', type: 'INTEGER' },
        { name: 'city_name', type: 'STRING' },
        { name: 'state', type: 'STRING' },
        { name: 'country', type: 'STRING' },
        { name: 'region', type: 'STRING' },
        { name: 'population', type: 'INTEGER' },
        { name: 'timezone', type: 'STRING' },
        { name: 'latitude', type: 'DECIMAL' },
        { name: 'longitude', type: 'DECIMAL' },
        { name: 'is_metro', type: 'BOOLEAN' },
      ],
      primaryKey: 'city_id',
      uniqueKey: '',
      grain: 'One row per city',
      description: '',
      dimensions: [],
      measures: [],
      formulas: [],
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

  // ─── Right Panel ───────────────────────────────────────────────────────────
  const [rightPanelMode, setRightPanelMode] = useState<'yaml' | 'chat'>('yaml');
  const [rightPanelCollapsed, setRightPanelCollapsed] = useState(false);
  const [yamlContent, setYamlContent] = useState('');
  const [yamlError, setYamlError] = useState<string | null>(null);
  const [yamlUserEditing, setYamlUserEditing] = useState(false);
  const [chatMessages, setChatMessages] = useState<Array<{role: 'user' | 'assistant'; content: string}>>([
    { role: 'assistant', content: 'Hi! Ask me anything about this semantic view — I can help you test queries and explore the data model.' }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [synonymInput, setSynonymInput] = useState('');
  const [columnDropdownOpen, setColumnDropdownOpen] = useState(false);
  const [collapsedRelDataSources, setCollapsedRelDataSources] = useState<Set<string>>(new Set());
  const [collapsedRelTables, setCollapsedRelTables] = useState<Set<string>>(new Set());
  const [isCustomLookup, setIsCustomLookup] = useState(false);

  // ─── YAML Serialization ────────────────────────────────────────────────────
  useEffect(() => {
    if (yamlUserEditing) return;
    const config = {
      generalInstruction,
      dialect: dialectConfig.dialect,
      viewDomain,
      primaryAudience,
      businessDescription,
      entities,
      dimensions,
      measures,
      timeDimensions,
      aggregateFormulas,
      kpis,
      relationships,
      glossaryTerms,
      sampleQuestions,
    };
    import('yaml').then(({ stringify }) => setYamlContent(stringify(config)));
  }, [entities, dimensions, measures, timeDimensions, aggregateFormulas, kpis,
      relationships, glossaryTerms, sampleQuestions, generalInstruction,
      dialectConfig, viewDomain, primaryAudience, businessDescription, yamlUserEditing]);

  const handleYamlChange = (value: string) => {
    setYamlContent(value);
    setYamlUserEditing(true);
    import('yaml').then(({ parse }) => {
      try {
        const parsed = parse(value) as any;
        if (!parsed || typeof parsed !== 'object') return;
        if (parsed.entities) setEntities(parsed.entities);
        if (parsed.dimensions) setDimensions(parsed.dimensions);
        if (parsed.measures) setMeasures(parsed.measures);
        if (parsed.timeDimensions) setTimeDimensions(parsed.timeDimensions);
        if (parsed.aggregateFormulas) setAggregateFormulas(parsed.aggregateFormulas);
        if (parsed.kpis) setKpis(parsed.kpis);
        if (parsed.relationships) setRelationships(parsed.relationships);
        if (parsed.glossaryTerms) setGlossaryTerms(parsed.glossaryTerms);
        if (parsed.sampleQuestions) setSampleQuestions(parsed.sampleQuestions);
        if (parsed.generalInstruction !== undefined) setGeneralInstruction(parsed.generalInstruction);
        if (parsed.viewDomain !== undefined) setViewDomain(parsed.viewDomain);
        if (parsed.primaryAudience !== undefined) setPrimaryAudience(parsed.primaryAudience);
        if (parsed.businessDescription !== undefined) setBusinessDescription(parsed.businessDescription);
        if (parsed.dialect) {
          setDialectConfig(prev => ({ ...prev, dialect: parsed.dialect }));
        }
        setYamlError(null);
      } catch (e: any) {
        setYamlError(e.message);
      }
    });
  };

  const handleYamlBlur = () => setYamlUserEditing(false);

  // ─── Mock Chat ─────────────────────────────────────────────────────────────
  const mockChatResponses = (question: string): string => {
    const q = question.toLowerCase();
    const entityList = entities.map((e: any) => e.columnName).join(', ');
    const measureList = measures.map((m: any) => m.name || m.columnName).join(', ');
    if (q.includes('count') || q.includes('how many')) {
      return `Based on the semantic layer, I'd translate this to a COUNT query on the relevant entity. Available entities: ${entityList || 'none defined yet'}.`;
    }
    if (q.includes('total') || q.includes('sum') || q.includes('revenue')) {
      return `This looks like an aggregation query. Measures available: ${measureList || 'none defined yet'}. I'd use SUM() on the relevant measure column.`;
    }
    if (q.includes('dimension') || q.includes('group by') || q.includes('by ')) {
      return `For grouping, I'd use the dimensions defined in the semantic layer. Tip: check the General tab for all available dimensions.`;
    }
    return `Understood! Based on the semantic layer configuration with ${entities.length} entit${entities.length === 1 ? 'y' : 'ies'}, ${measures.length} measure${measures.length === 1 ? '' : 's'}, and ${dimensions.length} dimension${dimensions.length === 1 ? '' : 's'}, I'd construct the appropriate query. Try asking about a specific metric or dimension.`;
  };

  const getColIcon = (type: string) => {
    switch (type) {
      case 'DATE': return <Calendar className="w-3.5 h-3.5 text-orange-500 flex-shrink-0" />;
      case 'DATETIME': return <Clock className="w-3.5 h-3.5 text-orange-400 flex-shrink-0" />;
      case 'BOOLEAN': return <ToggleLeft className="w-3.5 h-3.5 text-green-500 flex-shrink-0" />;
      case 'DECIMAL': return <Hash className="w-3.5 h-3.5 text-purple-500 flex-shrink-0" />;
      case 'INTEGER': return <Hash className="w-3.5 h-3.5 text-blue-500 flex-shrink-0" />;
      default: return <Type className="w-3.5 h-3.5 text-neutral-400 flex-shrink-0" />;
    }
  };

  const handleChatSend = () => {
    if (!chatInput.trim()) return;
    const userMsg = { role: 'user' as const, content: chatInput.trim() };
    const assistantMsg = { role: 'assistant' as const, content: mockChatResponses(chatInput.trim()) };
    setChatMessages(prev => [...prev, userMsg, assistantMsg]);
    setChatInput('');
  };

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
        content: questionContent,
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

  const handlePDFUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files) {
      const pdfFiles = Array.from(files).filter(file => file.type === 'application/pdf');
      setUploadedPDFs(prev => [...prev, ...pdfFiles]);
    }
  };

  const handleRemovePDF = (index: number) => {
    setUploadedPDFs(prev => prev.filter((_, i) => i !== index));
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

  const openSidePane = (type: 'entity' | 'dimension' | 'measure' | 'formula' | 'hierarchy' | 'aggregateFormula' | 'kpi' | 'relationship' | 'timeDimension', item: any = null, index: number = -1) => {
    setSidePaneType(type);
    if (type === 'relationship') {
      setRelationshipStep(1);
      setSelectedLookup(null);
      setEditingItem({ description: '', synonym: '', cardinality: 'one-to-many', joinType: 'left_outer' });
    } else {
      setEditingItem(item || getDefaultItem(type));
    }
    setEditingIndex(index);
    setSidePaneOpen(true);
  };

  const closeSidePane = () => {
    setSidePaneOpen(false);
    setSidePaneType(null);
    setEditingItem(null);
    setEditingIndex(-1);
    setRelationshipStep(1);
    setSelectedLookup(null);
    setIsCustomLookup(false);
    setExprValidation(null);
  };

  const validateExpression = (expr: string, type: string): { valid: boolean; message: string } => {
    if (!expr.trim()) return { valid: false, message: 'Expression is required.' };
    const aggPattern = /\b(SUM|COUNT|AVG|AVERAGE|MAX|MIN|COUNT_DISTINCT|COUNTD|MEDIAN)\s*\(/i;
    const hasAgg = aggPattern.test(expr);
    const hasDivision = /\//.test(expr);
    const hasOperator = /[+\-*/]/.test(expr);
    switch (type) {
      case 'simple':
        return hasAgg
          ? { valid: true, message: '✓ Valid — uses an aggregation function.' }
          : { valid: false, message: 'Simple metrics require an aggregation: SUM(), COUNT(), AVG(), MAX(), MIN(), COUNT_DISTINCT()' };
      case 'ratio':
        return hasDivision
          ? { valid: true, message: '✓ Valid — numerator / denominator detected.' }
          : { valid: false, message: 'Ratio metrics require a division ( / ) between numerator and denominator.' };
      case 'derived':
        return hasOperator
          ? { valid: true, message: '✓ Valid — arithmetic across metrics detected.' }
          : { valid: false, message: 'Derived metrics should combine other metrics with arithmetic operators (+, -, *, /).' };
      case 'cumulative':
        return hasAgg
          ? { valid: true, message: '✓ Valid — uses an aggregation function.' }
          : { valid: false, message: 'Cumulative metrics require an aggregation: SUM(), COUNT(), AVG(), MAX(), MIN()' };
      default:
        return { valid: true, message: '' };
    }
  };

  const validateSql = (sql: string): { valid: boolean; message: string } => {
    if (!sql.trim()) return { valid: false, message: 'Expression cannot be empty.' };
    if (/^\s*SELECT\b/i.test(sql.trim())) {
      return { valid: false, message: '✗ Use an expression only — full SELECT statements are not supported here.' };
    }
    const hasSyntaxError = /[;]/.test(sql);
    if (hasSyntaxError) return { valid: false, message: '✗ Remove statement terminators (semicolons) from expressions.' };
    return { valid: true, message: '✓ Expression looks valid.' };
  };

  // Suggested lookups based on actual tables
  const getSuggestedLookups = () => [
    { id: 'lk_1', from: 'Orders', to: 'Customers', fromTable: 'Orders', toTable: 'Customers', fromColumn: 'customer_id', toColumn: 'customer_id' },
    { id: 'lk_2', from: 'Orders', to: 'Products', fromTable: 'Orders', toTable: 'Products', fromColumn: 'order_id', toColumn: 'product_id' },
    { id: 'lk_3', from: 'Customers', to: 'Cities', fromTable: 'Customers', toTable: 'Cities', fromColumn: 'city', toColumn: 'city_name' },
    { id: 'lk_4', from: 'Customers', to: 'Cities', fromTable: 'Customers', toTable: 'Cities', fromColumn: 'country', toColumn: 'country' },
    { id: 'lk_5', from: 'Products', to: 'Orders', fromTable: 'Products', toTable: 'Orders', fromColumn: 'product_id', toColumn: 'order_id' },
    { id: 'lk_6', from: 'Cities', to: 'Customers', fromTable: 'Cities', toTable: 'Customers', fromColumn: 'city_name', toColumn: 'city' },
  ];

  // Generate multiple possible paths for a selected lookup
  const getAvailablePathsForLookup = (lookup: any) => {
    const paths = [];

    // Sample paths for demonstration
    // Path 1: Direct connection
    paths.push({
      id: 'path_1',
      label: `Direct: ${lookup.fromTable}.${lookup.fromColumn} → ${lookup.toTable}.${lookup.toColumn}`,
      type: 'direct',
      fromTable: lookup.fromTable,
      toTable: lookup.toTable,
      fromColumn: lookup.fromColumn,
      toColumn: lookup.toColumn,
      intermediateSteps: []
    });

    // Path 2: Alternative column (if tables are the same base)
    if (lookup.fromTable === 'Accounts' && lookup.toTable === 'Opportunities') {
      paths.push({
        id: 'path_2',
        label: `Alternative: ${lookup.fromTable}.OwnerID → ${lookup.toTable}.OwnerID`,
        type: 'alternative',
        fromTable: lookup.fromTable,
        toTable: lookup.toTable,
        fromColumn: 'OwnerID',
        toColumn: 'OwnerID',
        intermediateSteps: []
      });
    }

    // Path 3: Through intermediate table
    if (lookup.fromTable === 'Accounts' && lookup.toTable === 'Opportunities') {
      paths.push({
        id: 'path_3',
        label: `Via Contacts: ${lookup.fromTable}.AccountID → Contacts.AccountID → Contacts.OpportunityID → ${lookup.toTable}.OpportunityID`,
        type: 'indirect',
        fromTable: lookup.fromTable,
        toTable: lookup.toTable,
        fromColumn: lookup.fromColumn,
        toColumn: lookup.toColumn,
        intermediateSteps: [
          { table: 'Contacts', fromColumn: 'AccountID', toColumn: 'OpportunityID' }
        ]
      });
    }

    if (lookup.fromTable === 'Opportunities' && lookup.toTable === 'OpportunityLineItems') {
      paths.push({
        id: 'path_2',
        label: `Alternative: ${lookup.fromTable}.OpportunityNumber → ${lookup.toTable}.OpportunityNumber`,
        type: 'alternative',
        fromTable: lookup.fromTable,
        toTable: lookup.toTable,
        fromColumn: 'OpportunityNumber',
        toColumn: 'OpportunityNumber',
        intermediateSteps: []
      });
    }

    if (lookup.fromTable === 'Contacts' && lookup.toTable === 'Accounts') {
      paths.push({
        id: 'path_2',
        label: `Alternative: ${lookup.fromTable}.Email → ${lookup.toTable}.PrimaryContactEmail`,
        type: 'alternative',
        fromTable: lookup.fromTable,
        toTable: lookup.toTable,
        fromColumn: 'Email',
        toColumn: 'PrimaryContactEmail',
        intermediateSteps: []
      });
    }

    if (lookup.fromTable === 'Invoices' && lookup.toTable === 'Customers') {
      paths.push({
        id: 'path_2',
        label: `Alternative: ${lookup.fromTable}.CustomerEmail → ${lookup.toTable}.Email`,
        type: 'alternative',
        fromTable: lookup.fromTable,
        toTable: lookup.toTable,
        fromColumn: 'CustomerEmail',
        toColumn: 'Email',
        intermediateSteps: []
      });
      paths.push({
        id: 'path_3',
        label: `Via Orders: ${lookup.fromTable}.OrderID → Orders.OrderID → Orders.CustomerID → ${lookup.toTable}.CustomerID`,
        type: 'indirect',
        fromTable: lookup.fromTable,
        toTable: lookup.toTable,
        fromColumn: 'OrderID',
        toColumn: 'CustomerID',
        intermediateSteps: [
          { table: 'Orders', fromColumn: 'OrderID', toColumn: 'CustomerID' }
        ]
      });
    }

    return paths;
  };

  const getDefaultItem = (type: string) => {
    switch (type) {
      case 'entity':
        return { columnName: '', keyType: 'primary', dataType: 'INTEGER', synonyms: '', description: '' };
      case 'dimension':
        return { columnName: '', dataType: 'STRING', synonyms: '', description: '', isEnum: false, nullBehavior: '', units: '', keyType: 'none', compositeKeyGroup: '', isHidden: false, minValue: '', maxValue: '', nullRate: '', distinctCount: '' };
      case 'measure':
        return { columnName: '', dataType: 'DECIMAL', synonyms: '', description: '', units: '', isHidden: false, minValue: '', maxValue: '', nullRate: '' };
      case 'timeDimension':
        return { columnName: '', timeGranularity: 'Day', synonyms: '', description: '', format: '' };
      case 'formula':
        return { name: '', expression: '', sentiment: 'neutral', goalTarget: '', goalDirection: 'higher_is_better', description: '' };
      case 'hierarchy':
        return { name: '', levels: [''] };
      case 'aggregateFormula':
        return { name: '', expression: '', description: '', format: '', sentiment: 'neutral', type: 'simple', isNonAdditive: false, nonAdditiveDimensions: '' };
      case 'kpi':
        return { name: '', expression: '', tables: [], sentiment: 'neutral', target: '', description: '' };
      default:
        return {};
    }
  };

  const saveSidePaneItem = () => {
    if (!sidePaneType) return;

    // Handle relationship
    if (sidePaneType === 'relationship') {
      const ft = editingItem?.customFromTable || '';
      const tt = editingItem?.customToTable || '';
      const fc = editingItem?.customFromColumn || '';
      const tc = editingItem?.customToColumn || '';
      if (ft && tt && fc && tc) {
        setRelationships([...relationships, {
          id: Date.now().toString(),
          from: ft, to: tt,
          fromTable: ft, toTable: tt,
          fromColumn: fc, toColumn: tc,
          description: editingItem.description,
          synonym: editingItem.synonym,
          cardinality: editingItem.cardinality,
          joinType: editingItem.joinType || 'left_outer',
        }]);
      }
      closeSidePane();
      return;
    }

    // Handle entities
    if (sidePaneType === 'entity') {
      if (editingIndex >= 0) {
        const updated = [...entities];
        updated[editingIndex] = editingItem;
        setEntities(updated);
      } else {
        setEntities([...entities, { ...editingItem, id: Date.now().toString() }]);
      }
      closeSidePane();
      return;
    }

    // Handle time dimensions
    if (sidePaneType === 'timeDimension') {
      if (editingIndex >= 0) {
        const updated = [...timeDimensions];
        updated[editingIndex] = editingItem;
        setTimeDimensions(updated);
      } else {
        setTimeDimensions([...timeDimensions, { ...editingItem, id: Date.now().toString() }]);
      }
      closeSidePane();
      return;
    }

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

    // Handle time dimensions
    if (type === 'timeDimension') {
      setTimeDimensions(timeDimensions.filter((_, i) => i !== index));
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
        } else if (type === 'hierarchy') {
          updatedTable.hierarchies = updatedTable.hierarchies.filter((_, i) => i !== index);
        }

        return updatedTable;
      }
      return t;
    });

    setTables(updatedTables);
  };

  // ─── AI Copilot ────────────────────────────────────────────────────────────
  const [aiHelperOpen, setAiHelperOpen] = useState(false);
  const [activeMetricsSubTab, setActiveMetricsSubTab] = useState<'typed' | 'aggregate' | 'kpis'>('typed');
  const [aiSuggestions, setAiSuggestions] = useState<Array<{
    id: string; type: string; title: string; description: string; action: string;
    status: 'pending' | 'accepted' | 'rejected'; details?: any;
  }>>([
    // Side-pane form-fill suggestions
    { id: 'sug_1', type: 'measure', title: 'Order Amount — auto configure', description: 'Detected monetary column. Suggest SUM aggregation with expr.', action: 'Set agg=sum, expr=order_amount', status: 'pending', details: { agg: 'sum', expr: 'order_amount', synonyms: 'total, amount, price', description: 'Total monetary value of the order' } },
    { id: 'sug_2', type: 'dimension', title: 'Order Status — add sample values', description: 'Categorical column detected. Add sample values for AI grounding.', action: 'Set sampleValues=Completed,Pending,Cancelled', status: 'pending', details: { expr: 'order_status', sampleValues: 'Completed, Pending, Cancelled', synonyms: 'status, order state', description: 'Current status of the order' } },
    { id: 'sug_3', type: 'time', title: 'Order Date — mark as partition', description: 'Date column should be marked as partition dimension.', action: 'Set expr=order_date, isPartition=true', status: 'pending', details: { expr: 'order_date', isPartition: true, synonyms: 'purchase date, transaction date', description: 'Date when the order was placed' } },
    { id: 'sug_4', type: 'entity', title: 'Customer ID — foreign key entity', description: 'Column looks like a foreign key referencing the Customers table.', action: 'Create entity keyType=foreign, expr=customer_id', status: 'pending', details: { keyType: 'foreign', expr: 'customer_id', synonyms: 'customer, client', description: 'Foreign key linking order to the customer' } },
    // Metrics suggestions
    { id: 'sug_metric_1', type: 'metric', title: 'Total Revenue — Simple metric', description: 'Create a simple metric for order_amount with SUM aggregation.', action: 'metric type=simple, measure=order_amount', status: 'pending', details: { _target: 'aggregateFormula', id: 'ai_agg_rev', name: 'Total Revenue', expression: 'SUM(Order Amount)', format: '$0,0', sentiment: 'positive', type: 'simple', description: 'Total revenue from all orders', goal: '' } },
    { id: 'sug_metric_2', type: 'metric', title: 'Avg Order Value — Derived metric', description: 'Derived: total_revenue / order_count.', action: 'metric type=derived, expr=total_revenue/order_count', status: 'pending', details: { _target: 'aggregateFormula', id: 'ai_agg_aov', name: 'Average Order Value', expression: 'SUM(Order Amount) / COUNT(DISTINCT Order ID)', format: '$0.00', sentiment: 'positive', type: 'derived', description: 'Average revenue per order', goal: '' } },
    { id: 'sug_metric_3', type: 'metric', title: 'Revenue Growth KPI', description: 'Multi-table KPI comparing revenue period over period.', action: 'KPI: revenue YoY growth > 15%', status: 'pending', details: { _target: 'kpi', id: 'ai_kpi_growth', name: 'Revenue Growth', expression: '(SUM(Orders.Order Amount) - LAG(SUM(Orders.Order Amount), 1, 0)) / LAG(SUM(Orders.Order Amount), 1, 1)', tables: ['Orders'], sentiment: 'positive', target: '15%', description: 'Year-over-year revenue growth' } },
    // Questions suggestions
    { id: 'sug_q1', type: 'question', title: 'Total revenue this quarter?', description: 'Common business question answered by the Orders model.', action: 'Add question of type=query', status: 'pending', details: { _target: 'question', question: 'What is the total revenue this quarter?', type: 'query', content: "SELECT SUM(order_amount) FROM orders WHERE order_date >= DATE_TRUNC('quarter', CURRENT_DATE)" } },
    { id: 'sug_q2', type: 'question', title: 'Which regions have the highest sales?', description: 'Segmentation question useful for business analysts.', action: 'Add question of type=query', status: 'pending', details: { _target: 'question', question: 'Which regions have the highest sales?', type: 'query', content: 'SELECT region, SUM(order_amount) FROM orders GROUP BY region ORDER BY 2 DESC' } },
    // Glossary suggestions
    { id: 'sug_g1', type: 'glossary', title: 'New Customer', description: 'Customer who placed their first order in the current reporting period.', action: 'Add glossary term', status: 'pending', details: { _target: 'glossary', id: 'ai_g_new_customer', term: 'New Customer', definition: 'Customer with first order placed within the current reporting period', sql: '' } },
    { id: 'sug_g2', type: 'glossary', title: 'Active Customer', description: 'Customer who placed at least one order in the last 90 days.', action: 'Add glossary term', status: 'pending', details: { _target: 'glossary', id: 'ai_g_active_customer', term: 'Active Customer', definition: 'Customer who has placed at least one order in the last 90 days', sql: 'COUNT(order_id WHERE order_date >= DATEADD(day,-90,TODAY())) > 0' } },
    // Relationship suggestions
    { id: 'sug_rel_1', type: 'relationship', title: 'Orders → Customers (many-to-one)', description: 'Each order belongs to one customer. Join on customer_id.', action: 'Add LEFT OUTER join: Orders.customer_id → Customers.customer_id', status: 'pending', details: { _target: 'relationship', id: 'rel_orders_customers', from: 'Orders.customer_id → Customers.customer_id', fromTable: 'Orders', toTable: 'Customers', fromColumn: 'customer_id', toColumn: 'customer_id', cardinality: 'many_to_one', joinType: 'left_outer', synonym: 'placed by', description: 'Links each order to the customer who placed it.' } },
    { id: 'sug_rel_2', type: 'relationship', title: 'Orders → Products (many-to-one)', description: 'Each order line contains one product. Join on product_id.', action: 'Add LEFT OUTER join: Orders.product_id → Products.product_id', status: 'pending', details: { _target: 'relationship', id: 'rel_orders_products', from: 'Orders.product_id → Products.product_id', fromTable: 'Orders', toTable: 'Products', fromColumn: 'product_id', toColumn: 'product_id', cardinality: 'many_to_one', joinType: 'left_outer', synonym: 'contains', description: 'Links each order line to the product purchased.' } },
    { id: 'sug_rel_3', type: 'relationship', title: 'Orders → Regions (many-to-one)', description: 'Each order ships to one region. Join on region_id.', action: 'Add LEFT OUTER join: Orders.region_id → Regions.region_id', status: 'pending', details: { _target: 'relationship', id: 'rel_orders_regions', from: 'Orders.region_id → Regions.region_id', fromTable: 'Orders', toTable: 'Regions', fromColumn: 'region_id', toColumn: 'region_id', cardinality: 'many_to_one', joinType: 'left_outer', synonym: 'shipped to', description: 'Links each order to the shipping region.' } },
    { id: 'sug_rel_4', type: 'relationship', title: 'Customers → Orders (one-to-many)', description: 'One customer can place many orders. Useful for CLV analysis.', action: 'Add LEFT OUTER join: Customers.customer_id → Orders.customer_id', status: 'pending', details: { _target: 'relationship', id: 'rel_customers_orders', from: 'Customers.customer_id → Orders.customer_id', fromTable: 'Customers', toTable: 'Orders', fromColumn: 'customer_id', toColumn: 'customer_id', cardinality: 'one_to_many', joinType: 'left_outer', synonym: 'has orders', description: 'Links a customer to all their orders for lifetime value analysis.' } },
    // General instruction suggestions
    { id: 'sug_gen_1', type: 'general', title: 'Set Domain to "Sales & Revenue"', description: 'Detected order-related tables.', action: 'Set domain=Sales & Revenue', status: 'pending', details: { viewDomain: 'Sales & Revenue', viewDomainTags: 'Sales, Operations, Revenue' } },
    { id: 'sug_gen_2', type: 'general', title: 'Add Business Description', description: 'Auto-generated description based on your tables.', action: 'Fill businessDescription', status: 'pending', details: { businessDescription: 'This semantic view covers end-to-end order analytics — from customer acquisition through fulfilment. Provides revenue, order volume, and customer-level insights.' } },
    { id: 'sug_gen_3', type: 'general', title: 'Set Primary Audience to "Business Analysts"', description: 'Based on the metrics and questions defined.', action: 'Set primaryAudience=Business Analysts', status: 'pending', details: { primaryAudience: 'Business Analysts' } },
    { id: 'sug_gen_4', type: 'general', title: 'Add General Instruction for AI grounding', description: 'Standard instruction to help the AI answer more accurately.', action: 'Set generalInstruction', status: 'pending', details: { generalInstruction: 'Use this semantic view for all order and revenue-related questions. Always filter by date range when aggregating revenue. Treat "Total Revenue" as the primary KPI.' } },
  ]);

  // Auto-fill mock data per pane type
  const getAiAutoFill = (type: string | null): any => {
    const fills: Record<string, any> = {
      entity: { columnName: 'Customer ID', keyType: 'foreign', dataType: 'INTEGER', expr: 'customer_id', synonyms: 'customer, client id', description: 'Foreign key linking order to the customer' },
      dimension: { columnName: 'Order Status', dataType: 'STRING', expr: 'order_status', sampleValues: 'Completed, Pending, Cancelled', synonyms: 'status, order state', description: 'Current lifecycle status of the order' },
      measure: { columnName: 'Order Amount', dataType: 'DECIMAL', agg: 'sum', expr: 'order_amount', synonyms: 'total, revenue, price', description: 'Total monetary value of the order' },
      timeDimension: { columnName: 'Order Date', dataType: 'DATE', expr: 'order_date', isPartition: true, synonyms: 'purchase date, created at', description: 'Date when the order was placed' },
      aggregateFormula: { name: 'Average Order Value', expression: 'SUM(Order Amount) / COUNT(DISTINCT Order ID)', description: 'Average revenue per order', format: '$0.00', sentiment: 'positive', goal: '$250', type: 'ratio' },
      kpi: { name: 'Revenue Growth', expression: '(SUM(Orders.Order Amount) - LAG(SUM(Orders.Order Amount))) / LAG(SUM(Orders.Order Amount))', tables: ['Orders'], sentiment: 'positive', target: '15%', description: 'Year-over-year revenue growth rate' },
      relationship: { synonym: 'places', description: 'A customer can place multiple orders' },
    };
    return fills[type || ''] || {};
  };

  // Accept handler: pushes into state for metric/question/glossary/general, or fills the form
  const handleAcceptSuggestion = (sug: any) => {
    setAiSuggestions(prev => prev.map(s => s.id === sug.id ? { ...s, status: 'accepted' } : s));
    if (!sug.details) return;
    const { _target, ...data } = sug.details as any;
    if (_target === 'relationship') {
      setRelationships(prev => [...prev, { ...data, id: data.id + '_' + Date.now() }]);
    } else if (_target === 'aggregateFormula') {
      setAggregateFormulas(prev => [...prev, { ...data, id: data.id + '_' + Date.now() }]);
    } else if (_target === 'kpi') {
      setKpis(prev => [...prev, { ...data, id: data.id + '_' + Date.now() }]);
    } else if (_target === 'question') {
      setSampleQuestions(prev => [...prev, { ...data, id: 'q_' + Date.now() }]);
    } else if (_target === 'glossary') {
      setGlossaryTerms(prev => [...prev, { ...data, id: 'g_' + Date.now() }]);
    } else if (sug.type === 'general') {
      if (data.viewDomain !== undefined) setViewDomain(data.viewDomain);
      if (data.viewDomainTags !== undefined) setViewDomainTags(data.viewDomainTags);
      if (data.businessDescription !== undefined) setBusinessDescription(data.businessDescription);
      if (data.primaryAudience !== undefined) setPrimaryAudience(data.primaryAudience);
      if (data.generalInstruction !== undefined) setGeneralInstruction(data.generalInstruction);
    } else if (sidePaneOpen && editingItem) {
      setEditingItem((prev: any) => ({ ...prev, ...data }));
    }
  };

  const filteredAiSuggestions = aiSuggestions.filter(s => {
    if (activeTab === 'overview') return false;
    if (sidePaneOpen && sidePaneType) {
      if (sidePaneType === 'measure') return s.type === 'measure';
      if (sidePaneType === 'dimension') return s.type === 'dimension';
      if (sidePaneType === 'timeDimension') return s.type === 'time';
      if (sidePaneType === 'entity') return s.type === 'entity';
      if (sidePaneType === 'aggregateFormula' || sidePaneType === 'kpi') return s.type === 'metric';
      return false;
    }
    if (activeTab === 'metrics') return s.type === 'metric';
    if (activeTab === 'questions') return s.type === 'question';
    if (activeTab === 'glossary') return s.type === 'glossary';
    if (activeTab === 'general') return s.type === 'general';
    if (activeTab === 'relationships') return s.type === 'relationship';
    return ['measure', 'dimension', 'time', 'entity'].includes(s.type);
  });

  const renderAiCopilotBody = (isEmbedded = false) => {
    const sugs = filteredAiSuggestions;
    if (isEmbedded && sugs.length === 0) return null;
    return (
      <div className={`overflow-y-auto ${isEmbedded ? 'mt-6 border-t border-neutral-200 pt-4 px-1' : 'p-4'} space-y-3`} style={{ maxHeight: isEmbedded ? 'none' : 'calc(100vh - 220px)' }}>
        {isEmbedded && (
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-violet-600" />
              <h4 className="text-sm font-semibold text-neutral-900">AI Suggestions</h4>
            </div>
            <span className="text-xs bg-violet-100 text-violet-700 px-2 py-0.5 rounded-full">{sugs.filter(s => s.status === 'pending').length} pending</span>
          </div>
        )}
        <div className="space-y-2">
          {sugs.map(sug => (
            <div key={sug.id} className={`border rounded-lg p-3 transition-all ${sug.status === 'accepted' ? 'border-green-200 bg-green-50' : sug.status === 'rejected' ? 'border-neutral-200 bg-neutral-50 opacity-50' : 'border-neutral-200 hover:border-violet-200 hover:bg-violet-50/30'}`}>
              <div className="flex items-start gap-2 mb-1">
                <span className={`inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium ${sug.type === 'measure' ? 'bg-orange-100 text-orange-700' : sug.type === 'dimension' ? 'bg-cyan-100 text-cyan-700' : sug.type === 'metric' ? 'bg-green-100 text-green-700' : sug.type === 'time' ? 'bg-blue-100 text-blue-700' : sug.type === 'question' ? 'bg-yellow-100 text-yellow-700' : sug.type === 'glossary' ? 'bg-pink-100 text-pink-700' : sug.type === 'relationship' ? 'bg-indigo-100 text-indigo-700' : 'bg-violet-100 text-violet-700'}`}>{sug.type}</span>
                {sug.status === 'accepted' && <Check className="w-3.5 h-3.5 text-green-600 mt-0.5" />}
              </div>
              <p className="text-sm font-medium text-neutral-800">{sug.title}</p>
              <p className="text-xs text-neutral-500 mt-0.5">{sug.description}</p>
              <p className="text-xs text-neutral-400 mt-1 font-mono bg-neutral-100 px-2 py-0.5 rounded">{sug.action}</p>
              {sug.status === 'pending' && (
                <div className="flex gap-2 mt-2">
                  <button onClick={() => handleAcceptSuggestion(sug)} className="flex-1 bg-green-600 text-white px-3 py-1.5 rounded text-xs font-medium hover:bg-green-700 transition-colors flex items-center justify-center gap-1">
                    <Check className="w-3.5 h-3.5" /> Accept
                  </button>
                  <button onClick={() => setAiSuggestions(prev => prev.map(s => s.id === sug.id ? { ...s, status: 'rejected' } : s))} className="flex-1 bg-white text-neutral-600 border border-neutral-300 px-3 py-1.5 rounded text-xs font-medium hover:bg-neutral-50 transition-colors flex items-center justify-center gap-1">
                    <X className="w-3.5 h-3.5" /> Reject
                  </button>
                </div>
              )}
              {sug.status !== 'pending' && (
                <button onClick={() => setAiSuggestions(prev => prev.map(s => s.id === sug.id ? { ...s, status: 'pending' } : s))} className="mt-1 text-xs text-violet-600 hover:text-violet-700 font-medium">Undo</button>
              )}
            </div>
          ))}
        </div>
        {sugs.length === 0 && !isEmbedded && (
          <p className="text-sm text-neutral-500 text-center py-6">No AI suggestions for this context.</p>
        )}
      </div>
    );
  };

  // ── Progress counter ─────────────────────────────────────────────────────
  // The 50 recommended items are split into 10 weighted buckets:
  //   General Instruction   : 1  (1 = filled, 0 = empty)
  //   Table Columns         : 10 (dimensions + measures across all tables, capped at 10)
  //   Table Formulas        : 5  (formulas across all tables, capped at 5)
  //   Hierarchies           : 3  (hierarchies across all tables, capped at 3)
  //   Time Dimensions       : 3  (time dimension entries, capped at 3)
  //   Relationships         : 5  (defined relationships, capped at 5)
  //   Aggregate Formulas    : 5  (aggregate formulas, capped at 5)
  //   KPIs                  : 5  (KPI definitions, capped at 5)
  //   Sample Questions      : 10 (sample questions, capped at 10)
  //   Glossary Terms        : 3  (business glossary terms, capped at 3)
  // ─────────────────────────────────────────────────────────────────────────
  const configuredItemsCount = (() => {
    const c_general      = generalInstruction ? 1 : 0;
    const c_columns      = Math.min(10, tables.reduce((s, t) => s + t.dimensions.length + t.measures.length, 0));
    const c_formulas     = Math.min(5,  tables.reduce((s, t) => s + t.formulas.length, 0));
    const c_hierarchies  = Math.min(3,  tables.reduce((s, t) => s + t.hierarchies.length, 0));
    const c_timeDims     = Math.min(3,  timeDimensions.length);
    const c_rels         = Math.min(5,  relationships.length);
    const c_aggFormulas  = Math.min(5,  aggregateFormulas.length);
    const c_kpis         = Math.min(5,  kpis.length);
    const c_questions    = Math.min(10, sampleQuestions.length);
    const c_glossary     = Math.min(3,  glossaryTerms.length);
    // Max total = 1+10+5+3+3+5+5+5+10+3 = 50
    return c_general + c_columns + c_formulas + c_hierarchies + c_timeDims + c_rels + c_aggFormulas + c_kpis + c_questions + c_glossary;
  })();

  return (
    <>
      <div className="h-screen flex flex-col bg-white">
      <TopBar />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar activeItem="Settings" />

        <div className="flex-1 flex flex-col min-w-0">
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
                <div className="flex items-center gap-2 mt-1 flex-wrap">
                  {viewDomainTags.split(',').map(tag => tag.trim()).filter(Boolean).map((tag, i) => (
                    <span key={i} className="inline-flex items-center px-2 py-0.5 bg-blue-100 text-blue-700 rounded text-xs font-medium">
                      {tag}
                    </span>
                  ))}
                  <input
                    type="text"
                    value={viewDomainTags}
                    onChange={(e) => setViewDomainTags(e.target.value)}
                    placeholder="Add domain tags, e.g. Sales, Finance"
                    className="text-xs text-neutral-500 bg-transparent border-none outline-none placeholder-neutral-400 min-w-[180px]"
                  />
                </div>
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
                General Instructions
              </button>
              <button
                onClick={() => setActiveTab('tables')}
                className={`py-3 text-sm font-medium border-b-2 transition-colors ${activeTab === 'tables'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-neutral-600 hover:text-neutral-900'
                  }`}
              >
                Tables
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
                onClick={() => setActiveTab('metrics')}
                className={`py-3 text-sm font-medium border-b-2 transition-colors ${activeTab === 'metrics'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-neutral-600 hover:text-neutral-900'
                  }`}
              >
                Metrics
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
                onClick={() => setActiveTab('glossary')}
                className={`py-3 text-sm font-medium border-b-2 transition-colors ${activeTab === 'glossary'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-neutral-600 hover:text-neutral-900'
                  }`}
              >
                Glossary
              </button>
            </div>
          </div>

          {/* Tab Content + Right Panel */}
          <div className="flex flex-1 overflow-hidden min-h-0">
            <div className="flex-1 overflow-hidden min-w-0">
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
                            strokeDashoffset={`${2 * Math.PI * 56 * (1 - configuredItemsCount / 50)}`}
                            strokeLinecap="round"
                            className="transition-all duration-500"
                          />
                        </svg>
                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="text-center">
                            <div className="text-3xl font-bold text-blue-600">
                              {Math.round(configuredItemsCount / 50 * 100)}%
                            </div>
                            <div className="text-xs text-neutral-600">Complete</div>
                          </div>
                        </div>
                      </div>

                      {/* Progress Details */}
                      <div className="flex-1">
                        <h4 className="text-xl font-semibold text-neutral-900 mb-2">
                          {Math.round(configuredItemsCount / 50 * 100) < 30 ? "Just Getting Started!" :
                            Math.round(configuredItemsCount / 50 * 100) < 60 ? "Making Great Progress!" :
                              Math.round(configuredItemsCount / 50 * 100) < 90 ? "Almost There!" : "Semantic View Master!"}
                        </h4>
                        <p className="text-sm text-neutral-600 mb-4">
                          You've configured {configuredItemsCount} out of 50 recommended items
                        </p>
                        <div className="flex gap-2">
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
                          {tables.reduce((sum, t) => sum + t.dimensions.length + t.measures.length, 0)} of 10 columns configured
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
                            <div className="font-medium text-sm text-neutral-900">Configure More Columns</div>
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

                  <div className="space-y-6">
                    {/* Domain */}
                    <div>
                      <label className="block text-sm font-medium text-neutral-700 mb-2">Domain</label>
                      <input
                        type="text"
                        value={viewDomain}
                        onChange={(e) => setViewDomain(e.target.value)}
                        placeholder="e.g., Sales Operations, Customer Support, Finance"
                        className="w-full px-3 py-2 border border-neutral-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>

                    {/* Primary Audience */}
                    <div>
                      <label className="block text-sm font-medium text-neutral-700 mb-2">Primary Audience</label>
                      <input
                        type="text"
                        value={primaryAudience}
                        onChange={(e) => setPrimaryAudience(e.target.value)}
                        placeholder="e.g., Sales reps, Finance team, C-suite executives"
                        className="w-full px-3 py-2 border border-neutral-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>

                    {/* Business Description */}
                    <div>
                      <label className="block text-sm font-medium text-neutral-700 mb-2">Business Description</label>
                      <textarea
                        value={businessDescription}
                        onChange={(e) => setBusinessDescription(e.target.value)}
                        placeholder="e.g., B2B SaaS company selling project management software to mid-market companies"
                        rows={3}
                        className="w-full px-3 py-2 border border-neutral-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                      />
                    </div>

                    {/* General Instructions */}
                    <div>
                      <label className="block text-sm font-medium text-neutral-700 mb-2">General Instructions</label>
                      <textarea
                        value={generalInstruction}
                        onChange={(e) => setGeneralInstruction(e.target.value)}
                        placeholder="Enter general instructions for this semantic view..."
                        rows={8}
                        className="w-full px-4 py-3 border border-neutral-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm resize-none"
                      />
                    </div>

                    {/* Sample Data Checkbox */}
                    <div>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={useSampleData}
                          onChange={(e) => setUseSampleData(e.target.checked)}
                          className="w-4 h-4 text-blue-600 border-neutral-300 rounded focus:ring-2 focus:ring-blue-500"
                        />
                        <span className="text-sm font-medium text-neutral-700">Use Sample Data</span>
                      </label>
                      <p className="text-xs text-neutral-500 mt-1 ml-6">
                        When enabled, a sample of your data will be shared with the LLM to help it better understand your dataset. PII columns will not be included.
                      </p>
                    </div>
                  </div>

                  {/* PDF Upload Section */}
                  <div className="mt-6 border border-neutral-300 rounded-lg p-4">
                    <div className="flex items-start gap-3 mb-3">
                      <File className="w-5 h-5 text-neutral-600 mt-0.5" />
                      <div className="flex-1">
                        <h4 className="text-sm font-medium text-neutral-900">PDF Documents</h4>
                        <p className="text-xs text-neutral-600 mt-1">
                          Upload PDF documents to provide additional context.
                        </p>
                      </div>
                    </div>

                    {/* Upload Button */}
                    <label className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-neutral-300 rounded hover:bg-neutral-50 transition-colors cursor-pointer text-sm font-medium text-neutral-700">
                      <Upload className="w-4 h-4" />
                      Upload PDF
                      <input
                        type="file"
                        accept=".pdf,application/pdf"
                        multiple
                        onChange={handlePDFUpload}
                        className="hidden"
                      />
                    </label>

                    {/* Uploaded Files List */}
                    {uploadedPDFs.length > 0 && (
                      <div className="mt-4 space-y-2">
                        {uploadedPDFs.map((file, index) => (
                          <div
                            key={index}
                            className="flex items-center justify-between bg-neutral-50 border border-neutral-200 rounded px-3 py-2"
                          >
                            <div className="flex items-center gap-2 flex-1 min-w-0">
                              <File className="w-4 h-4 text-blue-600 flex-shrink-0" />
                              <span className="text-sm text-neutral-700 truncate">{file.name}</span>
                              <span className="text-xs text-neutral-500 flex-shrink-0">
                                ({(file.size / 1024).toFixed(1)} KB)
                              </span>
                            </div>
                            <button
                              onClick={() => handleRemovePDF(index)}
                              className="ml-2 text-neutral-400 hover:text-red-600 transition-colors"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                </div>
              )}

              {/* Relationships Tab */}
              {activeTab === 'relationships' && (
                <div className="p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-lg font-medium text-neutral-900">Relationships</h3>
                    <button
                      onClick={() => openSidePane('relationship')}
                      className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition-colors text-sm font-medium flex items-center gap-2"
                    >
                      <Plus className="w-4 h-4" />
                      Add Relationship
                    </button>
                  </div>

                  {relationships.length === 0 ? (
                    <div className="border border-neutral-300 rounded-lg p-8 text-center">
                      <p className="text-sm text-neutral-600">No relationships defined yet</p>
                      <button
                        onClick={() => openSidePane('relationship')}
                        className="mt-4 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition-colors text-sm font-medium flex items-center gap-2 mx-auto"
                      >
                        <Plus className="w-4 h-4" />
                        Add Relationship
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {relationships.map((rel, index) => (
                        <div key={rel.id} className="border border-neutral-300 rounded-lg p-4">
                          <div className="flex items-start justify-between mb-2">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <span className="text-sm font-medium text-neutral-900">{rel.from}</span>
                                <span className="text-neutral-400">→</span>
                                <span className="text-sm font-medium text-neutral-900">{rel.to}</span>
                              </div>
                              <p className="text-xs text-neutral-600 mb-1">
                                {rel.fromTable}.{rel.fromColumn} → {rel.toTable}.{rel.toColumn}
                              </p>
                              {rel.cardinality && (
                                <span className="inline-flex items-center px-2 py-0.5 bg-blue-100 text-blue-800 rounded text-xs font-medium">
                                  {rel.cardinality}
                                </span>
                              )}
                            </div>
                            <button
                              onClick={() => setRelationships(relationships.filter((_, i) => i !== index))}
                              className="text-red-600 hover:text-red-800 ml-4"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                          {rel.description && (
                            <p className="text-xs text-neutral-500 mt-2">{rel.description}</p>
                          )}
                          {rel.synonym && (
                            <p className="text-xs text-neutral-400 mt-1">Synonyms: {rel.synonym}</p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Sample Questions Tab */}
              {activeTab === 'questions' && (
                <div className="flex flex-1 overflow-hidden relative">
                  <div className="flex-1 overflow-y-auto p-6">
                    <div className="flex items-start justify-between mb-6">
                      <div>
                        <h3 className="text-lg font-medium text-neutral-900">Sample Questions</h3>
                        <p className="text-sm text-neutral-600 mt-1">
                          Create sample questions that users can ask about this semantic view
                        </p>
                      </div>
                      <button
                        onClick={() => {
                          setEditingQuestion({ question: '', type: 'query', content: '' });
                          setEditingQuestionIndex(-1);
                          setQuestionSidePaneOpen(true);
                        }}
                        className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition-colors text-sm font-medium flex items-center gap-2"
                      >
                        <Plus className="w-4 h-4" />
                        Add Question
                      </button>
                    </div>

                    {sampleQuestions.length === 0 ? (
                      <div className="border border-neutral-300 rounded-lg p-8 text-center">
                        <p className="text-sm text-neutral-600">No sample questions yet</p>
                        <p className="text-xs text-neutral-500 mt-1">Click "Add Question" to create your first question</p>
                      </div>
                    ) : (
                      <div className="border border-neutral-300 rounded-lg overflow-hidden">
                        <div className="bg-neutral-100 border-b border-neutral-300">
                          <div className="grid grid-cols-12 gap-4 px-4 py-3">
                            <span className="col-span-5 text-sm font-medium text-neutral-700">Question</span>
                            <span className="col-span-2 text-sm font-medium text-neutral-700">Type</span>
                            <span className="col-span-4 text-sm font-medium text-neutral-700">SQL / Report</span>
                            <span className="col-span-1 text-sm font-medium text-neutral-700 text-center">Actions</span>
                          </div>
                        </div>
                        {sampleQuestions.map((q, index) => (
                          <div
                            key={q.id}
                            className={`bg-white hover:bg-neutral-50 transition-colors cursor-pointer ${index < sampleQuestions.length - 1 ? 'border-b border-neutral-200' : ''}`}
                            onClick={() => {
                              setEditingQuestion({ ...q });
                              setEditingQuestionIndex(index);
                              setQuestionSidePaneOpen(true);
                            }}
                          >
                            <div className="grid grid-cols-12 gap-4 px-4 py-3 items-center">
                              <span className="col-span-5 text-sm text-neutral-900 font-medium">{q.question}</span>
                              <div className="col-span-2">
                                <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${q.type === 'query' ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800'}`}>
                                  {q.type === 'query' ? 'Query' : 'Report'}
                                </span>
                              </div>
                              <span className="col-span-4 text-xs text-neutral-600 font-mono truncate">
                                {q.type === 'report' ? (availableReports.find(r => r.id === q.content)?.name ?? q.content) : q.content}
                              </span>
                              <div className="col-span-1 flex justify-center">
                                <button
                                  onClick={(e) => { e.stopPropagation(); handleDeleteQuestion(q.id); }}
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

                  {/* Question Side Pane */}
                  {questionSidePaneOpen && (
                    <div className="fixed right-0 top-[60px] bottom-0 w-[400px] bg-white border-l border-neutral-300 shadow-lg flex flex-col z-50">
                      <div className="px-6 py-4 border-b border-neutral-300 flex items-center justify-between">
                        <h3 className="text-lg font-medium text-neutral-900">
                          {editingQuestionIndex >= 0 ? 'Edit Question' : 'Add Question'}
                        </h3>
                        <button onClick={() => setQuestionSidePaneOpen(false)} className="text-neutral-500 hover:text-neutral-700">
                          <X className="w-5 h-5" />
                        </button>
                      </div>
                      <div className="flex-1 overflow-y-auto p-6 space-y-4">
                        <div>
                          <label className="block text-sm font-medium text-neutral-700 mb-2">Question</label>
                          <input
                            type="text"
                            value={editingQuestion?.question || ''}
                            onChange={(e) => setEditingQuestion({ ...editingQuestion, question: e.target.value })}
                            placeholder="e.g., What is the total revenue for Q1?"
                            className="w-full px-3 py-2 border border-neutral-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-neutral-700 mb-2">Type</label>
                          <div className="flex gap-4">
                            <label className="flex items-center gap-2 cursor-pointer">
                              <input type="radio" value="query" checked={editingQuestion?.type === 'query'} onChange={() => setEditingQuestion({ ...editingQuestion, type: 'query', content: '' })} />
                              <span className="text-sm text-neutral-700">Query</span>
                            </label>
                            <label className="flex items-center gap-2 cursor-pointer">
                              <input type="radio" value="report" checked={editingQuestion?.type === 'report'} onChange={() => setEditingQuestion({ ...editingQuestion, type: 'report', content: '' })} />
                              <span className="text-sm text-neutral-700">Report</span>
                            </label>
                          </div>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-neutral-700 mb-2">
                            {editingQuestion?.type === 'report' ? 'Report' : 'Expected SQL Query'}
                          </label>
                          {editingQuestion?.type === 'report' ? (
                            <select
                              value={editingQuestion?.content || ''}
                              onChange={(e) => setEditingQuestion({ ...editingQuestion, content: e.target.value })}
                              className="w-full px-3 py-2 border border-neutral-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
                            >
                              <option value="">— Select a report —</option>
                              {availableReports.map((r) => (
                                <option key={r.id} value={r.id}>{r.name}</option>
                              ))}
                            </select>
                          ) : (
                            <div>
                              <textarea
                                value={editingQuestion?.content || ''}
                                onChange={(e) => { setEditingQuestion({ ...editingQuestion, content: e.target.value }); setQuestionSqlValidation(null); }}
                                onBlur={(e) => setQuestionSqlValidation(validateSql(e.target.value))}
                                placeholder="Enter the expected SQL query..."
                                rows={5}
                                className={`w-full px-3 py-2 border rounded text-sm focus:outline-none focus:ring-2 focus:border-transparent resize-none font-mono ${questionSqlValidation ? (questionSqlValidation.valid ? 'border-green-400 focus:ring-green-400' : 'border-red-400 focus:ring-red-400') : 'border-neutral-300 focus:ring-blue-500'}`}
                              />
                              {questionSqlValidation && (
                                <p className={`text-xs mt-1 ${questionSqlValidation.valid ? 'text-green-600' : 'text-red-500'}`}>{questionSqlValidation.message}</p>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="px-6 py-4 border-t border-neutral-300 flex gap-3">
                        <button onClick={() => { setQuestionSidePaneOpen(false); setQuestionSqlValidation(null); }} className="flex-1 px-4 py-2 border border-neutral-300 text-neutral-700 rounded hover:bg-neutral-50 transition-colors text-sm font-medium">Cancel</button>
                        <button
                          onClick={() => {
                            if (!editingQuestion?.question || !editingQuestion?.content) return;
                            if (editingQuestionIndex >= 0) {
                              const updated = [...sampleQuestions];
                              updated[editingQuestionIndex] = { ...editingQuestion, id: sampleQuestions[editingQuestionIndex].id };
                              setSampleQuestions(updated);
                            } else {
                              setSampleQuestions([...sampleQuestions, { ...editingQuestion, id: Date.now().toString() }]);
                            }
                            setQuestionSidePaneOpen(false);
                          }}
                          className="flex-1 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors text-sm font-medium"
                        >
                          Save
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Glossary Tab */}
              {activeTab === 'glossary' && (
                <div className="flex flex-1 overflow-hidden relative">
                  <div className="flex-1 overflow-y-auto p-6">
                    <div className="flex items-start justify-between mb-6">
                      <div>
                        <h3 className="text-lg font-medium text-neutral-900">Business Glossary</h3>
                        <p className="text-sm text-neutral-600 mt-1">
                          Define business terms to prevent the AI from making wrong assumptions about ambiguous concepts like "revenue", "active user", or "churn".
                        </p>
                      </div>
                      <button
                        onClick={() => {
                          setEditingGlossaryTerm({ term: '', definition: '', sql: '' });
                          setEditingGlossaryIndex(-1);
                          setGlossarySidePaneOpen(true);
                        }}
                        className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition-colors text-sm font-medium flex items-center gap-2"
                      >
                        <Plus className="w-4 h-4" />
                        Add Term
                      </button>
                    </div>

                    {glossaryTerms.length === 0 ? (
                      <div className="border border-neutral-300 rounded-lg p-8 text-center">
                        <p className="text-sm text-neutral-600">No terms defined yet</p>
                        <p className="text-xs text-neutral-500 mt-1">Click "Add Term" to define your first business term</p>
                      </div>
                    ) : (
                      <div className="border border-neutral-300 rounded-lg overflow-hidden">
                        <div className="bg-neutral-100 border-b border-neutral-300">
                          <div className="grid grid-cols-12 gap-4 px-4 py-3">
                            <span className="col-span-3 text-sm font-medium text-neutral-700">Term</span>
                            <span className="col-span-5 text-sm font-medium text-neutral-700">Definition</span>
                            <span className="col-span-3 text-sm font-medium text-neutral-700">SQL Expression</span>
                            <span className="col-span-1 text-sm font-medium text-neutral-700 text-center">Actions</span>
                          </div>
                        </div>
                        {glossaryTerms.map((term, index) => (
                          <div
                            key={term.id}
                            className={`bg-white hover:bg-neutral-50 transition-colors cursor-pointer ${index < glossaryTerms.length - 1 ? 'border-b border-neutral-200' : ''}`}
                            onClick={() => {
                              setEditingGlossaryTerm({ ...term });
                              setEditingGlossaryIndex(index);
                              setGlossarySidePaneOpen(true);
                            }}
                          >
                            <div className="grid grid-cols-12 gap-4 px-4 py-3 items-start">
                              <span className="col-span-3 text-sm font-medium text-neutral-900">{term.term}</span>
                              <span className="col-span-5 text-sm text-neutral-600">{term.definition}</span>
                              <span className="col-span-3 text-xs text-neutral-600 font-mono">{(term as any).sql || '—'}</span>
                              <div className="col-span-1 flex justify-center">
                                <button
                                  onClick={(e) => { e.stopPropagation(); setGlossaryTerms(glossaryTerms.filter((_, i) => i !== index)); }}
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

                  {/* Glossary Side Pane */}
                  {glossarySidePaneOpen && (
                    <div className="fixed right-0 top-[60px] bottom-0 w-[400px] bg-white border-l border-neutral-300 shadow-lg flex flex-col z-50">
                      <div className="px-6 py-4 border-b border-neutral-300 flex items-center justify-between">
                        <h3 className="text-lg font-medium text-neutral-900">
                          {editingGlossaryIndex >= 0 ? 'Edit Term' : 'Add Term'}
                        </h3>
                        <button onClick={() => setGlossarySidePaneOpen(false)} className="text-neutral-500 hover:text-neutral-700">
                          <X className="w-5 h-5" />
                        </button>
                      </div>
                      <div className="flex-1 overflow-y-auto p-6 space-y-4">
                        <div>
                          <label className="block text-sm font-medium text-neutral-700 mb-2">Business Term</label>
                          <input
                            type="text"
                            value={editingGlossaryTerm?.term || ''}
                            onChange={(e) => setEditingGlossaryTerm({ ...editingGlossaryTerm, term: e.target.value })}
                            placeholder="e.g., Monthly Revenue, Active Customer, Churn Rate"
                            className="w-full px-3 py-2 border border-neutral-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-neutral-700 mb-2">Definition</label>
                          <textarea
                            value={editingGlossaryTerm?.definition || ''}
                            onChange={(e) => setEditingGlossaryTerm({ ...editingGlossaryTerm, definition: e.target.value })}
                            placeholder="e.g., Customer who placed at least one order in the last 90 days"
                            rows={3}
                            className="w-full px-3 py-2 border border-neutral-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-neutral-700 mb-2">SQL Expression</label>
                          <textarea
                            value={editingGlossaryTerm?.sql || ''}
                            onChange={(e) => { setEditingGlossaryTerm({ ...editingGlossaryTerm, sql: e.target.value }); setGlossarySqlValidation(null); }}
                            onBlur={(e) => { if (e.target.value.trim()) setGlossarySqlValidation(validateSql(e.target.value)); }}
                            placeholder={"e.g., SUM(net_amt) WHERE status NOT IN ('R','C')"}
                            rows={3}
                            className={`w-full px-3 py-2 border rounded text-sm focus:outline-none focus:ring-2 focus:border-transparent resize-none font-mono ${glossarySqlValidation ? (glossarySqlValidation.valid ? 'border-green-400 focus:ring-green-400' : 'border-red-400 focus:ring-red-400') : 'border-neutral-300 focus:ring-blue-500'}`}
                          />
                          {glossarySqlValidation && (
                            <p className={`text-xs mt-1 ${glossarySqlValidation.valid ? 'text-green-600' : 'text-red-500'}`}>{glossarySqlValidation.message}</p>
                          )}
                          {!glossarySqlValidation && <p className="text-xs text-neutral-500 mt-1">Optional SQL that precisely defines this term</p>}
                        </div>
                      </div>
                      <div className="px-6 py-4 border-t border-neutral-300 flex gap-3">
                        <button onClick={() => { setGlossarySidePaneOpen(false); setGlossarySqlValidation(null); }} className="flex-1 px-4 py-2 border border-neutral-300 text-neutral-700 rounded hover:bg-neutral-50 transition-colors text-sm font-medium">Cancel</button>
                        <button
                          onClick={() => {
                            if (!editingGlossaryTerm?.term || !editingGlossaryTerm?.definition) return;
                            if (editingGlossaryIndex >= 0) {
                              const updated = [...glossaryTerms];
                              updated[editingGlossaryIndex] = { ...editingGlossaryTerm, id: glossaryTerms[editingGlossaryIndex].id };
                              setGlossaryTerms(updated);
                            } else {
                              setGlossaryTerms([...glossaryTerms, { ...editingGlossaryTerm, id: Date.now().toString() }]);
                            }
                            setGlossarySidePaneOpen(false);
                          }}
                          className="flex-1 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors text-sm font-medium"
                        >
                          Save
                        </button>
                      </div>
                    </div>
                  )}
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

                    {/* Tables List grouped by Data Source */}
                    <div className="flex-1 overflow-y-auto p-2">
                      {Object.entries(
                        filteredTables.reduce((acc: Record<string, typeof filteredTables>, table) => {
                          const ds = (table as any).dataSource || 'Other';
                          if (!acc[ds]) acc[ds] = [];
                          acc[ds].push(table);
                          return acc;
                        }, {})
                      ).map(([source, sourceTables]) => (
                        <div key={source} className="mb-3">
                          <p className="text-[10px] font-semibold text-neutral-400 uppercase tracking-wider px-3 py-1">{source}</p>
                          {sourceTables.map((table) => (
                            <button
                              key={table.id}
                              onClick={() => setSelectedTable(table.name)}
                              className={`w-full text-left px-3 py-2.5 rounded mb-0.5 text-sm transition-colors ${selectedTable === table.name
                                  ? 'bg-blue-600 text-white'
                                  : 'text-neutral-700 hover:bg-neutral-200'
                                }`}
                            >
                              {table.name}
                            </button>
                          ))}
                        </div>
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
                        {editingTableName ? (
                          <input
                            autoFocus
                            type="text"
                            value={tableNameDraft}
                            onChange={(e) => setTableNameDraft(e.target.value)}
                            onBlur={() => {
                              if (tableNameDraft.trim()) {
                                const newName = tableNameDraft.trim();
                                setTables(tables.map(t => t.id === currentTable.id ? { ...t, name: newName } : t));
                                setSelectedTable(newName);
                              }
                              setEditingTableName(false);
                            }}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') e.currentTarget.blur();
                              if (e.key === 'Escape') { setEditingTableName(false); }
                            }}
                            className="text-2xl font-medium text-neutral-900 border-b-2 border-blue-500 outline-none bg-transparent"
                          />
                        ) : (
                          <h3 className="text-2xl font-medium text-neutral-900">{currentTable.name}</h3>
                        )}
                        <button
                          onClick={() => { setTableNameDraft(currentTable.name); setEditingTableName(true); }}
                          className="text-neutral-500 hover:text-neutral-700"
                        >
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

                      {/* Primary Key & Unique Key */}
                      <div className="grid grid-cols-2 gap-4 mb-6">
                        <div>
                          <label className="block text-sm font-medium text-neutral-700 mb-2">Primary Key</label>
                          <select
                            value={(currentTable as any).primaryKey || ''}
                            onChange={(e) => setTables(tables.map(t => t.id === currentTable.id ? { ...t, primaryKey: e.target.value } : t))}
                            className="w-full px-3 py-2 border border-neutral-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
                          >
                            <option value="">— None —</option>
                            {(currentTable.columns || []).map((col: any) => (
                              <option key={col.name} value={col.name}>{col.name}</option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-neutral-700 mb-2">Unique Key</label>
                          <select
                            value={(currentTable as any).uniqueKey || ''}
                            onChange={(e) => setTables(tables.map(t => t.id === currentTable.id ? { ...t, uniqueKey: e.target.value } : t))}
                            className="w-full px-3 py-2 border border-neutral-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
                          >
                            <option value="">— None —</option>
                            {(currentTable.columns || []).map((col: any) => (
                              <option key={col.name} value={col.name}>{col.name}</option>
                            ))}
                          </select>
                        </div>
                      </div>

                      {/* Description */}
                      <div className="mb-6">
                        <label className="block text-sm font-medium text-neutral-700 mb-2">Description</label>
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
                          placeholder="e.g., Contains all customer orders from the e-commerce platform, including status and amounts"
                        />
                      </div>

                      {/* Synonyms */}
                      <div className="mb-8">
                        <label className="block text-sm font-medium text-neutral-700 mb-2">Synonyms</label>
                        <div
                          className="flex flex-wrap gap-1.5 px-3 py-2 border border-neutral-300 rounded text-sm focus-within:ring-2 focus-within:ring-blue-500 focus-within:border-transparent min-h-[38px] cursor-text"
                          onClick={(e) => {
                            const input = e.currentTarget.querySelector('input');
                            if (input) input.focus();
                          }}
                        >
                          {currentTable.grain.split(',').map(t => t.trim()).filter(Boolean).map((tag, i) => (
                            <span key={i} className="inline-flex items-center gap-1 px-2 py-0.5 bg-blue-100 text-blue-700 rounded text-xs font-medium">
                              {tag}
                              <button
                                type="button"
                                onClick={() => {
                                  const tags = currentTable.grain.split(',').map(t => t.trim()).filter(Boolean);
                                  tags.splice(i, 1);
                                  setTables(tables.map(t => t.id === currentTable.id ? { ...t, grain: tags.join(', ') } : t));
                                }}
                                className="hover:text-blue-900 leading-none"
                              >×</button>
                            </span>
                          ))}
                          <input
                            type="text"
                            value={synonymInput}
                            onChange={(e) => {
                              const val = e.target.value;
                              if (val.includes(',')) {
                                const newTag = val.replace(/,/g, '').trim();
                                if (newTag) {
                                  const tags = currentTable.grain.split(',').map(t => t.trim()).filter(Boolean);
                                  tags.push(newTag);
                                  setTables(tables.map(t => t.id === currentTable.id ? { ...t, grain: tags.join(', ') } : t));
                                }
                                setSynonymInput('');
                              } else {
                                setSynonymInput(val);
                              }
                            }}
                            onBlur={() => {
                              const newTag = synonymInput.trim();
                              if (newTag) {
                                const tags = currentTable.grain.split(',').map(t => t.trim()).filter(Boolean);
                                tags.push(newTag);
                                setTables(tables.map(t => t.id === currentTable.id ? { ...t, grain: tags.join(', ') } : t));
                                setSynonymInput('');
                              }
                            }}
                            onKeyDown={(e) => {
                              if (e.key === 'Backspace' && synonymInput === '') {
                                const tags = currentTable.grain.split(',').map(t => t.trim()).filter(Boolean);
                                if (tags.length > 0) {
                                  tags.pop();
                                  setTables(tables.map(t => t.id === currentTable.id ? { ...t, grain: tags.join(', ') } : t));
                                }
                              }
                            }}
                            placeholder={currentTable.grain ? '' : 'e.g. orders, transactions, purchases'}
                            className="flex-1 min-w-[120px] bg-transparent focus:outline-none text-sm text-neutral-800 placeholder-neutral-400"
                          />
                        </div>
                        <p className="text-xs text-neutral-500 mt-1">Add alternative names or terms for this table — helps AI understand different ways users might refer to it.</p>
                      </div>



                      {/* Time Dimensions Section */}
                      <div className="mb-8">
                        <div className="flex items-center justify-between mb-4">
                          <div>
                            <h4 className="text-lg font-medium text-neutral-900">Time Dimensions</h4>
                            <p className="text-xs text-neutral-500 mt-1">Date and time fields with granularity settings</p>
                          </div>
                          <button onClick={() => openSidePane('timeDimension')} className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition-colors text-sm font-medium flex items-center gap-2">
                            <Plus className="w-4 h-4" /> Add Time Dimension
                          </button>
                        </div>
                        {timeDimensions.length === 0 ? (
                          <div className="border border-neutral-300 rounded-lg p-8 text-center">
                            <p className="text-sm text-neutral-600">No time dimensions defined yet</p>
                          </div>
                        ) : (
                          <div className="border border-neutral-300 rounded-lg overflow-hidden">
                            <div className="bg-neutral-100 border-b border-neutral-300">
                              <div className="grid grid-cols-12 gap-4 px-4 py-3">
                                <span className="col-span-3 text-sm font-medium text-neutral-700">Column</span>
                                <span className="col-span-2 text-sm font-medium text-neutral-700">Time Granularity</span>
                                <span className="col-span-3 text-sm font-medium text-neutral-700">Synonyms</span>
                                <span className="col-span-3 text-sm font-medium text-neutral-700">Description</span>
                                <span className="col-span-1 text-sm font-medium text-neutral-700 text-center">Actions</span>
                              </div>
                            </div>
                            {timeDimensions.map((timeDimension, index) => (
                              <div key={timeDimension.id} className={`bg-white hover:bg-neutral-50 transition-colors cursor-pointer ${index < timeDimensions.length - 1 ? 'border-b border-neutral-200' : ''}`} onClick={() => openSidePane('timeDimension', timeDimension, index)}>
                                <div className="grid grid-cols-12 gap-4 px-4 py-3 items-center">
                                  <span className="col-span-3 text-sm text-neutral-900 font-medium">{timeDimension.columnName}</span>
                                  <span className="col-span-2"><span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800">{timeDimension.timeGranularity}</span></span>
                                  <span className="col-span-3 text-sm text-neutral-600">{timeDimension.synonyms || '-'}</span>
                                  <span className="col-span-3 text-sm text-neutral-600 truncate">{timeDimension.description || '-'}</span>
                                  <div className="col-span-1 flex justify-center">
                                    <button onClick={(e) => { e.stopPropagation(); deleteItem('timeDimension', index); }} className="text-red-600 hover:text-red-800"><Trash2 className="w-4 h-4" /></button>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Dimensions Section */}
                      <div className="mb-8">
                        <div className="flex items-center justify-between mb-4">
                          <h4 className="text-lg font-medium text-neutral-900">Dimensions</h4>
                          <button onClick={() => openSidePane('dimension')} className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition-colors text-sm font-medium flex items-center gap-2">
                            <Plus className="w-4 h-4" /> Add Dimension
                          </button>
                        </div>
                        {currentTable.dimensions.length === 0 ? (
                          <div className="border border-neutral-300 rounded-lg p-8 text-center">
                            <p className="text-sm text-neutral-600">No dimensions defined yet</p>
                          </div>
                        ) : (
                          <div className="border border-neutral-300 rounded-lg overflow-hidden">
                            <div className="bg-neutral-100 border-b border-neutral-300">
                              <div className="grid grid-cols-12 gap-4 px-4 py-3">
                                <span className="col-span-3 text-sm font-medium text-neutral-700">Column</span>
                                <span className="col-span-2 text-sm font-medium text-neutral-700">Data Type</span>
                                <span className="col-span-3 text-sm font-medium text-neutral-700">Synonyms</span>
                                <span className="col-span-3 text-sm font-medium text-neutral-700">Description</span>
                                <span className="col-span-1 text-sm font-medium text-neutral-700 text-center">Actions</span>
                              </div>
                            </div>
                            {currentTable.dimensions.map((dimension, index) => (
                              <div key={dimension.id} className={`bg-white hover:bg-neutral-50 transition-colors cursor-pointer ${index < currentTable.dimensions.length - 1 ? 'border-b border-neutral-200' : ''}`} onClick={() => openSidePane('dimension', dimension, index)}>
                                <div className="grid grid-cols-12 gap-4 px-4 py-3 items-center">
                                  <span className="col-span-3 text-sm text-neutral-900 font-medium">{dimension.columnName}</span>
                                  <div className="col-span-2 flex items-center gap-1.5 flex-wrap">
                                    <span className="text-sm text-neutral-600">{dimension.dataType}</span>
                                    {(dimension as any).isEnum && <span className="inline-flex items-center px-1.5 py-0.5 bg-amber-100 text-amber-700 rounded text-xs font-medium">Enum</span>}
                                    {(dimension as any).keyType === 'primary' && <span className="inline-flex items-center px-1.5 py-0.5 bg-blue-100 text-blue-700 rounded text-xs font-medium">PK</span>}
                                    {(dimension as any).keyType === 'foreign' && <span className="inline-flex items-center px-1.5 py-0.5 bg-purple-100 text-purple-700 rounded text-xs font-medium">FK</span>}
                                    {(dimension as any).keyType === 'composite' && <span className="inline-flex items-center px-1.5 py-0.5 bg-green-100 text-green-700 rounded text-xs font-medium">CK</span>}
                                  </div>
                                  <span className="col-span-3 text-sm text-neutral-600">{dimension.synonyms || '-'}</span>
                                  <span className="col-span-3 text-sm text-neutral-600 truncate">{dimension.description || '-'}</span>
                                  <div className="col-span-1 flex justify-center">
                                    <button onClick={(e) => { e.stopPropagation(); deleteItem('dimension', index); }} className="text-red-600 hover:text-red-800"><Trash2 className="w-4 h-4" /></button>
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
                          <button onClick={() => openSidePane('measure')} className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition-colors text-sm font-medium flex items-center gap-2">
                            <Plus className="w-4 h-4" /> Add Measure
                          </button>
                        </div>
                        {currentTable.measures.length === 0 ? (
                          <div className="border border-neutral-300 rounded-lg p-8 text-center">
                            <p className="text-sm text-neutral-600">No measures defined yet</p>
                          </div>
                        ) : (
                          <div className="border border-neutral-300 rounded-lg overflow-hidden">
                            <div className="bg-neutral-100 border-b border-neutral-300">
                              <div className="grid grid-cols-12 gap-4 px-4 py-3">
                                <span className="col-span-3 text-sm font-medium text-neutral-700">Column</span>
                                <span className="col-span-2 text-sm font-medium text-neutral-700">Data Type</span>
                                <span className="col-span-3 text-sm font-medium text-neutral-700">Synonyms</span>
                                <span className="col-span-3 text-sm font-medium text-neutral-700">Description</span>
                                <span className="col-span-1 text-sm font-medium text-neutral-700 text-center">Actions</span>
                              </div>
                            </div>
                            {currentTable.measures.map((measure, index) => (
                              <div key={measure.id} className={`bg-white hover:bg-neutral-50 transition-colors cursor-pointer ${index < currentTable.measures.length - 1 ? 'border-b border-neutral-200' : ''}`} onClick={() => openSidePane('measure', measure, index)}>
                                <div className="grid grid-cols-12 gap-4 px-4 py-3 items-center">
                                  <span className="col-span-3 text-sm text-neutral-900 font-medium">{measure.columnName}</span>
                                  <span className="col-span-2 text-sm text-neutral-600">{measure.dataType}</span>
                                  <span className="col-span-3 text-sm text-neutral-600">{measure.synonyms || '-'}</span>
                                  <span className="col-span-3 text-sm text-neutral-600 truncate">{measure.description || '-'}</span>
                                  <div className="col-span-1 flex justify-center">
                                    <button onClick={(e) => { e.stopPropagation(); deleteItem('measure', index); }} className="text-red-600 hover:text-red-800"><Trash2 className="w-4 h-4" /></button>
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
                          <button onClick={() => openSidePane('formula')} className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition-colors text-sm font-medium flex items-center gap-2">
                            <Plus className="w-4 h-4" /> Add Formula
                          </button>
                        </div>
                        {currentTable.formulas.length === 0 ? (
                          <div className="border border-neutral-300 rounded-lg p-8 text-center">
                            <p className="text-sm text-neutral-600">No formulas defined yet</p>
                          </div>
                        ) : (
                          <div className="border border-neutral-300 rounded-lg overflow-hidden">
                            <div className="bg-neutral-100 border-b border-neutral-300">
                              <div className="grid grid-cols-12 gap-4 px-4 py-3">
                                <span className="col-span-3 text-sm font-medium text-neutral-700">Formula Name</span>
                                <span className="col-span-4 text-sm font-medium text-neutral-700">Expression</span>
                                <span className="col-span-2 text-sm font-medium text-neutral-700">Sentiment</span>
                                <span className="col-span-2 text-sm font-medium text-neutral-700">Goal</span>
                                <span className="col-span-1 text-sm font-medium text-neutral-700 text-center">Actions</span>
                              </div>
                            </div>
                            {currentTable.formulas.map((formula, index) => (
                              <div key={formula.id} className={`bg-white hover:bg-neutral-50 transition-colors cursor-pointer ${index < currentTable.formulas.length - 1 ? 'border-b border-neutral-200' : ''}`} onClick={() => openSidePane('formula', formula, index)}>
                                <div className="grid grid-cols-12 gap-4 px-4 py-3 items-center">
                                  <span className="col-span-3 text-sm text-neutral-900 font-medium">{formula.name}</span>
                                  <span className="col-span-4 text-sm text-neutral-600 font-mono text-xs">{formula.expression}</span>
                                  <div className="col-span-2 flex items-center gap-2">
                                    {formula.sentiment === 'positive' ? <TrendingUp className="w-4 h-4 text-green-600" /> : formula.sentiment === 'negative' ? <TrendingDown className="w-4 h-4 text-red-600" /> : <Minus className="w-4 h-4 text-neutral-400" />}
                                    <span className="text-sm text-neutral-600 capitalize">{formula.sentiment}</span>
                                  </div>
                                  <span className="col-span-2 text-sm text-neutral-600">{formula.goalTarget ? `${formula.goalTarget} · ${formula.goalDirection === 'lower_is_better' ? '↓ lower' : '↑ higher'}` : '—'}</span>
                                  <div className="col-span-1 flex justify-center">
                                    <button onClick={(e) => { e.stopPropagation(); deleteItem('formula', index); }} className="text-red-600 hover:text-red-800"><Trash2 className="w-4 h-4" /></button>
                                  </div>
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
                          <button onClick={() => openSidePane('hierarchy')} className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition-colors text-sm font-medium flex items-center gap-2">
                            <Plus className="w-4 h-4" /> Add Hierarchy
                          </button>
                        </div>
                        {currentTable.hierarchies.length === 0 ? (
                          <div className="border border-neutral-300 rounded-lg p-8 text-center">
                            <p className="text-sm text-neutral-600">No hierarchies defined yet</p>
                          </div>
                        ) : (
                          <div className="space-y-3">
                            {currentTable.hierarchies.map((hierarchy, index) => (
                              <div key={hierarchy.id} className="border border-neutral-300 rounded-lg p-4 hover:bg-neutral-50 cursor-pointer transition-colors" onClick={() => openSidePane('hierarchy', hierarchy, index)}>
                                <div className="flex items-start justify-between mb-3">
                                  <h5 className="text-sm font-medium text-neutral-900">{hierarchy.name}</h5>
                                  <button onClick={(e) => { e.stopPropagation(); deleteItem('hierarchy', index); }} className="text-red-600 hover:text-red-800"><Trash2 className="w-4 h-4" /></button>
                                </div>
                                <div className="flex items-center gap-2 flex-wrap">
                                  {(hierarchy.levels || []).map((level: string, li: number) => (
                                    <span key={li} className="contents">
                                      <span className="inline-flex items-center px-2 py-1 bg-neutral-100 text-neutral-700 rounded text-xs font-medium">{level}</span>
                                      {li < (hierarchy.levels || []).length - 1 && <ChevronRight className="w-3 h-3 text-neutral-400" />}
                                    </span>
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
                    <div className="fixed right-0 top-[60px] bottom-0 w-[400px] bg-white border-l border-neutral-300 shadow-lg flex flex-col z-50">
                      <div className="px-6 py-4 border-b border-neutral-300 flex items-center justify-between">
                        <h3 className="text-lg font-medium text-neutral-900">
                          {editingIndex >= 0 ? 'Edit' : 'Add'} {
                            sidePaneType === 'timeDimension' ? 'Time Dimension' :
                            sidePaneType === 'typedMetric' ? 'Aggregate Formula' :
                            sidePaneType === 'aggregateFormula' ? 'Aggregate Formula' :
                            sidePaneType?.charAt(0).toUpperCase() + sidePaneType?.slice(1)
                          }
                        </h3>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => setEditingItem((prev: any) => ({ ...prev, ...getAiAutoFill(sidePaneType) }))}
                            className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-violet-700 bg-violet-50 border border-violet-200 rounded-lg hover:bg-violet-100 transition-colors"
                          >
                            <Wand2 className="w-3.5 h-3.5" /> Auto Generate
                          </button>
                          <button onClick={closeSidePane} className="text-neutral-500 hover:text-neutral-700">
                            <X className="w-5 h-5" />
                          </button>
                        </div>
                      </div>

                      <div className="flex-1 overflow-y-auto p-6">
                        {/* Entity Form */}
                        {sidePaneType === 'entity' && (
                          <div className="space-y-4">
                            <div>
                              <label className="block text-sm font-medium text-neutral-700 mb-2">Column</label>
                              <input type="text" value={editingItem?.columnName || ''} onChange={(e) => setEditingItem({ ...editingItem, columnName: e.target.value })} className="w-full px-3 py-2 border border-neutral-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent" placeholder="e.g., Order ID, Email ID" />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-neutral-700 mb-2">Synonyms</label>
                              <input type="text" value={editingItem?.synonyms || ''} onChange={(e) => setEditingItem({ ...editingItem, synonyms: e.target.value })} className="w-full px-3 py-2 border border-neutral-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent" placeholder="e.g., id, identifier, key" />
                              <p className="text-xs text-neutral-500 mt-1">Comma-separated alternative names</p>
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-neutral-700 mb-2">Description</label>
                              <textarea value={editingItem?.description || ''} onChange={(e) => setEditingItem({ ...editingItem, description: e.target.value })} rows={3} className="w-full px-3 py-2 border border-neutral-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none" placeholder="Describe this entity field..." />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-neutral-700 mb-2">Key Type</label>
                              <select value={editingItem?.keyType || 'primary'} onChange={(e) => setEditingItem({ ...editingItem, keyType: e.target.value })} className="w-full px-3 py-2 border border-neutral-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent">
                                <option value="primary">Primary Key</option>
                                <option value="unique">Unique Key</option>
                              </select>
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-neutral-700 mb-2">Data Type</label>
                              <select value={editingItem?.dataType || 'INTEGER'} onChange={(e) => setEditingItem({ ...editingItem, dataType: e.target.value })} className="w-full px-3 py-2 border border-neutral-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent">
                                <option value="INTEGER">INTEGER</option>
                                <option value="STRING">STRING</option>
                                <option value="UUID">UUID</option>
                                <option value="BIGINT">BIGINT</option>
                              </select>
                            </div>
                          </div>
                        )}

                        {/* Time Dimension Form */}
                        {sidePaneType === 'timeDimension' && (
                          <div className="space-y-4">
                            <div>
                              <label className="block text-sm font-medium text-neutral-700 mb-2">Column</label>
                              <div className="relative">
                                <button
                                  type="button"
                                  onClick={() => setColumnDropdownOpen(prev => !prev)}
                                  className="w-full px-3 py-2 border border-neutral-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-left flex items-center justify-between bg-white"
                                >
                                  {editingItem?.columnName ? (
                                    <span className="flex items-center gap-2">
                                      {getColIcon((currentTable?.columns as any[])?.find(c => c.name === editingItem.columnName)?.type || '')}
                                      <span className="text-neutral-800">{editingItem.columnName}</span>
                                      <span className="text-xs text-neutral-400 ml-1">{(currentTable?.columns as any[])?.find(c => c.name === editingItem.columnName)?.type}</span>
                                    </span>
                                  ) : (
                                    <span className="text-neutral-400">Select a column...</span>
                                  )}
                                  <ChevronDown className="w-4 h-4 text-neutral-400 flex-shrink-0" />
                                </button>
                                {columnDropdownOpen && (
                                  <div className="absolute z-50 w-full mt-1 bg-white border border-neutral-200 rounded shadow-lg max-h-48 overflow-y-auto">
                                    {(currentTable?.columns as any[] || []).map((col: any) => (
                                      <button
                                        key={col.name}
                                        type="button"
                                        onClick={() => { setEditingItem({ ...editingItem, columnName: col.name }); setColumnDropdownOpen(false); }}
                                        className={`w-full px-3 py-2 text-left text-sm hover:bg-neutral-50 flex items-center gap-2 ${editingItem?.columnName === col.name ? 'bg-blue-50' : ''}`}
                                      >
                                        {getColIcon(col.type)}
                                        <span className="flex-1 text-neutral-800">{col.name}</span>
                                        <span className="text-xs text-neutral-400">{col.type}</span>
                                      </button>
                                    ))}
                                  </div>
                                )}
                              </div>
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-neutral-700 mb-2">Logical Name <span className="text-neutral-400 font-normal text-xs">(optional)</span></label>
                              <input type="text" value={editingItem?.logicalName || ''} onChange={(e) => setEditingItem({ ...editingItem, logicalName: e.target.value })} className="w-full px-3 py-2 border border-neutral-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent" placeholder="e.g., Order Date" />
                              <p className="text-xs text-neutral-500 mt-1">Human-readable name shown in reports and queries</p>
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-neutral-700 mb-2">Synonyms</label>
                              <input type="text" value={editingItem?.synonyms || ''} onChange={(e) => setEditingItem({ ...editingItem, synonyms: e.target.value })} className="w-full px-3 py-2 border border-neutral-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent" placeholder="e.g., order date, purchase date" />
                              <p className="text-xs text-neutral-500 mt-1">Comma-separated alternative names</p>
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-neutral-700 mb-2">Description</label>
                              <textarea value={editingItem?.description || ''} onChange={(e) => setEditingItem({ ...editingItem, description: e.target.value })} rows={3} className="w-full px-3 py-2 border border-neutral-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none" placeholder="Describe this time dimension..." />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-neutral-700 mb-2">Time Granularity</label>
                              <select value={editingItem?.timeGranularity || 'Day'} onChange={(e) => setEditingItem({ ...editingItem, timeGranularity: e.target.value })} className="w-full px-3 py-2 border border-neutral-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent">
                                <option value="Second">Second</option>
                                <option value="Minute">Minute</option>
                                <option value="Hour">Hour</option>
                                <option value="Day">Day</option>
                                <option value="Week">Week</option>
                                <option value="Month">Month</option>
                                <option value="Quarter">Quarter</option>
                                <option value="Year">Year</option>
                              </select>
                              <p className="text-xs text-neutral-500 mt-1">Select the level of time detail</p>
                            </div>
                            <label className="flex items-center gap-3 cursor-pointer p-3 border border-neutral-200 rounded-lg hover:bg-neutral-50 transition-colors">
                              <input
                                type="checkbox"
                                checked={editingItem?.isDefault || false}
                                onChange={(e) => setEditingItem({ ...editingItem, isDefault: e.target.checked })}
                                className="w-4 h-4 text-blue-600 border-neutral-300 rounded focus:ring-2 focus:ring-blue-500"
                              />
                              <div>
                                <span className="text-sm font-medium text-neutral-700">Default Dimension</span>
                                <p className="text-xs text-neutral-500 mt-0.5">Use as the primary time axis for default date filtering</p>
                              </div>
                            </label>

                            {/* SCD Type II Validity */}
                            <div className="border border-neutral-200 rounded-lg p-3 bg-neutral-50 space-y-2">
                              <p className="text-sm font-medium text-neutral-700">SCD Type II Validity</p>
                              <p className="text-xs text-neutral-500">For tables that track historical changes — mark which column holds the start/end of each row's validity window.</p>
                              <div className="mt-1.5 bg-white border border-neutral-200 rounded p-2.5 space-y-1">
                                <p className="text-xs font-medium text-neutral-600">Example</p>
                                <p className="text-xs text-neutral-500">A customer moves from New York to California. Instead of overwriting the existing row, a new row is inserted with the updated address. The old row receives a <span className="font-mono text-neutral-700">valid_to</span> date marking when it expired, and the new row is given a <span className="font-mono text-neutral-700">valid_from</span> date — preserving the full address history over time.</p>
                              </div>
                              <div className="flex gap-6 pt-1">
                                <label className="flex items-center gap-2 cursor-pointer">
                                  <input
                                    type="checkbox"
                                    checked={editingItem?.validityIsStart || false}
                                    onChange={(e) => setEditingItem({ ...editingItem, validityIsStart: e.target.checked })}
                                    className="w-4 h-4 text-blue-600 border-neutral-300 rounded focus:ring-2 focus:ring-blue-500"
                                  />
                                  <div>
                                    <span className="text-sm text-neutral-700">valid_from</span>
                                    <p className="text-xs text-neutral-400">Row became active on this date</p>
                                  </div>
                                </label>
                                <label className="flex items-center gap-2 cursor-pointer">
                                  <input
                                    type="checkbox"
                                    checked={editingItem?.validityIsEnd || false}
                                    onChange={(e) => setEditingItem({ ...editingItem, validityIsEnd: e.target.checked })}
                                    className="w-4 h-4 text-blue-600 border-neutral-300 rounded focus:ring-2 focus:ring-blue-500"
                                  />
                                  <div>
                                    <span className="text-sm text-neutral-700">valid_to</span>
                                    <p className="text-xs text-neutral-400">Row was replaced on this date</p>
                                  </div>
                                </label>
                              </div>
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-neutral-700 mb-2">Format</label>
                              <input
                                type="text"
                                value={editingItem?.format || ''}
                                onChange={(e) => setEditingItem({ ...editingItem, format: e.target.value })}
                                className="w-full px-3 py-2 border border-neutral-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                placeholder="e.g., YYYY-MM-DD, UNIX timestamp, MM/DD/YYYY"
                              />
                            </div>
                          </div>
                        )}

                        {/* Dimension Form */}
                        {sidePaneType === 'dimension' && (
                          <div className="space-y-4">
                            <div>
                              <label className="block text-sm font-medium text-neutral-700 mb-2">Column</label>
                              <div className="relative">
                                <button
                                  type="button"
                                  onClick={() => setColumnDropdownOpen(prev => !prev)}
                                  className="w-full px-3 py-2 border border-neutral-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-left flex items-center justify-between bg-white"
                                >
                                  {editingItem?.columnName ? (
                                    <span className="flex items-center gap-2">
                                      {getColIcon((currentTable?.columns as any[])?.find(c => c.name === editingItem.columnName)?.type || '')}
                                      <span className="text-neutral-800">{editingItem.columnName}</span>
                                      <span className="text-xs text-neutral-400 ml-1">{(currentTable?.columns as any[])?.find(c => c.name === editingItem.columnName)?.type}</span>
                                    </span>
                                  ) : (
                                    <span className="text-neutral-400">Select a column...</span>
                                  )}
                                  <ChevronDown className="w-4 h-4 text-neutral-400 flex-shrink-0" />
                                </button>
                                {columnDropdownOpen && (
                                  <div className="absolute z-50 w-full mt-1 bg-white border border-neutral-200 rounded shadow-lg max-h-48 overflow-y-auto">
                                    {(currentTable?.columns as any[] || []).map((col: any) => (
                                      <button
                                        key={col.name}
                                        type="button"
                                        onClick={() => { setEditingItem({ ...editingItem, columnName: col.name }); setColumnDropdownOpen(false); }}
                                        className={`w-full px-3 py-2 text-left text-sm hover:bg-neutral-50 flex items-center gap-2 ${editingItem?.columnName === col.name ? 'bg-blue-50' : ''}`}
                                      >
                                        {getColIcon(col.type)}
                                        <span className="flex-1 text-neutral-800">{col.name}</span>
                                        <span className="text-xs text-neutral-400">{col.type}</span>
                                      </button>
                                    ))}
                                  </div>
                                )}
                              </div>
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-neutral-700 mb-2">Logical Name <span className="text-neutral-400 font-normal text-xs">(optional)</span></label>
                              <input type="text" value={editingItem?.logicalName || ''} onChange={(e) => setEditingItem({ ...editingItem, logicalName: e.target.value })} className="w-full px-3 py-2 border border-neutral-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent" placeholder="e.g., Customer Name" />
                              <p className="text-xs text-neutral-500 mt-1">Human-readable name shown in reports and queries</p>
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-neutral-700 mb-2">Synonyms</label>
                              <input type="text" value={editingItem?.synonyms || ''} onChange={(e) => setEditingItem({ ...editingItem, synonyms: e.target.value })} className="w-full px-3 py-2 border border-neutral-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent" placeholder="e.g., name, customer, client" />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-neutral-700 mb-2">Description</label>
                              <textarea value={editingItem?.description || ''} onChange={(e) => setEditingItem({ ...editingItem, description: e.target.value })} rows={3} className="w-full px-3 py-2 border border-neutral-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none" placeholder="Describe this dimension..." />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-neutral-700 mb-2">Key Type</label>
                              <select value={editingItem?.keyType || 'none'} onChange={(e) => setEditingItem({ ...editingItem, keyType: e.target.value, compositeKeyGroup: '' })} className="w-full px-3 py-2 border border-neutral-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent">
                                <option value="none">None</option>
                                <option value="primary">Primary Key</option>
                                <option value="foreign">Foreign Key</option>
                                <option value="composite">Composite Key</option>
                              </select>
                            </div>
                            {editingItem?.keyType === 'composite' && (
                              <div>
                                <label className="block text-sm font-medium text-neutral-700 mb-2">Composite Key Group</label>
                                <input type="text" value={editingItem?.compositeKeyGroup || ''} onChange={(e) => setEditingItem({ ...editingItem, compositeKeyGroup: e.target.value })} className="w-full px-3 py-2 border border-neutral-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent" placeholder="e.g., order_product_pk" />
                                <p className="text-xs text-neutral-500 mt-1">Group name shared by all columns that together form this composite key</p>
                              </div>
                            )}
                            <div>
                              <label className="block text-sm font-medium text-neutral-700 mb-2">Data Type</label>
                              <select value={editingItem?.dataType || 'STRING'} onChange={(e) => setEditingItem({ ...editingItem, dataType: e.target.value })} className="w-full px-3 py-2 border border-neutral-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent">
                                <option value="STRING">STRING</option>
                                <option value="INTEGER">INTEGER</option>
                                <option value="DECIMAL">DECIMAL</option>
                                <option value="DATE">DATE</option>
                                <option value="BOOLEAN">BOOLEAN</option>
                              </select>
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-neutral-700 mb-2">Null Behavior</label>
                              <input
                                type="text"
                                value={editingItem?.nullBehavior || ''}
                                onChange={(e) => setEditingItem({ ...editingItem, nullBehavior: e.target.value })}
                                className="w-full px-3 py-2 border border-neutral-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                placeholder="e.g., Null means no value assigned yet"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-neutral-700 mb-2">Format</label>
                              <input
                                type="text"
                                value={editingItem?.units || ''}
                                onChange={(e) => setEditingItem({ ...editingItem, units: e.target.value })}
                                className="w-full px-3 py-2 border border-neutral-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                placeholder="e.g., ORD-XXXXX, CUST-000001, 6-digit numeric"
                              />
                            </div>
                            <div>
                              <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={editingItem?.isEnum || false}
                                  onChange={(e) => setEditingItem({ ...editingItem, isEnum: e.target.checked })}
                                  className="w-4 h-4 text-blue-600 border-neutral-300 rounded focus:ring-2 focus:ring-blue-500"
                                />
                                <span className="text-sm font-medium text-neutral-700">Is Enum</span>
                              </label>
                              <p className="text-xs text-neutral-500 mt-1 ml-6">Column has a fixed set of values — AI will only use values that exist in the data, never guess</p>
                            </div>
                          </div>
                        )}

                        {/* Measure Form */}
                        {sidePaneType === 'measure' && (
                          <div className="space-y-4">
                            <div>
                              <label className="block text-sm font-medium text-neutral-700 mb-2">Column</label>
                              <div className="relative">
                                <button
                                  type="button"
                                  onClick={() => setColumnDropdownOpen(prev => !prev)}
                                  className="w-full px-3 py-2 border border-neutral-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-left flex items-center justify-between bg-white"
                                >
                                  {editingItem?.columnName ? (
                                    <span className="flex items-center gap-2">
                                      {getColIcon((currentTable?.columns as any[])?.find(c => c.name === editingItem.columnName)?.type || '')}
                                      <span className="text-neutral-800">{editingItem.columnName}</span>
                                      <span className="text-xs text-neutral-400 ml-1">{(currentTable?.columns as any[])?.find(c => c.name === editingItem.columnName)?.type}</span>
                                    </span>
                                  ) : (
                                    <span className="text-neutral-400">Select a column...</span>
                                  )}
                                  <ChevronDown className="w-4 h-4 text-neutral-400 flex-shrink-0" />
                                </button>
                                {columnDropdownOpen && (
                                  <div className="absolute z-50 w-full mt-1 bg-white border border-neutral-200 rounded shadow-lg max-h-48 overflow-y-auto">
                                    {(currentTable?.columns as any[] || []).map((col: any) => (
                                      <button
                                        key={col.name}
                                        type="button"
                                        onClick={() => { setEditingItem({ ...editingItem, columnName: col.name }); setColumnDropdownOpen(false); }}
                                        className={`w-full px-3 py-2 text-left text-sm hover:bg-neutral-50 flex items-center gap-2 ${editingItem?.columnName === col.name ? 'bg-blue-50' : ''}`}
                                      >
                                        {getColIcon(col.type)}
                                        <span className="flex-1 text-neutral-800">{col.name}</span>
                                        <span className="text-xs text-neutral-400">{col.type}</span>
                                      </button>
                                    ))}
                                  </div>
                                )}
                              </div>
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-neutral-700 mb-2">Logical Name <span className="text-neutral-400 font-normal text-xs">(optional)</span></label>
                              <input type="text" value={editingItem?.logicalName || ''} onChange={(e) => setEditingItem({ ...editingItem, logicalName: e.target.value })} className="w-full px-3 py-2 border border-neutral-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent" placeholder="e.g., Order Amount" />
                              <p className="text-xs text-neutral-500 mt-1">Human-readable name shown in reports and queries</p>
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-neutral-700 mb-2">Synonyms</label>
                              <input type="text" value={editingItem?.synonyms || ''} onChange={(e) => setEditingItem({ ...editingItem, synonyms: e.target.value })} className="w-full px-3 py-2 border border-neutral-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent" placeholder="e.g., total, amount, value" />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-neutral-700 mb-2">Description</label>
                              <textarea value={editingItem?.description || ''} onChange={(e) => setEditingItem({ ...editingItem, description: e.target.value })} rows={3} className="w-full px-3 py-2 border border-neutral-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none" placeholder="Describe this measure..." />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-neutral-700 mb-2">Data Type</label>
                              <select value={editingItem?.dataType || 'DECIMAL'} onChange={(e) => setEditingItem({ ...editingItem, dataType: e.target.value })} className="w-full px-3 py-2 border border-neutral-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent">
                                <option value="DECIMAL">DECIMAL</option>
                                <option value="INTEGER">INTEGER</option>
                                <option value="FLOAT">FLOAT</option>
                              </select>
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-neutral-700 mb-2">Units</label>
                              <input type="text" value={editingItem?.units || ''} onChange={(e) => setEditingItem({ ...editingItem, units: e.target.value })} className="w-full px-3 py-2 border border-neutral-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent" placeholder="e.g., USD, count, percentage" />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-neutral-700 mb-2">Sentiment</label>
                              <select value={editingItem?.sentiment || 'neutral'} onChange={(e) => setEditingItem({ ...editingItem, sentiment: e.target.value })} className="w-full px-3 py-2 border border-neutral-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent">
                                <option value="positive">Positive — higher values are better (e.g., Revenue)</option>
                                <option value="negative">Negative — lower values are better (e.g., Refunds)</option>
                                <option value="neutral">Neutral — no directional preference (e.g., Quantity)</option>
                              </select>
                              <p className="text-xs text-neutral-500 mt-1">Helps the AI interpret whether increases are good or bad for this measure.</p>
                            </div>
                            <div className="pt-2 border-t border-neutral-200">
                              <p className="text-xs font-semibold text-neutral-500 uppercase tracking-wider mb-3">Data Profile <span className="font-normal normal-case text-neutral-400">— prevents scale/range errors</span></p>
                              <div className="grid grid-cols-2 gap-3">
                                <div>
                                  <label className="block text-xs font-medium text-neutral-600 mb-1">Min Value</label>
                                  <input type="text" value={editingItem?.minValue || ''} onChange={(e) => setEditingItem({ ...editingItem, minValue: e.target.value })} className="w-full px-2 py-1.5 border border-neutral-300 rounded text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent" placeholder="e.g., 0" />
                                </div>
                                <div>
                                  <label className="block text-xs font-medium text-neutral-600 mb-1">Max Value</label>
                                  <input type="text" value={editingItem?.maxValue || ''} onChange={(e) => setEditingItem({ ...editingItem, maxValue: e.target.value })} className="w-full px-2 py-1.5 border border-neutral-300 rounded text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent" placeholder="e.g., 1000000" />
                                </div>
                                <div className="col-span-2">
                                  <label className="block text-xs font-medium text-neutral-600 mb-1">Null Rate %</label>
                                  <input type="text" value={editingItem?.nullRate || ''} onChange={(e) => setEditingItem({ ...editingItem, nullRate: e.target.value })} className="w-full px-2 py-1.5 border border-neutral-300 rounded text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent" placeholder="e.g., 0% (never null for revenue)" />
                                </div>
                              </div>
                            </div>
                          </div>
                        )}

                        {/* Formula Form */}
                        {sidePaneType === 'formula' && (
                          <div className="space-y-4">
                            <div>
                              <label className="block text-sm font-medium text-neutral-700 mb-2">Formula Name</label>
                              <input type="text" value={editingItem?.name || ''} onChange={(e) => setEditingItem({ ...editingItem, name: e.target.value })} className="w-full px-3 py-2 border border-neutral-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent" placeholder="e.g., Total Revenue" />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-neutral-700 mb-2">Synonyms</label>
                              <input type="text" value={editingItem?.synonyms || ''} onChange={(e) => setEditingItem({ ...editingItem, synonyms: e.target.value })} className="w-full px-3 py-2 border border-neutral-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent" placeholder="e.g., total revenue, sales amount, income" />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-neutral-700 mb-2">Description</label>
                              <textarea value={editingItem?.description || ''} onChange={(e) => setEditingItem({ ...editingItem, description: e.target.value })} rows={3} className="w-full px-3 py-2 border border-neutral-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none" placeholder="Describe this formula..." />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-neutral-700 mb-2">Expression</label>
                              <textarea value={editingItem?.expression || ''} onChange={(e) => { setEditingItem({ ...editingItem, expression: e.target.value }); setExprValidation(null); }} onBlur={(e) => setExprValidation(validateSql(e.target.value))} rows={4} className={`w-full px-3 py-2 border rounded text-sm focus:outline-none focus:ring-2 focus:border-transparent resize-none font-mono ${exprValidation ? (exprValidation.valid ? 'border-green-400 focus:ring-green-400' : 'border-red-400 focus:ring-red-400') : 'border-neutral-300 focus:ring-blue-500'}`} placeholder="e.g., SUM(Order Amount)" />
                              {exprValidation && <p className={`text-xs mt-1 ${exprValidation.valid ? 'text-green-600' : 'text-red-500'}`}>{exprValidation.message}</p>}
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-neutral-700 mb-2">Sentiment</label>
                              <select value={editingItem?.sentiment || 'neutral'} onChange={(e) => setEditingItem({ ...editingItem, sentiment: e.target.value })} className="w-full px-3 py-2 border border-neutral-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent">
                                <option value="positive">Positive — higher values are better (e.g., Revenue)</option>
                                <option value="negative">Negative — lower values are better (e.g., Refunds)</option>
                                <option value="neutral">Neutral — no directional preference (e.g., Quantity)</option>
                              </select>
                              <p className="text-xs text-neutral-500 mt-1">Helps the AI interpret whether increases are good or bad for this formula.</p>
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
                              <p className="text-xs text-neutral-500 mb-2">Select dimensions in order from broadest to most specific</p>
                              <div className="space-y-2">
                                {(editingItem?.levels || ['']).map((level: string, idx: number) => (
                                  <div key={idx} className="flex items-center gap-2">
                                    <span className="text-xs text-neutral-400 w-14 shrink-0">Level {idx + 1}</span>
                                    <select
                                      value={level}
                                      onChange={(e) => {
                                        const newLevels = [...(editingItem?.levels || [''])];
                                        newLevels[idx] = e.target.value;
                                        setEditingItem({ ...editingItem, levels: newLevels });
                                      }}
                                      className="flex-1 px-3 py-2 border border-neutral-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
                                    >
                                      <option value="">— Select dimension —</option>
                                      {currentTable.dimensions.map((dim: any) => (
                                        <option key={dim.id} value={dim.columnName}>{dim.columnName}</option>
                                      ))}
                                    </select>
                                    {idx > 0 && (
                                      <button
                                        onClick={() => {
                                          const newLevels = (editingItem?.levels || ['']).filter((_: any, i: number) => i !== idx);
                                          setEditingItem({ ...editingItem, levels: newLevels });
                                        }}
                                        className="text-red-600 hover:text-red-800 shrink-0"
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
                                onChange={(e) => { setEditingItem({ ...editingItem, expression: e.target.value }); setExprValidation(null); }}
                                onBlur={(e) => setExprValidation(validateSql(e.target.value))}
                                rows={4}
                                className={`w-full px-3 py-2 border rounded text-sm focus:outline-none focus:ring-2 focus:border-transparent resize-none font-mono ${exprValidation ? (exprValidation.valid ? 'border-green-400 focus:ring-green-400' : 'border-red-400 focus:ring-red-400') : 'border-neutral-300 focus:ring-blue-500'}`}
                                placeholder="e.g., SUM(Order Amount) / COUNT(DISTINCT Order ID)"
                              />
                              {exprValidation && <p className={`text-xs mt-1 ${exprValidation.valid ? 'text-green-600' : 'text-red-500'}`}>{exprValidation.message}</p>}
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
                                onChange={(e) => { setEditingItem({ ...editingItem, expression: e.target.value }); setExprValidation(null); }}
                                onBlur={(e) => setExprValidation(validateSql(e.target.value))}
                                rows={4}
                                className={`w-full px-3 py-2 border rounded text-sm focus:outline-none focus:ring-2 focus:border-transparent resize-none font-mono ${exprValidation ? (exprValidation.valid ? 'border-green-400 focus:ring-green-400' : 'border-red-400 focus:ring-red-400') : 'border-neutral-300 focus:ring-blue-500'}`}
                                placeholder="e.g., (SUM(Orders.Order Amount) - SUM(Orders.Order Amount, previous_period)) / SUM(Orders.Order Amount, previous_period)"
                              />
                              {exprValidation && <p className={`text-xs mt-1 ${exprValidation.valid ? 'text-green-600' : 'text-red-500'}`}>{exprValidation.message}</p>}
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
                    <div>
                        <div className="flex items-center justify-between mb-4">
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
                                    <div className="flex items-center gap-2 mb-1">
                                      <h5 className="text-sm font-medium text-neutral-900">{formula.name}</h5>
                                      {formula.sentiment === 'positive' ? (
                                        <TrendingUp className="w-4 h-4 text-green-600" />
                                      ) : formula.sentiment === 'negative' ? (
                                        <TrendingDown className="w-4 h-4 text-red-600" />
                                      ) : (
                                        <Minus className="w-4 h-4 text-neutral-400" />
                                      )}
                                    </div>
                                    <div className="flex items-center gap-2 flex-wrap">
                                      {formula.type && (
                                        <span className="inline-flex items-center px-2 py-0.5 bg-blue-100 text-blue-700 rounded text-xs font-medium">
                                          {formula.type.charAt(0).toUpperCase() + formula.type.slice(1)}
                                        </span>
                                      )}
                                      {formula.format && (
                                        <span className="inline-flex items-center px-2 py-0.5 bg-neutral-100 text-neutral-700 rounded text-xs font-medium">
                                          Format: {formula.format}
                                        </span>
                                      )}
                                    </div>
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

                  </div>

                  {/* Side Pane for Metrics Tab */}
                  {sidePaneOpen && sidePaneType === 'aggregateFormula' && (
                    <div className="fixed right-0 top-[60px] bottom-0 w-[400px] bg-white border-l border-neutral-300 shadow-lg flex flex-col z-50">
                      <div className="px-6 py-4 border-b border-neutral-300 flex items-center justify-between">
                        <h3 className="text-lg font-medium text-neutral-900">
                          {editingIndex >= 0 ? 'Edit' : 'Add'} Aggregate Formula
                        </h3>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => setEditingItem((prev: any) => ({ ...prev, ...getAiAutoFill(sidePaneType) }))}
                            className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-violet-700 bg-violet-50 border border-violet-200 rounded-lg hover:bg-violet-100 transition-colors"
                          >
                            <Wand2 className="w-3.5 h-3.5" /> Auto Generate
                          </button>
                          <button onClick={closeSidePane} className="text-neutral-500 hover:text-neutral-700">
                            <X className="w-5 h-5" />
                          </button>
                        </div>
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
                              <label className="block text-sm font-medium text-neutral-700 mb-2">Type</label>
                              <select
                                value={editingItem?.type || 'simple'}
                                onChange={(e) => { setEditingItem({ ...editingItem, type: e.target.value }); setExprValidation(null); }}
                                className="w-full px-3 py-2 border border-neutral-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                              >
                                <option value="simple">Simple</option>
                                <option value="ratio">Ratio</option>
                                <option value="derived">Derived</option>
                                <option value="cumulative">Cumulative</option>
                              </select>
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-neutral-700 mb-2">Expression</label>
                              <textarea
                                value={editingItem?.expression || ''}
                                onChange={(e) => { setEditingItem({ ...editingItem, expression: e.target.value }); setExprValidation(null); }}
                                onBlur={(e) => setExprValidation(validateExpression(e.target.value, editingItem?.type || 'simple'))}
                                rows={4}
                                className={`w-full px-3 py-2 border rounded text-sm focus:outline-none focus:ring-2 focus:border-transparent resize-none font-mono ${exprValidation ? (exprValidation.valid ? 'border-green-400 focus:ring-green-400' : 'border-red-400 focus:ring-red-400') : 'border-neutral-300 focus:ring-blue-500'}`}
                                placeholder={
                                  editingItem?.type === 'ratio' ? 'e.g., SUM(revenue) / COUNT(orders)' :
                                  editingItem?.type === 'derived' ? 'e.g., total_revenue - cost_of_goods' :
                                  editingItem?.type === 'cumulative' ? 'e.g., SUM(order_amount)' :
                                  'e.g., SUM(order_amount)'
                                }
                              />
                              {exprValidation && (
                                <p className={`text-xs mt-1 ${exprValidation.valid ? 'text-green-600' : 'text-red-500'}`}>
                                  {exprValidation.message}
                                </p>
                              )}
                            </div>
                            <div className="pt-2 border-t border-neutral-200">
                              <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={editingItem?.isNonAdditive || false}
                                  onChange={(e) => setEditingItem({ ...editingItem, isNonAdditive: e.target.checked })}
                                  className="w-4 h-4 text-neutral-600 border-neutral-300 rounded focus:ring-2 focus:ring-blue-500"
                                />
                                <span className="text-sm font-medium text-neutral-700">Non-Additive</span>
                              </label>
                              <p className="text-xs text-neutral-500 mt-1 ml-6">Mark if this metric cannot be summed across dimensions (e.g., distinct counts, snapshots). Prevents LLM from aggregating incorrectly.</p>
                              {editingItem?.isNonAdditive && (
                                <div className="mt-3">
                                  <label className="block text-sm font-medium text-neutral-700 mb-2">Non-Additive Dimensions</label>
                                  <input
                                    type="text"
                                    value={editingItem?.nonAdditiveDimensions || ''}
                                    onChange={(e) => setEditingItem({ ...editingItem, nonAdditiveDimensions: e.target.value })}
                                    className="w-full px-3 py-2 border border-neutral-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                    placeholder="e.g., Customer ID, User ID"
                                  />
                                  <p className="text-xs text-neutral-500 mt-1">Dimensions across which this metric cannot be aggregated.</p>
                                </div>
                              )}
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
                                onChange={(e) => { setEditingItem({ ...editingItem, expression: e.target.value }); setExprValidation(null); }}
                                onBlur={(e) => setExprValidation(validateSql(e.target.value))}
                                rows={4}
                                className={`w-full px-3 py-2 border rounded text-sm focus:outline-none focus:ring-2 focus:border-transparent resize-none font-mono ${exprValidation ? (exprValidation.valid ? 'border-green-400 focus:ring-green-400' : 'border-red-400 focus:ring-red-400') : 'border-neutral-300 focus:ring-blue-500'}`}
                                placeholder="e.g., (SUM(Orders.Order Amount) - SUM(Orders.Order Amount, previous_period)) / SUM(Orders.Order Amount, previous_period)"
                              />
                              {exprValidation && <p className={`text-xs mt-1 ${exprValidation.valid ? 'text-green-600' : 'text-red-500'}`}>{exprValidation.message}</p>}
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

            {/* Side Pane for Relationships */}
            {sidePaneOpen && sidePaneType === 'relationship' && (
              <div className="fixed right-0 top-[60px] bottom-0 w-[400px] bg-white border-l border-neutral-300 shadow-lg flex flex-col z-50">
                <div className="px-6 py-4 border-b border-neutral-300 flex items-center justify-between">
                  <h3 className="text-lg font-medium text-neutral-900">
                    Add Relationship
                  </h3>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setEditingItem((prev: any) => ({ ...prev, ...getAiAutoFill(sidePaneType) }))}
                      className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-violet-700 bg-violet-50 border border-violet-200 rounded-lg hover:bg-violet-100 transition-colors"
                    >
                      <Wand2 className="w-3.5 h-3.5" /> Auto Generate
                    </button>
                    <button onClick={closeSidePane} className="text-neutral-500 hover:text-neutral-700">
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto p-6">
                  {relationshipStep === 1 ? (
                    <div className="space-y-1.5">
                      {/* Create new lookup button */}
                      <button
                        type="button"
                        onClick={() => {
                          setIsCustomLookup(true);
                          setSelectedLookup(null);
                          setRelationshipStep(2);
                        }}
                        className="w-full flex items-center gap-2 px-3 py-2.5 border border-dashed border-blue-400 rounded-lg text-blue-600 hover:bg-blue-50 transition-colors text-sm font-medium"
                      >
                        <Plus className="w-4 h-4" />
                        Create a new lookup
                      </button>

                      {(() => {
                        const allLookups = getSuggestedLookups();
                        return tables.map((tbl) => {
                          const tblKey = `sp::${tbl.id}`;
                          const isCollapsed = collapsedRelTables.has(tblKey);
                          const tblLookups = allLookups.filter(l => l.fromTable === tbl.name);
                          return (
                            <div key={tbl.id} className="border border-neutral-200 rounded-lg overflow-hidden">
                              <button
                                type="button"
                                onClick={() => setCollapsedRelTables(prev => { const n = new Set(prev); n.has(tblKey) ? n.delete(tblKey) : n.add(tblKey); return n; })}
                                className="w-full flex items-center justify-between px-3 py-2.5 bg-neutral-50 hover:bg-neutral-100 transition-colors text-left"
                              >
                                <div className="flex items-center gap-2">
                                  <span className="text-sm font-medium text-neutral-900">{tbl.name}</span>
                                  <span className="text-xs text-neutral-400 bg-neutral-200 rounded-full px-1.5 py-0.5">{tblLookups.length}</span>
                                </div>
                                <ChevronDown className={`w-3.5 h-3.5 text-neutral-400 transition-transform duration-200 ${isCollapsed ? '-rotate-90' : ''}`} />
                              </button>
                              {!isCollapsed && (
                                <div className="px-3 py-2 bg-white space-y-1.5">
                                  {tblLookups.length === 0 ? (
                                    <p className="text-xs text-neutral-400 italic py-1">No lookups available</p>
                                  ) : tblLookups.map(lookup => (
                                    <button
                                      key={lookup.id}
                                      type="button"
                                      onClick={() => {
                                        setSelectedLookup(lookup);
                                        setEditingItem((prev: any) => ({ ...prev, customFromTable: lookup.fromTable, customFromColumn: lookup.fromColumn, customToTable: lookup.toTable, customToColumn: lookup.toColumn }));
                                        const paths = getAvailablePathsForLookup(lookup);
                                        setAvailablePaths(paths);
                                        if (paths.length > 0) setSelectedPath(paths[0].id);
                                        setRelationshipStep(2);
                                      }}
                                      className="w-full text-left border border-neutral-200 rounded-lg px-3 py-2 hover:bg-blue-50 hover:border-blue-300 transition-colors"
                                    >
                                      <div className="flex items-center gap-1.5 flex-wrap">
                                        <span className="text-xs font-mono text-neutral-700">{lookup.fromTable}.<span className="font-semibold">{lookup.fromColumn}</span></span>
                                        <span className="text-neutral-400 text-xs">→</span>
                                        <span className="text-xs font-mono text-neutral-700">{lookup.toTable}.<span className="font-semibold">{lookup.toColumn}</span></span>
                                      </div>
                                    </button>
                                  ))}
                                </div>
                              )}
                            </div>
                          );
                        });
                      })()}

                    </div>
                  ) : (
                    <div>
                      <button
                        onClick={() => {
                          setRelationshipStep(1);
                          setSelectedLookup(null);
                          setIsCustomLookup(false);
                        }}
                        className="text-sm text-blue-600 hover:text-blue-700 mb-4 flex items-center gap-1"
                      >
                        <ArrowLeft className="w-4 h-4" />
                        Back to Lookups
                      </button>

                      {/* Unified lookup form */}
                      <div className="space-y-3 mb-6">
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="block text-xs font-medium text-neutral-600 mb-1">From Table</label>
                            <select
                              value={editingItem?.customFromTable || ''}
                              onChange={(e) => setEditingItem({ ...editingItem, customFromTable: e.target.value, customFromColumn: '' })}
                              className="w-full px-2 py-1.5 border border-neutral-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                            >
                              <option value="">Select table...</option>
                              {tables.map(t => <option key={t.id} value={t.name}>{t.name}</option>)}
                            </select>
                          </div>
                          <div>
                            <label className="block text-xs font-medium text-neutral-600 mb-1">From Column</label>
                            <select
                              value={editingItem?.customFromColumn || ''}
                              onChange={(e) => setEditingItem({ ...editingItem, customFromColumn: e.target.value })}
                              className="w-full px-2 py-1.5 border border-neutral-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                            >
                              <option value="">Select column...</option>
                              {(tables.find(t => t.name === editingItem?.customFromTable)?.columns as any[] || []).map((c: any) => (
                                <option key={c.name} value={c.name}>{c.name}</option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <label className="block text-xs font-medium text-neutral-600 mb-1">To Table</label>
                            <select
                              value={editingItem?.customToTable || ''}
                              onChange={(e) => setEditingItem({ ...editingItem, customToTable: e.target.value, customToColumn: '' })}
                              className="w-full px-2 py-1.5 border border-neutral-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                            >
                              <option value="">Select table...</option>
                              {tables.map(t => <option key={t.id} value={t.name}>{t.name}</option>)}
                            </select>
                          </div>
                          <div>
                            <label className="block text-xs font-medium text-neutral-600 mb-1">To Column</label>
                            <select
                              value={editingItem?.customToColumn || ''}
                              onChange={(e) => setEditingItem({ ...editingItem, customToColumn: e.target.value })}
                              className="w-full px-2 py-1.5 border border-neutral-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                            >
                              <option value="">Select column...</option>
                              {(tables.find(t => t.name === editingItem?.customToTable)?.columns as any[] || []).map((c: any) => (
                                <option key={c.name} value={c.name}>{c.name}</option>
                              ))}
                            </select>
                          </div>
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-neutral-600 mb-1">Relationship Name</label>
                          <input
                            type="text"
                            value={editingItem?.synonym || ''}
                            onChange={(e) => setEditingItem({ ...editingItem, synonym: e.target.value })}
                            className="w-full px-3 py-2 border border-neutral-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            placeholder="e.g. places, belongs to, contains"
                          />
                        </div>
                      </div>

                      <div className="space-y-4">
                        {availablePaths.length > 1 && (
                          <div>
                            <label className="block text-sm font-medium text-neutral-700 mb-2">
                              Relationship Path
                              <span className="ml-1 text-xs font-normal text-neutral-500">
                                ({availablePaths.length} options available)
                              </span>
                            </label>
                            <select
                              value={selectedPath}
                              onChange={(e) => {
                                setSelectedPath(e.target.value);
                                const path = availablePaths.find(p => p.id === e.target.value);
                                if (path) {
                                  setSelectedLookup({
                                    ...selectedLookup,
                                    fromColumn: path.fromColumn,
                                    toColumn: path.toColumn,
                                    pathType: path.type,
                                    intermediateSteps: path.intermediateSteps
                                  });
                                }
                              }}
                              className="w-full px-3 py-2 border border-neutral-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            >
                              {availablePaths.map(path => (
                                <option key={path.id} value={path.id}>
                                  {path.label}
                                </option>
                              ))}
                            </select>
                            {availablePaths.find(p => p.id === selectedPath)?.type === 'indirect' && (
                              <p className="text-xs text-amber-600 mt-1 flex items-start gap-1">
                                <span>⚠️</span>
                                <span>This path uses intermediate tables. Complex joins may affect query performance.</span>
                              </p>
                            )}
                          </div>
                        )}

                        <div>
                          <label className="block text-sm font-medium text-neutral-700 mb-2">Cardinality</label>
                          <select
                            value={editingItem?.cardinality || 'one-to-many'}
                            onChange={(e) => setEditingItem({ ...editingItem, cardinality: e.target.value })}
                            className="w-full px-3 py-2 border border-neutral-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          >
                            <option value="one-to-one">One-to-One</option>
                            <option value="one-to-many">One-to-Many</option>
                            <option value="many-to-one">Many-to-One</option>
                            <option value="many-to-many">Many-to-Many</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-neutral-700 mb-2">Join Type</label>
                          <select
                            value={editingItem?.joinType || 'left_outer'}
                            onChange={(e) => setEditingItem({ ...editingItem, joinType: e.target.value })}
                            className="w-full px-3 py-2 border border-neutral-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          >
                            <option value="left_outer">LEFT OUTER — keep all rows from left table</option>
                            <option value="inner">INNER — only matching rows on both sides</option>
                            <option value="full_outer">FULL OUTER — keep all rows from both tables</option>
                            <option value="cross">CROSS — every combination (use with caution)</option>
                          </select>
                          <p className="text-xs text-neutral-500 mt-1">Affects NULL handling in results. Wrong join type is a top NL→SQL error (ICL Errors Study, 2025).</p>
                        </div>
                      </div>
                        {relationshipStep === 2 && renderAiCopilotBody(true)}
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
                  {relationshipStep === 2 && (
                    <button
                      onClick={saveSidePaneItem}
                      className="flex-1 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition-colors text-sm font-medium"
                    >
                      Save
                    </button>
                  )}
                </div>
              </div>
            )}

        {/* AI Copilot Floating UI */}
        {activeTab !== 'overview' && !sidePaneOpen && (
          <div className="fixed bottom-6 right-6 z-50">
            <button
              onClick={() => setAiHelperOpen(!aiHelperOpen)}
              className={`w-14 h-14 rounded-full shadow-2xl flex items-center justify-center transition-all transform hover:scale-110 active:scale-95 ${
                aiHelperOpen ? 'bg-neutral-800 text-white animate-spin-slow' : 'bg-gradient-to-tr from-violet-600 to-indigo-600 text-white'
              }`}
            >
              {aiHelperOpen ? <X className="w-6 h-6" /> : <Sparkles className="w-6 h-6" />}
            </button>

            {aiHelperOpen && (
              <div className="absolute bottom-16 right-0 w-[380px] bg-white border border-neutral-200 rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-300">
                <div className="bg-neutral-900 px-4 py-3 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="bg-violet-500/20 p-1.5 rounded-lg">
                      <Wand2 className="w-4 h-4 text-violet-400" />
                    </div>
                    <span className="text-sm font-semibold text-white">AI Copilot</span>
                  </div>
                  <button onClick={() => setAiHelperOpen(false)} className="text-neutral-400 hover:text-white transition-colors">
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="bg-violet-50 px-4 py-2 border-b border-violet-100 flex items-center gap-2">
                  <Zap className="w-3 h-3 text-violet-600 fill-violet-600" />
                  <span className="text-[11px] font-bold text-violet-800 uppercase tracking-wider">Contextual Suggestions</span>
                </div>
                {renderAiCopilotBody()}
              </div>
            )}
          </div>
        )}

        {/* Right Panel: YAML Editor / Chat */}
        <div className={`flex-shrink-0 border-l border-neutral-200 flex flex-col bg-white transition-all duration-200 ${rightPanelCollapsed ? 'w-10' : 'w-[420px]'}`}>
          {/* Panel Header with Toggle */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-neutral-200 bg-neutral-50">
            {!rightPanelCollapsed && (
              <span className="text-sm font-semibold text-neutral-700">
                {rightPanelMode === 'yaml' ? 'YAML Editor' : 'Test Chat'}
              </span>
            )}
            <div className={`flex items-center gap-2 ${rightPanelCollapsed ? 'w-full justify-center' : 'ml-auto'}`}>
              {/* Toggle Switch */}
              {!rightPanelCollapsed && <div className="flex items-center gap-1 bg-neutral-200 rounded-full p-0.5">
                <button
                  onClick={() => setRightPanelMode('yaml')}
                  className={`px-3 py-1 text-xs font-medium rounded-full transition-all ${
                    rightPanelMode === 'yaml'
                      ? 'bg-white text-neutral-800 shadow-sm'
                      : 'text-neutral-500 hover:text-neutral-700'
                  }`}
                >
                  YAML
                </button>
                <button
                  onClick={() => setRightPanelMode('chat')}
                  className={`px-3 py-1 text-xs font-medium rounded-full transition-all ${
                    rightPanelMode === 'chat'
                      ? 'bg-white text-neutral-800 shadow-sm'
                      : 'text-neutral-500 hover:text-neutral-700'
                  }`}
                >
                  Chat
                </button>
              </div>}
              <button
                onClick={() => setRightPanelCollapsed(!rightPanelCollapsed)}
                className="text-neutral-500 hover:text-neutral-700 transition-colors"
                title={rightPanelCollapsed ? 'Expand panel' : 'Collapse panel'}
              >
                <ChevronRight className={`w-4 h-4 transition-transform duration-200 ${rightPanelCollapsed ? '' : 'rotate-180'}`} />
              </button>
            </div>
          </div>

          {/* YAML Mode */}
          {!rightPanelCollapsed && rightPanelMode === 'yaml' && (
            <div className="flex-1 flex flex-col min-h-0">
              {yamlError && (
                <div className="px-3 py-2 bg-red-50 border-b border-red-200 text-xs text-red-600 font-mono">
                  {yamlError}
                </div>
              )}
              <textarea
                className="flex-1 w-full p-4 font-mono text-xs text-neutral-800 bg-neutral-50 resize-none focus:outline-none focus:bg-white border-0"
                value={yamlContent}
                onChange={e => handleYamlChange(e.target.value)}
                onBlur={handleYamlBlur}
                spellCheck={false}
                placeholder="# YAML will appear here once you add config..."
              />
            </div>
          )}

          {/* Chat Mode */}
          {!rightPanelCollapsed && rightPanelMode === 'chat' && (
            <div className="flex-1 flex flex-col min-h-0">
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {chatMessages.map((msg, i) => (
                  <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[85%] rounded-2xl px-3 py-2 text-sm leading-relaxed ${
                      msg.role === 'user'
                        ? 'bg-violet-600 text-white rounded-br-sm'
                        : 'bg-neutral-100 text-neutral-800 rounded-bl-sm'
                    }`}>
                      {msg.content}
                    </div>
                  </div>
                ))}
              </div>
              <div className="px-3 pb-3 pt-2 border-t border-neutral-200">
                <div className="flex items-center gap-2 bg-neutral-100 rounded-xl px-3 py-2">
                  <input
                    className="flex-1 bg-transparent text-sm text-neutral-800 placeholder-neutral-400 focus:outline-none"
                    placeholder="Ask about the semantic view..."
                    value={chatInput}
                    onChange={e => setChatInput(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && handleChatSend()}
                  />
                  <button
                    onClick={handleChatSend}
                    disabled={!chatInput.trim()}
                    className="text-violet-600 hover:text-violet-700 disabled:text-neutral-300 transition-colors"
                  >
                    <Send size={16} />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
          </div>{/* closes flex flex-1 overflow-hidden min-h-0 (row wrapper) */}
        </div>{/* closes flex-1 flex flex-col min-w-0 (left column) */}
    </div>
  </div>
</>
  );
}
