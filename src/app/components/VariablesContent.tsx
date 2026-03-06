import { HelpCircle } from 'lucide-react';

export function VariablesContent() {
  return (
    <div className="flex-1 bg-white overflow-y-auto">
      <div className="p-6">
        {/* Header */}
        <div className="flex items-start justify-between mb-8">
          <div>
            <h2 className="text-xl font-medium text-neutral-900">Variables</h2>
            <p className="text-sm text-neutral-600 mt-1">
              Variables are placeholders, that can be used as dynamic input in Share filters, User filters, Formulas...
            </p>
          </div>
          <button className="text-neutral-400 hover:text-neutral-600">
            <HelpCircle className="w-5 h-5" />
          </button>
        </div>

        {/* Empty State */}
        <div className="flex items-center justify-center py-16">
          <div className="text-center max-w-2xl">
            {/* Illustration */}
            <div className="relative inline-block mb-6">
              {/* Decorative dots */}
              <div className="absolute -top-8 left-1/4 w-2 h-2 rounded-full bg-orange-500" />
              <div className="absolute -top-4 right-1/4 w-1.5 h-1.5 rounded-full bg-yellow-500" />
              <div className="absolute top-1/3 -left-8 w-2 h-2 rounded-full bg-blue-500" />
              <div className="absolute top-2/3 -right-8 w-2 h-2 rounded-full bg-red-500" />
              <div className="absolute bottom-4 right-1/3 w-2 h-2 rounded-full bg-red-400" />
              <div className="absolute -bottom-6 left-1/3 w-2 h-2 rounded-full bg-neutral-400" />
              <div className="absolute top-0 right-0 w-1.5 h-1.5 rounded-full bg-blue-600" />
              
              {/* Folder icon */}
              <svg width="120" height="100" viewBox="0 0 120 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                {/* Open folder back */}
                <path 
                  d="M15 25 L15 15 C15 12 17 10 20 10 L45 10 L52 17 L95 17 C98 17 100 19 100 22 L100 32" 
                  stroke="#2563eb" 
                  strokeWidth="2.5" 
                  fill="none"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                
                {/* Open folder front */}
                <path 
                  d="M12 30 L20 70 C20.5 72 22 73 24 73 L96 73 C98 73 99.5 72 100 70 L108 30 C108.5 28 107 26 105 26 L15 26 C13 26 11.5 28 12 30 Z" 
                  stroke="#2563eb" 
                  strokeWidth="2.5" 
                  fill="none"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                
                {/* Sad face */}
                <circle cx="50" cy="50" r="2" fill="#2563eb" />
                <circle cx="70" cy="50" r="2" fill="#2563eb" />
                <path 
                  d="M48 58 Q60 54 72 58" 
                  stroke="#2563eb" 
                  strokeWidth="2" 
                  fill="none"
                  strokeLinecap="round"
                />
              </svg>
            </div>

            {/* Text Content */}
            <h3 className="text-lg font-medium text-neutral-900 mb-3">
              No Variables created.
            </h3>
            <p className="text-sm text-neutral-600 mb-4 leading-relaxed px-8">
              Variables are placeholders that help administrators store values to assign it to users. This enables 
              dynamic input parameterisation for various operations. With this you can dynamically filter the reports 
              for each users. You can also create an aggregate formula with dynamic input using variables.
            </p>
            
            {/* Link */}
            <a href="#" className="text-sm text-blue-600 hover:underline mb-6 inline-block">
              How to create variables?
            </a>

            {/* Button */}
            <div>
              <button className="bg-blue-600 text-white px-6 py-2.5 rounded hover:bg-blue-700 transition-colors text-sm font-medium">
                Create New Variable
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
