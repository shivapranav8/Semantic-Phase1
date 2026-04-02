import { X, Search, ChevronDown, ChevronRight } from 'lucide-react';
import { useState } from 'react';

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
}

const dataTypeColors: Record<ColumnType, string> = {
  string: 'bg-purple-100 text-purple-700',
  number: 'bg-blue-100 text-blue-700',
  date: 'bg-green-100 text-green-700',
  boolean: 'bg-orange-100 text-orange-700',
};

const dataTypeBadgeLabels: Record<ColumnType, string> = {
  string: 'STR',
  number: 'NUM',
  date: 'DATE',
  boolean: 'BOOL',
};

export function CreateSemanticLayerModal({ isOpen, onClose, onSubmit }: CreateSemanticLayerModalProps) {
  const [step, setStep] = useState(1);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [selectedDataSources, setSelectedDataSources] = useState<string[]>([]);
  const [selectedColumns, setSelectedColumns] = useState<Record<string, Record<string, string[]>>>({});
  const [semanticTags, setSemanticTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');

  // Step 2 filter state
  const [columnSearch, setColumnSearch] = useState('');
  const [columnFilter, setColumnFilter] = useState<'all' | 'included' | 'excluded'>('all');
  const [dataTypeFilter, setDataTypeFilter] = useState<ColumnType | null>(null);
  const [expandedTables, setExpandedTables] = useState<Set<string>>(new Set());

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

  // ── Tag helpers ─────────────────────────────────────────────────────────────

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

    if (columnSearch) {
      filtered = filtered.filter(col =>
        col.name.toLowerCase().includes(columnSearch.toLowerCase())
      );
    }
    if (dataTypeFilter) {
      filtered = filtered.filter(col => col.type === dataTypeFilter);
    }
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

  // ── Navigation ──────────────────────────────────────────────────────────────

  const handleNext = (e: React.FormEvent) => {
    e.preventDefault();
    setStep(2);
  };

  const handleBack = () => {
    setStep(1);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      name,
      description,
      dataSources: selectedDataSources,
      columns: selectedColumns,
      semanticTags,
    });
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
    setColumnSearch('');
    setColumnFilter('all');
    setDataTypeFilter(null);
    setExpandedTables(new Set());
  };

  const handleClose = () => {
    onClose();
    resetForm();
  };

  const toggleDataSource = (sourceId: string) => {
    setSelectedDataSources(prev =>
      prev.includes(sourceId)
        ? prev.filter(id => id !== sourceId)
        : [...prev, sourceId]
    );
  };

  if (!isOpen) return null;

  const isFiltering = columnSearch || dataTypeFilter || columnFilter !== 'all';

  return (
    <div className="fixed inset-0 flex items-center justify-end z-50">
      <div className="bg-white h-full w-full max-w-lg shadow-2xl flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-200">
          <div>
            <h2 className="text-lg font-medium text-neutral-900">Create Semantic View</h2>
            <p className="text-xs text-neutral-500 mt-1">Step {step} of 2</p>
          </div>
          <button
            onClick={handleClose}
            className="text-neutral-400 hover:text-neutral-600 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* ── Step 1: Basic Information ─────────────────────────────────────── */}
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
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1 px-2 py-0.5 bg-blue-100 text-blue-700 text-xs rounded-full font-medium"
                    >
                      {tag}
                      <button
                        type="button"
                        onClick={() => removeTag(tag)}
                        className="hover:text-blue-900 transition-colors"
                      >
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
                {/* Suggested tags */}
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {suggestedTags
                    .filter(t => !semanticTags.includes(t))
                    .map(tag => (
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
                <p className="text-xs text-neutral-500 mt-1.5">
                  Tags help categorize and discover this semantic view.
                </p>
              </div>

              {/* Data Sources */}
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-3">
                  Data Sources <span className="text-red-500">*</span>
                </label>
                <div className="space-y-3">
                  {dataSources.map((source) => (
                    <label
                      key={source.id}
                      className="flex items-center space-x-3 cursor-pointer group"
                    >
                      <input
                        type="checkbox"
                        checked={selectedDataSources.includes(source.id)}
                        onChange={() => toggleDataSource(source.id)}
                        className="w-4 h-4 text-blue-600 border-neutral-300 rounded focus:ring-2 focus:ring-blue-500"
                      />
                      <span className="text-sm text-neutral-700 group-hover:text-neutral-900">
                        {source.name}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-end gap-3 px-6 py-4 bg-neutral-50 border-t border-neutral-200">
              <button
                type="button"
                onClick={handleClose}
                className="px-4 py-2 text-sm font-medium text-neutral-700 hover:text-neutral-900 transition-colors"
              >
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

        {/* ── Step 2: Select Tables and Columns ────────────────────────────── */}
        {step === 2 && (
          <form onSubmit={handleSubmit} className="flex flex-col flex-1 overflow-hidden">
            {/* Sticky search + filter bar */}
            <div className="px-6 pt-4 pb-3 border-b border-neutral-200 space-y-3">
              <div>
                <h3 className="text-sm font-medium text-neutral-900">Select Tables and Columns</h3>
                <p className="text-xs text-neutral-500 mt-0.5">
                  Choose the columns you want to include in your semantic view.
                </p>
              </div>

              {/* Search */}
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
                <input
                  type="text"
                  value={columnSearch}
                  onChange={(e) => setColumnSearch(e.target.value)}
                  placeholder="Search columns..."
                  className="w-full pl-9 pr-4 py-2 border border-neutral-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                />
              </div>

              {/* Filters */}
              <div className="flex items-center gap-2 flex-wrap">
                {/* Inclusion filters */}
                {(['all', 'included', 'excluded'] as const).map(f => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setColumnFilter(f)}
                    className={`px-3 py-1 text-xs rounded-full border transition-colors ${
                      columnFilter === f
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'bg-white text-neutral-600 border-neutral-300 hover:border-neutral-400'
                    }`}
                  >
                    {f === 'all' ? 'All Columns' : f === 'included' ? 'Included' : 'Excluded'}
                  </button>
                ))}

                <div className="w-px h-4 bg-neutral-300 flex-shrink-0" />

                {/* Data type filters */}
                {(['string', 'number', 'date', 'boolean'] as ColumnType[]).map(type => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setDataTypeFilter(prev => prev === type ? null : type)}
                    className={`px-3 py-1 text-xs rounded-full border transition-colors capitalize ${
                      dataTypeFilter === type
                        ? 'bg-neutral-800 text-white border-neutral-800'
                        : 'bg-white text-neutral-600 border-neutral-300 hover:border-neutral-400'
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>

            {/* Accordion table list */}
            <div className="px-6 py-4 flex-1 overflow-y-auto space-y-5">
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

                        // Hide table rows that have no matching columns when a filter is active
                        if (isFiltering && filteredColumns.length === 0) {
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
                                <span className="text-sm font-medium text-neutral-900 truncate">
                                  {table.name}
                                </span>
                                <span className="text-xs text-neutral-400 ml-auto flex-shrink-0 pl-2">
                                  {selectedCount > 0
                                    ? `${selectedCount} / ${table.columns.length} selected`
                                    : `${table.columns.length} columns`}
                                </span>
                              </button>
                            </div>

                            {/* Expanded column list */}
                            {isExpanded && (
                              <div className="bg-neutral-50 border-t border-neutral-200 px-3 py-2 space-y-1">
                                {filteredColumns.length === 0 ? (
                                  <p className="text-xs text-neutral-400 py-1 pl-7">
                                    No columns match the current filters.
                                  </p>
                                ) : (
                                  filteredColumns.map((col) => {
                                    const isSelected =
                                      selectedColumns[sourceId]?.[table.name]?.includes(col.name) || false;
                                    return (
                                      <label
                                        key={col.name}
                                        className="flex items-center gap-2 pl-7 cursor-pointer group py-0.5"
                                      >
                                        <input
                                          type="checkbox"
                                          checked={isSelected}
                                          onChange={() => toggleColumn(sourceId, table.name, col.name)}
                                          className="w-3.5 h-3.5 text-blue-600 border-neutral-300 rounded focus:ring-2 focus:ring-blue-500"
                                        />
                                        <span className="text-xs text-neutral-700 group-hover:text-neutral-900 flex-1">
                                          {col.name}
                                        </span>
                                        <span
                                          className={`text-[10px] font-medium px-1.5 py-0.5 rounded ${dataTypeColors[col.type]}`}
                                        >
                                          {dataTypeBadgeLabels[col.type]}
                                        </span>
                                      </label>
                                    );
                                  })
                                )}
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
                  Create Semantic View
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
