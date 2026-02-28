import { Lightbulb, CheckCircle } from 'lucide-react'
import type { DataQualityResult } from '../types'

interface CleaningSuggestionsProps {
  result: DataQualityResult
}

export function CleaningSuggestions({ result }: CleaningSuggestionsProps) {
  const suggestions: string[] = []

  // Generate suggestions based on issues found
  Object.entries(result.missingValues).forEach(([column, stats]) => {
    if (stats.count > 0) {
      suggestions.push(`For column "${column}" with ${stats.count} missing values (${stats.percentage}%): Consider imputation with mean/median for numeric data, or mode for categorical data.`)
    }
  })

  Object.entries(result.negativeValues).forEach(([column, count]) => {
    suggestions.push(`Column "${column}" has ${count} negative values. Review if these are valid (e.g., for prices or ages, negatives may be errors).`)
  })

  result.formatIssues.forEach(issue => {
    if (issue.includes('Mixed data types')) {
      suggestions.push(`${issue}: Ensure consistent data types in this column.`)
    } else if (issue.includes('invalid date')) {
      suggestions.push(`${issue}: Standardize date formats (e.g., YYYY-MM-DD) and handle invalid dates.`)
    } else {
      suggestions.push(`${issue}: Address the format inconsistency detected.`)
    }
  })

  if (suggestions.length === 0) {
    suggestions.push('No major issues detected! Your data looks good for analysis.')
  }

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <div className="flex items-center mb-4">
        <Lightbulb className="h-6 w-6 text-yellow-500 mr-2" />
        <h2 className="text-2xl font-semibold text-gray-800">
          Data Cleaning Suggestions
        </h2>
      </div>

      <div className="space-y-4">
        {suggestions.map((suggestion, index) => (
          <div key={index} className="flex items-start bg-blue-50 p-4 rounded-lg">
            <CheckCircle className="h-5 w-5 text-blue-500 mr-3 mt-0.5 flex-shrink-0" />
            <p className="text-blue-800">{suggestion}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 p-4 bg-gray-50 rounded-lg">
        <h3 className="font-semibold text-gray-800 mb-2">Next Steps:</h3>
        <ul className="list-disc list-inside text-gray-700 space-y-1">
          <li>Review the suggestions above and apply appropriate fixes</li>
          <li>Use the export options to save your quality report</li>
          <li>Consider running the analysis again after cleaning</li>
          <li>For machine learning, ensure no missing values and consistent data types</li>
        </ul>
      </div>
    </div>
  )
}