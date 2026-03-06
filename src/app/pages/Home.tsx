import { useState } from 'react';
import { useNavigate } from 'react-router';
import { TopBar } from '../components/TopBar';
import { Sidebar } from '../components/Sidebar';
import { 
  Table2, 
  GitBranch, 
  Database, 
  BarChart3, 
  PieChart, 
  List, 
  TableProperties, 
  LayoutDashboard,
  Download,
  Plus,
  Search,
  Grid,
  LayoutGrid,
  Rows
} from 'lucide-react';

export default function Home() {
  const [createPaneOpen, setCreatePaneOpen] = useState(false);
  const navigate = useNavigate();

  return (
    <div className="flex h-screen bg-white">
      {/* Left Sidebar */}
      <Sidebar activeItem="Home" />

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <TopBar />

        <div className="flex-1 flex overflow-hidden">
          {/* Create Pane */}
          {createPaneOpen && (
            <div className="w-80 bg-white border-r border-neutral-300 flex flex-col overflow-hidden">
              {/* Header */}
              <div className="px-6 py-4 border-b border-neutral-300">
                <h2 className="text-lg font-medium text-neutral-900">Create New Table</h2>
              </div>

              {/* Content */}
              <div className="flex-1 overflow-y-auto px-6 py-4">
                {/* New Table / Import Data */}
                <div className="mb-6">
                  <button className="w-full text-left p-3 hover:bg-neutral-50 rounded-lg transition-colors group">
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 bg-amber-100 rounded flex items-center justify-center flex-shrink-0">
                        <Table2 className="w-5 h-5 text-amber-700" />
                      </div>
                      <div>
                        <h3 className="text-sm font-medium text-neutral-900 mb-1">New Table / Import Data</h3>
                        <p className="text-xs text-neutral-600 leading-relaxed">
                          Create a data table by importing data from a wide range of sources.
                        </p>
                      </div>
                    </div>
                  </button>
                </div>

                {/* Transform Data Section */}
                <div className="mb-6">
                  <h3 className="text-xs font-medium text-neutral-500 uppercase tracking-wider mb-3">
                    Transform Data
                  </h3>
                  
                  {/* Semantic View */}
                  <button 
                    onClick={() => navigate('/workspace-settings')}
                    className="w-full text-left p-3 hover:bg-neutral-50 rounded-lg transition-colors group mb-2"
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 bg-blue-100 rounded flex items-center justify-center flex-shrink-0">
                        <GitBranch className="w-5 h-5 text-blue-700" />
                      </div>
                      <div>
                        <h3 className="text-sm font-medium text-neutral-900 mb-1">Semantic View</h3>
                        <p className="text-xs text-neutral-600 leading-relaxed">
                          Effortlessly combine and transform data from various sources using our intuitive semantic view interface.
                        </p>
                      </div>
                    </div>
                  </button>

                  {/* Query Table */}
                  <button className="w-full text-left p-3 hover:bg-neutral-50 rounded-lg transition-colors group">
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 bg-purple-100 rounded flex items-center justify-center flex-shrink-0">
                        <Database className="w-5 h-5 text-purple-700" />
                      </div>
                      <div>
                        <h3 className="text-sm font-medium text-neutral-900 mb-1">Query Table</h3>
                        <p className="text-xs text-neutral-600 leading-relaxed">
                          Perform advanced transformations on your data in any database dialect, using SQL SELECT queries.
                        </p>
                      </div>
                    </div>
                  </button>
                </div>

                {/* Create New Report / Dashboard Section */}
                <div className="mb-6">
                  <h3 className="text-xs font-medium text-neutral-500 uppercase tracking-wider mb-3">
                    Create New Report / Dashboard
                  </h3>
                  
                  {/* Chart View */}
                  <button className="w-full text-left p-3 hover:bg-neutral-50 rounded-lg transition-colors group mb-2">
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 bg-green-100 rounded flex items-center justify-center flex-shrink-0">
                        <PieChart className="w-5 h-5 text-green-700" />
                      </div>
                      <div>
                        <h3 className="text-sm font-medium text-neutral-900 mb-1">Chart View</h3>
                        <p className="text-xs text-neutral-600 leading-relaxed">
                          Chart View allows you to create a graphical view using different types of charts.
                        </p>
                      </div>
                    </div>
                  </button>

                  {/* Pivot View */}
                  <button className="w-full text-left p-3 hover:bg-neutral-50 rounded-lg transition-colors group mb-2">
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 bg-teal-100 rounded flex items-center justify-center flex-shrink-0">
                        <BarChart3 className="w-5 h-5 text-teal-700" />
                      </div>
                      <div>
                        <h3 className="text-sm font-medium text-neutral-900 mb-1">Pivot View</h3>
                        <p className="text-xs text-neutral-600 leading-relaxed">
                          Pivot View allows you to view data summarized in a grid both in horizontal and vertical columns.
                        </p>
                      </div>
                    </div>
                  </button>

                  {/* Summary View */}
                  <button className="w-full text-left p-3 hover:bg-neutral-50 rounded-lg transition-colors group mb-2">
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 bg-indigo-100 rounded flex items-center justify-center flex-shrink-0">
                        <List className="w-5 h-5 text-indigo-700" />
                      </div>
                      <div>
                        <h3 className="text-sm font-medium text-neutral-900 mb-1">Summary View</h3>
                        <p className="text-xs text-neutral-600 leading-relaxed">
                          Summary View allows you to view data with grouping and data summaries.
                        </p>
                      </div>
                    </div>
                  </button>

                  {/* Tabular View */}
                  <button className="w-full text-left p-3 hover:bg-neutral-50 rounded-lg transition-colors group mb-2">
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 bg-orange-100 rounded flex items-center justify-center flex-shrink-0">
                        <TableProperties className="w-5 h-5 text-orange-700" />
                      </div>
                      <div>
                        <h3 className="text-sm font-medium text-neutral-900 mb-1">Tabular View</h3>
                        <p className="text-xs text-neutral-600 leading-relaxed">
                          Tabular View provides you a way to list your values in a simple tabular format.
                        </p>
                      </div>
                    </div>
                  </button>

                  {/* Dashboard */}
                  <button className="w-full text-left p-3 hover:bg-neutral-50 rounded-lg transition-colors group">
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 bg-pink-100 rounded flex items-center justify-center flex-shrink-0">
                        <LayoutDashboard className="w-5 h-5 text-pink-700" />
                      </div>
                      <div>
                        <h3 className="text-sm font-medium text-neutral-900 mb-1">Dashboard</h3>
                        <p className="text-xs text-neutral-600 leading-relaxed">
                          Dashboard allows you to combine multiple reports in a single page for a quick overview.
                        </p>
                      </div>
                    </div>
                  </button>
                </div>

                {/* Create Views from Template Section */}
                <div className="mb-6">
                  <h3 className="text-xs font-medium text-neutral-500 uppercase tracking-wider mb-3">
                    Create Views from Template
                  </h3>
                  
                  {/* Import from Template */}
                  <button className="w-full text-left p-3 hover:bg-neutral-50 rounded-lg transition-colors group">
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 bg-cyan-100 rounded flex items-center justify-center flex-shrink-0">
                        <Download className="w-5 h-5 text-cyan-700" />
                      </div>
                      <div>
                        <h3 className="text-sm font-medium text-neutral-900 mb-1">Import from Template</h3>
                        <p className="text-xs text-neutral-600 leading-relaxed">
                          Create views by importing pre-built templates of views and dashboards.
                        </p>
                      </div>
                    </div>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Main Content Area */}
          <div className="flex-1 overflow-auto">
            <div className="p-6">
              {/* Header with Create Button */}
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h1 className="text-2xl font-medium text-neutral-900">Home</h1>
                  <p className="text-sm text-neutral-600 mt-1">Welcome to your workspace</p>
                </div>
                <button
                  onClick={() => setCreatePaneOpen(!createPaneOpen)}
                  className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition-colors text-sm font-medium flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  {createPaneOpen ? 'Close' : 'Create'}
                </button>
              </div>

              {/* Toolbar */}
              <div className="flex items-center justify-between mb-6 pb-4 border-b border-neutral-200">
                <div className="flex items-center gap-2">
                  <button className="p-2 hover:bg-neutral-100 rounded transition-colors">
                    <Plus className="w-4 h-4 text-neutral-700" />
                  </button>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-neutral-400" />
                    <input
                      type="text"
                      placeholder="Search..."
                      className="pl-9 pr-4 py-2 border border-neutral-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent w-64"
                    />
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button className="p-2 hover:bg-neutral-100 rounded transition-colors">
                    <Grid className="w-4 h-4 text-neutral-700" />
                  </button>
                  <button className="p-2 hover:bg-neutral-100 rounded transition-colors">
                    <LayoutGrid className="w-4 h-4 text-neutral-700" />
                  </button>
                  <button className="p-2 hover:bg-neutral-100 rounded transition-colors">
                    <Rows className="w-4 h-4 text-neutral-700" />
                  </button>
                </div>
              </div>

              {/* Table Header */}
              <div className="bg-white">
                <table className="w-full">
                  <thead className="border-b border-neutral-200">
                    <tr>
                      <th className="text-left py-3 px-4 text-sm font-medium text-neutral-900">View Name</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-neutral-900">Description</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-neutral-900">Last Modified</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-neutral-900">Tags</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b border-neutral-100 hover:bg-neutral-50 cursor-pointer">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-blue-100 rounded flex items-center justify-center">
                            <Database className="w-4 h-4 text-blue-600" />
                          </div>
                          <span className="text-sm font-medium text-neutral-900">Sales Analytics</span>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-sm text-neutral-700">Comprehensive sales data with customer insights and revenue metrics</td>
                      <td className="py-3 px-4 text-sm text-neutral-600">13 days ago</td>
                      <td className="py-3 px-4">
                        <div className="flex gap-2">
                          <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded">Sales</span>
                          <span className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded">Revenue</span>
                        </div>
                      </td>
                    </tr>
                    <tr className="border-b border-neutral-100 hover:bg-neutral-50 cursor-pointer">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-purple-100 rounded flex items-center justify-center">
                            <BarChart3 className="w-4 h-4 text-purple-600" />
                          </div>
                          <span className="text-sm font-medium text-neutral-900">Customer Metrics</span>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-sm text-neutral-700">Track customer behavior, retention, and engagement patterns</td>
                      <td className="py-3 px-4 text-sm text-neutral-600">17 days ago</td>
                      <td className="py-3 px-4">
                        <div className="flex gap-2">
                          <span className="px-2 py-1 bg-purple-100 text-purple-700 text-xs rounded">Customer</span>
                          <span className="px-2 py-1 bg-orange-100 text-orange-700 text-xs rounded">Analytics</span>
                        </div>
                      </td>
                    </tr>
                    <tr className="border-b border-neutral-100 hover:bg-neutral-50 cursor-pointer">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-green-100 rounded flex items-center justify-center">
                            <PieChart className="w-4 h-4 text-green-600" />
                          </div>
                          <span className="text-sm font-medium text-neutral-900">Product Performance</span>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-sm text-neutral-700">Monitor product sales, inventory levels, and performance trends</td>
                      <td className="py-3 px-4 text-sm text-neutral-600">6 days ago</td>
                      <td className="py-3 px-4">
                        <div className="flex gap-2">
                          <span className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded">Product</span>
                          <span className="px-2 py-1 bg-yellow-100 text-yellow-700 text-xs rounded">Inventory</span>
                        </div>
                      </td>
                    </tr>
                    <tr className="border-b border-neutral-100 hover:bg-neutral-50 cursor-pointer">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-red-100 rounded flex items-center justify-center">
                            <TableProperties className="w-4 h-4 text-red-600" />
                          </div>
                          <span className="text-sm font-medium text-neutral-900">Financial Reports</span>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-sm text-neutral-700">Financial data including P&L, balance sheets, and expense tracking</td>
                      <td className="py-3 px-4 text-sm text-neutral-600">13 days ago</td>
                      <td className="py-3 px-4">
                        <div className="flex gap-2">
                          <span className="px-2 py-1 bg-red-100 text-red-700 text-xs rounded">Finance</span>
                          <span className="px-2 py-1 bg-indigo-100 text-indigo-700 text-xs rounded">Reports</span>
                        </div>
                      </td>
                    </tr>
                    <tr className="border-b border-neutral-100 hover:bg-neutral-50 cursor-pointer">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-indigo-100 rounded flex items-center justify-center">
                            <LayoutDashboard className="w-4 h-4 text-indigo-600" />
                          </div>
                          <span className="text-sm font-medium text-neutral-900">Operations Dashboard</span>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-sm text-neutral-700">Real-time operational metrics and KPIs for business monitoring</td>
                      <td className="py-3 px-4 text-sm text-neutral-600">13 days ago</td>
                      <td className="py-3 px-4">
                        <div className="flex gap-2">
                          <span className="px-2 py-1 bg-indigo-100 text-indigo-700 text-xs rounded">Operations</span>
                          <span className="px-2 py-1 bg-pink-100 text-pink-700 text-xs rounded">KPI</span>
                        </div>
                      </td>
                    </tr>
                    <tr className="border-b border-neutral-100 hover:bg-neutral-50 cursor-pointer">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-teal-100 rounded flex items-center justify-center">
                            <List className="w-4 h-4 text-teal-600" />
                          </div>
                          <span className="text-sm font-medium text-neutral-900">Support Tickets</span>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-sm text-neutral-700">Customer support ticket tracking and resolution analytics</td>
                      <td className="py-3 px-4 text-sm text-neutral-600">17 days ago</td>
                      <td className="py-3 px-4">
                        <div className="flex gap-2">
                          <span className="px-2 py-1 bg-teal-100 text-teal-700 text-xs rounded">Support</span>
                          <span className="px-2 py-1 bg-cyan-100 text-cyan-700 text-xs rounded">Service</span>
                        </div>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}