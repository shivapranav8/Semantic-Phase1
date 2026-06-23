import { X, Search, ChevronDown, ChevronRight, SlidersHorizontal, Calendar, Type, Hash, ToggleLeft, Check } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';

type ColumnType = 'string' | 'number' | 'date' | 'boolean';

interface Column {
  name: string;
  type: ColumnType;
}

interface TableDef {
  name: string;
  columns: Column[];
}

interface CreateSemanticLayerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (layer: {
    name: string;
    description: string;
    dataSources: string[];
    columns: Record<string, Record<string, string[]>>;
    semanticTags?: string[];
  }) => void;
  editMode?: boolean;
  initialValues?: {
    name: string;
    description: string;
    dataSources: string[];
    columns: Record<string, Record<string, string[]>>;
    semanticTags?: string[];
  };
}

function ColumnTypeIcon({ type }: { type: ColumnType }) {
  const cls = 'w-3.5 h-3.5 flex-shrink-0';
  switch (type) {
    case 'date':    return <Calendar   className={`${cls} text-green-600`} />;
    case 'number':  return <Hash       className={`${cls} text-blue-600`}  />;
    case 'boolean': return <ToggleLeft className={`${cls} text-orange-500`}/>;
    default:        return <Type       className={`${cls} text-purple-600`}/>;
  }
}

