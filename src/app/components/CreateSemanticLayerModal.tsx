import { X } from 'lucide-react';
import { useState } from 'react';

interface CreateSemanticLayerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (layer: {
    name: string;
    description: string;
    dataSources: string[];
    columns: Record<string, Record<string, string[]>>;
  }) => void;
}

export function CreateSemanticLayerModal({ isOpen, onClose, onSubmit }: CreateSemanticLayerModalProps) {
  const [step, setStep] = useState(1);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [selectedDataSources, setSelectedDataSources] = useState<string[]>([]);
  const [selectedColumns, setSelectedColumns] = useState<Record<string, Record<string, string[]>>>({});

  const dataSources = [
    { id: 'salesforce', name: 'Salesforce CRM' },
    { id: 'zoho', name: 'Zoho Desk' },
    { id: 'quickbooks', name: 'Quickbooks' },
  ];

  // Mock table data for each data source
  const tableData: Record<string, { name: string; columns: string[] }[]> = {
    salesforce: [
      { name: 'Accounts', columns: ['Account_ID', 'Account_Name', 'Industry', 'Revenue', 'Created_Date'] },
      { name: 'Contacts', columns: ['Contact_ID', 'First_Name', 'Last_Name', 'Email', 'Phone'] },
      { name: 'Opportunities', columns: ['Opportunity_ID', 'Account_ID', 'Amount', 'Stage', 'Close_Date'] },
    ],
    zoho: [
      { name: 'Tickets', columns: ['Ticket_ID', 'Subject', 'Status', 'Priority', 'Created_Time'] },
      { name: 'Customers', columns: ['Customer_ID', 'Customer_Name', 'Email', 'Phone', 'Company'] },
      { name: 'Agents', columns: ['Agent_ID', 'Agent_Name', 'Email', 'Department', 'Role'] },
    ],
    quickbooks: [
      { name: 'Invoices', columns: ['Invoice_ID', 'Customer_ID', 'Amount', 'Due_Date', 'Status'] },
      { name: 'Payments', columns: ['Payment_ID', 'Invoice_ID', 'Amount', 'Payment_Date', 'Method'] },
      { name: 'Customers', columns: ['Customer_ID', 'Company_Name', 'Email', 'Balance', 'Created_Date'] },
    ],
  };

  const toggleDataSource = (sourceId: string) => {
    setSelectedDataSources(prev =>
      prev.includes(sourceId)
        ? prev.filter(id => id !== sourceId)
        : [...prev, sourceId]
    );
  };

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
            : [...tableColumns, columnName]
        }
      };
    });
  };

  const toggleAllColumnsForTable = (sourceId: string, tableName: string, columns: string[]) => {
    setSelectedColumns(prev => {
      const sourceData = prev[sourceId] || {};
      const tableColumns = sourceData[tableName] || [];
      const allSelected = columns.every(col => tableColumns.includes(col));
      
      return {
        ...prev,
        [sourceId]: {
          ...sourceData,
          [tableName]: allSelected ? [] : columns
        }
      };
    });
  };

  const isTableFullySelected = (sourceId: string, tableName: string, columns: string[]) => {
    const tableColumns = selectedColumns[sourceId]?.[tableName] || [];
    return columns.length > 0 && columns.every(col => tableColumns.includes(col));
  };

  const isTablePartiallySelected = (sourceId: string, tableName: string) => {
    const tableColumns = selectedColumns[sourceId]?.[tableName] || [];
    return tableColumns.length > 0;
  };

  const handleNext = (e: React.FormEvent) => {
    e.preventDefault();
    setStep(2);
  };

  const handleBack = () => {
    setStep(1);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Handle form submission
    console.log({ name, description, selectedDataSources, selectedColumns });
    onSubmit({
      name,
      description,
      dataSources: selectedDataSources,
      columns: selectedColumns,
    });
    onClose();
    setStep(1);
    // Reset form
    setName('');
    setDescription('');
    setSelectedDataSources([]);
    setSelectedColumns({});
  };

  const handleClose = () => {
    onClose();
    setStep(1);
    // Reset form
    setName('');
    setDescription('');
    setSelectedDataSources([]);
    setSelectedColumns({});
  };

  if (!isOpen) return null;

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

        {/* Step 1: Basic Information */}
        {step === 1 && (
          <form onSubmit={handleNext} className="flex flex-col flex-1 overflow-hidden">
            <div className="px-6 py-6 space-y-6 flex-1 overflow-y-auto">
              {/* Name Field */}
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

              {/* Description Field */}
              <div>
                <label htmlFor="description" className="block text-sm font-medium text-neutral-700 mb-2">
                  Description
                </label>
                <textarea
                  id="description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Enter description"
                  rows={4}
                  className="w-full px-3 py-2 border border-neutral-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm resize-none"
                />
              </div>

              {/* Data Sources Field */}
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

        {/* Step 2: Select Tables and Columns */}
        {step === 2 && (
          <form onSubmit={handleSubmit} className="flex flex-col flex-1 overflow-hidden">
            <div className="px-6 py-6 space-y-6 flex-1 overflow-y-auto">
              <div>
                <h3 className="text-sm font-medium text-neutral-900 mb-4">
                  Select Tables and Columns
                </h3>
                <p className="text-sm text-neutral-600 mb-6">
                  Choose the tables and columns you want to include in your semantic view
                </p>

                {/* Data Source Tables */}
                <div className="space-y-6">
                  {selectedDataSources.map((sourceId) => {
                    const source = dataSources.find(ds => ds.id === sourceId);
                    const tables = tableData[sourceId] || [];

                    return (
                      <div key={sourceId} className="border border-neutral-200 rounded-lg p-4">
                        <h4 className="text-sm font-medium text-neutral-900 mb-4">
                          {source?.name}
                        </h4>
                        <div className="space-y-4">
                          {tables.map((table) => {
                            const isFullySelected = isTableFullySelected(sourceId, table.name, table.columns);
                            const isPartiallySelected = isTablePartiallySelected(sourceId, table.name);

                            return (
                              <div key={table.name} className="border border-neutral-200 rounded p-3">
                                {/* Table Header with Select All */}
                                <div className="flex items-center space-x-3 mb-3 pb-3 border-b border-neutral-200">
                                  <input
                                    type="checkbox"
                                    checked={isFullySelected}
                                    ref={(input) => {
                                      if (input) {
                                        input.indeterminate = isPartiallySelected && !isFullySelected;
                                      }
                                    }}
                                    onChange={() => toggleAllColumnsForTable(sourceId, table.name, table.columns)}
                                    className="w-4 h-4 text-blue-600 border-neutral-300 rounded focus:ring-2 focus:ring-blue-500"
                                  />
                                  <span className="text-sm font-medium text-neutral-900">
                                    {table.name}
                                  </span>
                                  {isPartiallySelected && (
                                    <span className="text-xs text-neutral-500">
                                      ({selectedColumns[sourceId]?.[table.name]?.length || 0} of {table.columns.length} selected)
                                    </span>
                                  )}
                                </div>

                                {/* Column Checkboxes */}
                                <div className="space-y-2 pl-7">
                                  {table.columns.map((column) => {
                                    const isColumnSelected = selectedColumns[sourceId]?.[table.name]?.includes(column) || false;
                                    
                                    return (
                                      <label
                                        key={column}
                                        className="flex items-center space-x-2 cursor-pointer group"
                                      >
                                        <input
                                          type="checkbox"
                                          checked={isColumnSelected}
                                          onChange={() => toggleColumn(sourceId, table.name, column)}
                                          className="w-3.5 h-3.5 text-blue-600 border-neutral-300 rounded focus:ring-2 focus:ring-blue-500"
                                        />
                                        <span className="text-xs text-neutral-700 group-hover:text-neutral-900">
                                          {column}
                                        </span>
                                      </label>
                                    );
                                  })}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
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