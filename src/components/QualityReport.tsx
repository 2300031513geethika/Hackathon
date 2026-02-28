import { CheckCircle, AlertTriangle, XCircle, FileText } from 'lucide-react'
import type { DataQualityResult } from '../types'

interface QualityReportProps {
  result: DataQualityResult
}

export function QualityReport({ result }: QualityReportProps) {
  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <div className="flex items-center mb-6">
        <FileText className="h-6 w-6 text-gray-600 mr-2" />
        <h2 className="text-2xl font-semibold text-gray-800">
          Data Quality Report
        </h2>
      </div>

      {/* Overall Status */}
      <div className="mb-6">
        <div className="flex items-center mb-2">
          {result.overallStatus === 'Good' ? (
            <CheckCircle className="h-6 w-6 text-green-500 mr-2" />
          ) : (
            <AlertTriangle className="h-6 w-6 text-yellow-500 mr-2" />
          )}
          <span className="text-lg font-semibold">
            Overall Status: {result.overallStatus}
          </span>
        </div>
      </div>

      {/* Basic Info */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div className="bg-gray-50 rounded-lg p-4">
          <div className="text-2xl font-bold text-gray-900">{result.totalRows}</div>
          <div className="text-gray-600">Total Rows</div>
        </div>
        <div className="bg-gray-50 rounded-lg p-4">
          <div className="text-2xl font-bold text-gray-900">{result.totalColumns}</div>
          <div className="text-gray-600">Total Columns</div>
        </div>
      </div>

      {/* Missing Values */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold mb-3 text-gray-800">Missing Values</h3>
        {Object.keys(result.missingValues).some(key => result.missingValues[key].count > 0) ? (
          <div className="space-y-2">
            {Object.entries(result.missingValues)
              .filter(([_, stats]) => stats.count > 0)
              .map(([column, stats]) => (
                <div key={column} className="flex items-center justify-between bg-red-50 p-3 rounded-lg">
                  <div className="flex items-center">
                    <XCircle className="h-4 w-4 text-red-500 mr-2" />
                    <span className="font-medium text-red-700">{column}</span>
                  </div>
                  <div className="text-red-600">
                    {stats.count} missing ({stats.percentage}%)
                  </div>
                </div>
              ))}
          </div>
        ) : (
          <div className="flex items-center bg-green-50 p-3 rounded-lg">
            <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
            <span className="text-green-700">No missing values found</span>
          </div>
        )}
      </div>

      {/* Negative Values */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold mb-3 text-gray-800">Negative Values</h3>
        {Object.keys(result.negativeValues).length > 0 ? (
          <div className="space-y-2">
            {Object.entries(result.negativeValues).map(([column, count]) => (
              <div key={column} className="flex items-center justify-between bg-yellow-50 p-3 rounded-lg">
                <div className="flex items-center">
                  <AlertTriangle className="h-4 w-4 text-yellow-500 mr-2" />
                  <span className="font-medium text-yellow-700">{column}</span>
                </div>
                <div className="text-yellow-600">
                  {count} negative entries
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex items-center bg-green-50 p-3 rounded-lg">
            <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
            <span className="text-green-700">No negative values found</span>
          </div>
        )}
      </div>

      {/* Format Issues */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold mb-3 text-gray-800">Format Issues</h3>
        {result.formatIssues.length > 0 ? (
          <div className="space-y-2">
            {result.formatIssues.map((issue, index) => (
              <div key={index} className="flex items-center bg-yellow-50 p-3 rounded-lg">
                <AlertTriangle className="h-4 w-4 text-yellow-500 mr-2" />
                <span className="text-yellow-700">{issue}</span>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex items-center bg-green-50 p-3 rounded-lg">
            <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
            <span className="text-green-700">No format issues found</span>
          </div>
        )}
      </div>

      {/* Summary */}
      <div className="border-t pt-4">
        <h3 className="text-lg font-semibold mb-2 text-gray-800">Summary</h3>
        <div className="text-sm text-gray-600 space-y-1">
          <p>• Dataset contains {result.totalRows} rows and {result.totalColumns} columns</p>
          <p>• {Object.values(result.missingValues).reduce((sum, stats) => sum + stats.count, 0)} total missing values</p>
          <p>• {Object.values(result.negativeValues).reduce((sum, count) => sum + count, 0)} negative values detected</p>
          <p>• {result.formatIssues.length} format issues identified</p>
        </div>
      </div>
    </div>
  )
}