export function CreateSemanticLayerModal({ isOpen, onClose, onSubmit, editMode = false, initialValues }: CreateSemanticLayerModalProps) {
  const [step, setStep] = useState(1);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [selectedDataSources, setSelectedDataSources] = useState<string[]>([]);
  const [selectedColumns, setSelectedColumns] = useState<Record<string, Record<string, string[]>>>({});
  const [semanticTags, setSemanticTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');

  // Step 2 state
  const [expandedTables, setExpandedTables] = useState<Set<string>>(new Set());
  // Per-table search: key = `${sourceId}:${tableName}`
  const [tableSearchQueries, setTableSearchQueries] = useState<Record<string, string>>({});
  // Filter dropdown
  const [filterOpen, setFilterOpen] = useState(false);
  const [columnFilter, setColumnFilter] = useState<'all' | 'included' | 'excluded'>('all');
  const [dataTypeFilter, setDataTypeFilter] = useState<ColumnType | null>(null);
  const [dataTypeExpanded, setDataTypeExpanded] = useState(false);
  const filterRef = useRef<HTMLDivElement>(null);

  // Populate form when opening in edit mode
  useEffect(() => {
    if (isOpen && initialValues) {
      setStep(1);
      setName(initialValues.name || '');
      setDescription(initialValues.description || '');
      setSelectedDataSources(initialValues.dataSources || []);
      setSelectedColumns(initialValues.columns || {});
      setSemanticTags(initialValues.semanticTags || []);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, initialValues]);

  // Close filter dropdown on outside click
  useEffect(() => {
    if (!filterOpen) return;
    const handler = (e: MouseEvent) => {
      if (filterRef.current && !filterRef.current.contains(e.target as Node)) {
        setFilterOpen(false);
        setDataTypeExpanded(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [filterOpen]);

  const dataSources = [
    { id: 'salesforce', name: 'Salesforce CRM' },
    { id: 'zoho', name: 'Zoho Desk' },
    { id: 'quickbooks', name: 'Quickbooks' },
  ];

  const tableData: Record<string, TableDef[]> = {
    salesforce: [
      {
        name: 'Accounts',
        columns: [
          { name: 'Account_ID', type: 'string' },
          { name: 'Account_Name', type: 'string' },
          { name: 'Industry', type: 'string' },
          { name: 'Revenue', type: 'number' },
          { name: 'Created_Date', type: 'date' },
        ],
      },
      {
        name: 'Contacts',
        columns: [
          { name: 'Contact_ID', type: 'string' },
          { name: 'First_Name', type: 'string' },
          { name: 'Last_Name', type: 'string' },
          { name: 'Email', type: 'string' },
          { name: 'Phone', type: 'string' },
        ],
      },
      {
        name: 'Opportunities',
        columns: [
          { name: 'Opportunity_ID', type: 'string' },
          { name: 'Account_ID', type: 'string' },
          { name: 'Amount', type: 'number' },
          { name: 'Stage', type: 'string' },
          { name: 'Close_Date', type: 'date' },
        ],
      },
    ],
    zoho: [
      {
        name: 'Tickets',
        columns: [
          { name: 'Ticket_ID', type: 'string' },
          { name: 'Subject', type: 'string' },
          { name: 'Status', type: 'string' },
          { name: 'Priority', type: 'string' },
          { name: 'Created_Time', type: 'date' },
        ],
      },
      {
        name: 'Customers',
        columns: [
          { name: 'Customer_ID', type: 'string' },
          { name: 'Customer_Name', type: 'string' },
          { name: 'Email', type: 'string' },
          { name: 'Phone', type: 'string' },
          { name: 'Company', type: 'string' },
        ],
      },
      {
        name: 'Agents',
        columns: [
          { name: 'Agent_ID', type: 'string' },
          { name: 'Agent_Name', type: 'string' },
          { name: 'Email', type: 'string' },
          { name: 'Department', type: 'string' },
          { name: 'Role', type: 'string' },
        ],
      },
    ],
    quickbooks: [
      {
        name: 'Invoices',
        columns: [
          { name: 'Invoice_ID', type: 'string' },
          { name: 'Customer_ID', type: 'string' },
          { name: 'Amount', type: 'number' },
          { name: 'Due_Date', type: 'date' },
          { name: 'Status', type: 'string' },
        ],
      },
      {
        name: 'Payments',
        columns: [
          { name: 'Payment_ID', type: 'string' },
          { name: 'Invoice_ID', type: 'string' },
          { name: 'Amount', type: 'number' },
          { name: 'Payment_Date', type: 'date' },
          { name: 'Method', type: 'string' },
        ],
      },
      {
        name: 'Customers',
        columns: [
          { name: 'Customer_ID', type: 'string' },
          { name: 'Company_Name', type: 'string' },
          { name: 'Email', type: 'string' },
          { name: 'Balance', type: 'number' },
          { name: 'Created_Date', type: 'date' },
        ],
      },
    ],
  };

  const suggestedTags = ['customer', 'finance', 'sales', 'operations', 'support', 'marketing'];

  // ── Tag helpers ──────────────────────────────────────────────────────────────

  const addTag = (value: string) => {
    const trimmed = value.trim().toLowerCase();
    if (trimmed && !semanticTags.includes(trimmed)) {
      setSemanticTags(prev => [...prev, trimmed]);
    }
    setTagInput('');
  };

  const removeTag = (tag: string) => {
    setSemanticTags(prev => prev.filter(t => t !== tag));
  };

  const handleTagKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addTag(tagInput);
    } else if (e.key === 'Backspace' && !tagInput && semanticTags.length > 0) {
      removeTag(semanticTags[semanticTags.length - 1]);
    }
  };

  // ── Column selection helpers ─────────────────────────────────────────────────

  const toggleColumn = (sourceId: string, tableName: string, columnName: string) => {
    setSelectedColumns(prev => {
      const sourceData = prev[sourceId] || {};
      const tableColumns = sourceData[tableName] || [];
      const isSelected = tableColumns.includes(columnName);
      return {
        ...prev,
        [sourceId]: {
          ...sourceData,
          [tableName]: isSelected
            ? tableColumns.filter(c => c !== columnName)
            : [...tableColumns, columnName],
        },
      };
    });
  };

  const toggleAllColumnsForTable = (sourceId: string, tableName: string, columns: Column[]) => {
    const colNames = columns.map(c => c.name);
    setSelectedColumns(prev => {
      const sourceData = prev[sourceId] || {};
      const tableColumns = sourceData[tableName] || [];
      const allSelected = colNames.every(col => tableColumns.includes(col));
      return {
        ...prev,
        [sourceId]: {
          ...sourceData,
          [tableName]: allSelected ? [] : colNames,
        },
      };
    });
  };

  const isTableFullySelected = (sourceId: string, tableName: string, columns: Column[]) => {
    const colNames = columns.map(c => c.name);
    const tableColumns = selectedColumns[sourceId]?.[tableName] || [];
    return colNames.length > 0 && colNames.every(col => tableColumns.includes(col));
  };

  const isTablePartiallySelected = (sourceId: string, tableName: string) => {
    return (selectedColumns[sourceId]?.[tableName]?.length || 0) > 0;
  };

  const toggleTableExpansion = (tableKey: string) => {
    setExpandedTables(prev => {
      const next = new Set(prev);
      if (next.has(tableKey)) {
        next.delete(tableKey);
      } else {
        next.add(tableKey);
      }
      return next;
    });
  };

  const getFilteredColumns = (sourceId: string, tableName: string, columns: Column[]): Column[] => {
    let filtered = columns;

    // Per-table search
    const query = tableSearchQueries[`${sourceId}:${tableName}`] || '';
    if (query) {
      filtered = filtered.filter(col =>
        col.name.toLowerCase().includes(query.toLowerCase())
      );
    }

    // Global data type filter
    if (dataTypeFilter) {
      filtered = filtered.filter(col => col.type === dataTypeFilter);
    }

    // Global inclusion filter
    if (columnFilter === 'included') {
      filtered = filtered.filter(col =>
        selectedColumns[sourceId]?.[tableName]?.includes(col.name)
      );
    } else if (columnFilter === 'excluded') {
      filtered = filtered.filter(col =>
        !selectedColumns[sourceId]?.[tableName]?.includes(col.name)
      );
    }

    return filtered;
  };

  const isGlobalFilterActive = columnFilter !== 'all' || dataTypeFilter !== null;

  // ── Navigation ───────────────────────────────────────────────────────────────

  const toggleDataSource = (sourceId: string) => {
    setSelectedDataSources(prev =>
      prev.includes(sourceId)
        ? prev.filter(id => id !== sourceId)
        : [...prev, sourceId]
    );
  };

  const handleNext = (e: React.FormEvent) => {
    e.preventDefault();
    setStep(2);
  };

  const handleBack = () => setStep(1);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({ name, description, dataSources: selectedDataSources, columns: selectedColumns, semanticTags });
    onClose();
    resetForm();
  };

  const resetForm = () => {
    setStep(1);
    setName('');
    setDescription('');
    setSelectedDataSources([]);
    setSelectedColumns({});
    setSemanticTags([]);
    setTagInput('');
    setExpandedTables(new Set());
    setTableSearchQueries({});
    setColumnFilter('all');
    setDataTypeFilter(null);
    setFilterOpen(false);
    setDataTypeExpanded(false);
  };

  const handleClose = () => { onClose(); resetForm(); };

  if (!isOpen) return null;

  const dataTypes: { value: ColumnType; label: string }[] = [
    { value: 'string',  label: 'Text'    },
    { value: 'number',  label: 'Number'  },
    { value: 'date',    label: 'Date'    },
    { value: 'boolean', label: 'Boolean' },
  ];

  return (
    <div className="fixed inset-0 flex items-center justify-end z-50">
      <div className="bg-white h-full w-full max-w-lg shadow-2xl flex flex-col">

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-200">
          <div>
            <h2 className="text-lg font-medium text-neutral-900">{editMode ? 'Edit Semantic View' : 'Create Semantic View'}</h2>
            <p className="text-xs text-neutral-500 mt-1">Step {step} of 2</p>
          </div>
          <button onClick={handleClose} className="text-neutral-400 hover:text-neutral-600 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* ── Step 1: Basic Information ───────────────────────────────────────── */}
        {step === 1 && (
          <form onSubmit={handleNext} className="flex flex-col flex-1 overflow-hidden">
            <div className="px-6 py-6 space-y-6 flex-1 overflow-y-auto">

              {/* Name */}
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-neutral-700 mb-2">
                  Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter semantic view name"
                  className="w-full px-3 py-2 border border-neutral-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                  required
                />
              </div>

              {/* Description */}
              <div>
                <label htmlFor="description" className="block text-sm font-medium text-neutral-700 mb-2">
                  Description
                </label>
                <textarea
                  id="description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Enter description"
                  rows={3}
                  className="w-full px-3 py-2 border border-neutral-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm resize-none"
                />
              </div>

              {/* Semantic Tags */}
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">
                  Semantic Tags
                </label>
                <div className="w-full min-h-[40px] px-3 py-2 border border-neutral-300 rounded focus-within:ring-2 focus-within:ring-blue-500 focus-within:border-transparent flex flex-wrap gap-1.5 items-center cursor-text">
                  {semanticTags.map((tag) => (
                    <span key={tag} className="inline-flex items-center gap-1 px-2 py-0.5 bg-blue-100 text-blue-700 text-xs rounded-full font-medium">
                      {tag}
                      <button type="button" onClick={() => removeTag(tag)} className="hover:text-blue-900 transition-colors">
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                  <input
                    type="text"
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyDown={handleTagKeyDown}
                    onBlur={() => tagInput && addTag(tagInput)}
                    placeholder={semanticTags.length === 0 ? 'Add tags (press Enter or , to add)' : ''}
                    className="flex-1 min-w-[140px] outline-none text-sm bg-transparent"
                  />
                </div>
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {suggestedTags.filter(t => !semanticTags.includes(t)).map(tag => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => addTag(tag)}
                      className="text-xs px-2 py-0.5 border border-neutral-300 rounded-full text-neutral-600 hover:border-blue-400 hover:text-blue-600 transition-colors"
                    >
                      + {tag}
                    </button>
                  ))}
                </div>
                <p className="text-xs text-neutral-500 mt-1.5">Tags help categorize and discover this semantic view.</p>
              </div>

              {/* Data Sources */}
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-3">
                  Data Sources <span className="text-red-500">*</span>
                </label>
                <div className="space-y-3">
                  {dataSources.map((source) => (
                    <label key={source.id} className="flex items-center space-x-3 cursor-pointer group">
                      <input
                        type="checkbox"
                        checked={selectedDataSources.includes(source.id)}
                        onChange={() => toggleDataSource(source.id)}
                        className="w-4 h-4 text-blue-600 border-neutral-300 rounded focus:ring-2 focus:ring-blue-500"
                      />
                      <span className="text-sm text-neutral-700 group-hover:text-neutral-900">{source.name}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 px-6 py-4 bg-neutral-50 border-t border-neutral-200">
              <button type="button" onClick={handleClose} className="px-4 py-2 text-sm font-medium text-neutral-700 hover:text-neutral-900 transition-colors">
                Cancel
              </button>
              <button
                type="submit"
                disabled={selectedDataSources.length === 0}
                className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded hover:bg-blue-700 transition-colors disabled:bg-neutral-300 disabled:cursor-not-allowed"
              >
                Next
              </button>
            </div>
          </form>
        )}

        {/* ── Step 2: Select Tables and Columns ──────────────────────────────── */}
        {step === 2 && (
          <form onSubmit={handleSubmit} className="flex flex-col flex-1 overflow-hidden">

            {/* Step header with filter button */}
            <div className="px-6 py-4 border-b border-neutral-200 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-medium text-neutral-900">Select Tables and Columns</h3>
                <p className="text-xs text-neutral-500 mt-0.5">
                  Choose the columns you want to include in your semantic view.
                </p>
              </div>

              {/* Filter dropdown */}
              <div className="relative" ref={filterRef}>
                <button
                  type="button"
                  onClick={() => setFilterOpen(o => !o)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 border rounded text-sm transition-colors ${
                    isGlobalFilterActive
                      ? 'bg-blue-50 border-blue-400 text-blue-700'
                      : 'bg-white border-neutral-300 text-neutral-600 hover:border-neutral-400'
                  }`}
                >
                  <SlidersHorizontal className="w-4 h-4" />
                  {isGlobalFilterActive && (
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                  )}
                </button>

                {filterOpen && (
                  <div className="absolute right-0 top-full mt-1 w-56 bg-white border border-neutral-200 rounded-lg shadow-lg z-10 py-1 overflow-hidden">
                    {/* Show Included Columns */}
                    <button
                      type="button"
                      onClick={() => {
                        setColumnFilter(prev => prev === 'included' ? 'all' : 'included');
                        setFilterOpen(false);
                        setDataTypeExpanded(false);
                      }}
                      className="w-full flex items-center justify-between px-4 py-2.5 text-sm text-neutral-700 hover:bg-neutral-50 transition-colors text-left"
                    >
                      Show Included Columns
                      {columnFilter === 'included' && <Check className="w-4 h-4 text-blue-600" />}
                    </button>

                    {/* Show Excluded Columns */}
                    <button
                      type="button"
                      onClick={() => {
                        setColumnFilter(prev => prev === 'excluded' ? 'all' : 'excluded');
                        setFilterOpen(false);
                        setDataTypeExpanded(false);
                      }}
                      className="w-full flex items-center justify-between px-4 py-2.5 text-sm text-neutral-700 hover:bg-neutral-50 transition-colors text-left"
                    >
                      Show Excluded Columns
                      {columnFilter === 'excluded' && <Check className="w-4 h-4 text-blue-600" />}
                    </button>

                    <div className="border-t border-neutral-200 my-1" />

                    {/* Filter by Data Type */}
                    <button
                      type="button"
                      onClick={() => setDataTypeExpanded(o => !o)}
                      className="w-full flex items-center justify-between px-4 py-2.5 text-sm text-neutral-700 hover:bg-neutral-50 transition-colors text-left"
                    >
                      Filter by Data Type
                      <ChevronDown className={`w-4 h-4 text-neutral-400 transition-transform ${dataTypeExpanded ? 'rotate-180' : ''}`} />
                    </button>

                    {dataTypeExpanded && (
                      <div className="pb-1">
                        {dataTypes.map(({ value, label }) => (
                          <button
                            key={value}
                            type="button"
                            onClick={() => {
                              setDataTypeFilter(prev => prev === value ? null : value);
                              setFilterOpen(false);
                              setDataTypeExpanded(false);
                            }}
                            className="w-full flex items-center gap-3 pl-8 pr-4 py-2 text-sm text-neutral-600 hover:bg-neutral-50 transition-colors text-left"
                          >
                            <ColumnTypeIcon type={value} />
                            {label}
                            {dataTypeFilter === value && <Check className="w-4 h-4 text-blue-600 ml-auto" />}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Active filter indicator */}
            {isGlobalFilterActive && (
              <div className="px-6 py-2 bg-blue-50 border-b border-blue-100 flex items-center justify-between">
                <span className="text-xs text-blue-700">
                  {columnFilter !== 'all' && `Showing ${columnFilter} columns`}
                  {columnFilter !== 'all' && dataTypeFilter && ' · '}
                  {dataTypeFilter && `Type: ${dataTypeFilter}`}
                </span>
                <button
                  type="button"
                  onClick={() => { setColumnFilter('all'); setDataTypeFilter(null); }}
                  className="text-xs text-blue-600 hover:text-blue-800 font-medium"
                >
                  Clear
                </button>
              </div>
            )}

            {/* Accordion table list */}
            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-5">
              {selectedDataSources.map((sourceId) => {
                const source = dataSources.find(ds => ds.id === sourceId);
                const tables = tableData[sourceId] || [];

                return (
                  <div key={sourceId}>
                    <p className="text-xs font-semibold text-neutral-500 uppercase tracking-wide mb-2">
                      {source?.name}
                    </p>
                    <div className="border border-neutral-200 rounded-lg overflow-hidden divide-y divide-neutral-200">
                      {tables.map((table) => {
                        const tableKey = `${sourceId}:${table.name}`;
                        const isExpanded = expandedTables.has(tableKey);
                        const filteredColumns = getFilteredColumns(sourceId, table.name, table.columns);
                        const isFullySelected = isTableFullySelected(sourceId, table.name, table.columns);
                        const isPartiallySelected = isTablePartiallySelected(sourceId, table.name);
                        const selectedCount = selectedColumns[sourceId]?.[table.name]?.length || 0;
                        const tableSearch = tableSearchQueries[tableKey] || '';

                        // Hide table if global filter leaves no columns
                        if (isGlobalFilterActive && filteredColumns.length === 0 && !tableSearch) {
                          return null;
                        }

                        return (
                          <div key={table.name}>
                            {/* Table accordion header */}
                            <div className="flex items-center px-3 py-2.5 bg-white hover:bg-neutral-50 transition-colors">
                              <input
                                type="checkbox"
                                checked={isFullySelected}
                                ref={(el) => {
                                  if (el) el.indeterminate = isPartiallySelected && !isFullySelected;
                                }}
                                onChange={() => toggleAllColumnsForTable(sourceId, table.name, table.columns)}
                                onClick={(e) => e.stopPropagation()}
                                className="w-4 h-4 text-blue-600 border-neutral-300 rounded focus:ring-2 focus:ring-blue-500 mr-2.5 flex-shrink-0"
                              />
                              <button
                                type="button"
                                onClick={() => toggleTableExpansion(tableKey)}
                                className="flex items-center gap-2 flex-1 text-left min-w-0"
                              >
                                {isExpanded
                                  ? <ChevronDown className="w-4 h-4 text-neutral-400 flex-shrink-0" />
                                  : <ChevronRight className="w-4 h-4 text-neutral-400 flex-shrink-0" />
                                }
                                <span className="text-sm font-medium text-neutral-900 truncate">{table.name}</span>
                                <span className="text-xs text-neutral-400 ml-auto flex-shrink-0 pl-2">
                                  {selectedCount > 0
                                    ? `${selectedCount} / ${table.columns.length} selected`
                                    : `${table.columns.length} columns`}
                                </span>
                              </button>
                            </div>

                            {/* Expanded: search + column list */}
                            {isExpanded && (
                              <div className="bg-neutral-50 border-t border-neutral-200">
                                {/* Per-table search */}
                                <div className="px-3 pt-2.5 pb-1.5">
                                  <div className="relative">
                                    <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-neutral-400" />
                                    <input
                                      type="text"
                                      value={tableSearch}
                                      onChange={(e) =>
                                        setTableSearchQueries(prev => ({
                                          ...prev,
                                          [tableKey]: e.target.value,
                                        }))
                                      }
                                      placeholder="Search columns..."
                                      className="w-full pl-8 pr-3 py-1.5 border border-neutral-300 rounded text-xs bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                    />
                                  </div>
                                </div>

                                {/* Column list */}
                                <div className="px-3 pb-2.5 space-y-0.5">
                                  {filteredColumns.length === 0 ? (
                                    <p className="text-xs text-neutral-400 py-2 pl-1">
                                      No columns match the current filters.
                                    </p>
                                  ) : (
                                    filteredColumns.map((col) => {
                                      const isSelected =
                                        selectedColumns[sourceId]?.[table.name]?.includes(col.name) || false;
                                      return (
                                        <label
                                          key={col.name}
                                          className="flex items-center gap-2.5 pl-1 cursor-pointer group py-1 rounded hover:bg-neutral-100 px-1 transition-colors"
                                        >
                                          <input
                                            type="checkbox"
                                            checked={isSelected}
                                            onChange={() => toggleColumn(sourceId, table.name, col.name)}
                                            className="w-3.5 h-3.5 text-blue-600 border-neutral-300 rounded focus:ring-2 focus:ring-blue-500 flex-shrink-0"
                                          />
                                          <ColumnTypeIcon type={col.type} />
                                          <span className="text-xs text-neutral-700 group-hover:text-neutral-900 flex-1">
                                            {col.name}
                                          </span>
                                        </label>
                                      );
                                    })
                                  )}
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between px-6 py-4 bg-neutral-50 border-t border-neutral-200">
              <button
                type="button"
                onClick={handleBack}
                className="px-4 py-2 text-sm font-medium text-neutral-700 hover:text-neutral-900 transition-colors"
              >
                Back
              </button>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleClose}
                  className="px-4 py-2 text-sm font-medium text-neutral-700 hover:text-neutral-900 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded hover:bg-blue-700 transition-colors"
                >
                  {editMode ? 'Save Changes' : 'Create Semantic View'}
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
