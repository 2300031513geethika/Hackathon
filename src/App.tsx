import { useState } from 'react'
import { FileUpload } from './components/FileUpload'
import { DataPreview } from './components/DataPreview'
import { QualityReport } from './components/QualityReport'
import { CleaningSuggestions } from './components/CleaningSuggestions'
import type { DataQualityResult } from './types'

function App() {
  const [csvData, setCsvData] = useState<any[][]>([])
  const [headers, setHeaders] = useState<string[]>([])
  const [qualityResult, setQualityResult] = useState<DataQualityResult | null>(null)
  const [loading, setLoading] = useState(false)

  const handleFileProcessed = (data: any[][], headers: string[]) => {
    setCsvData(data)
    setHeaders(headers)
    setQualityResult(null)
  }

  const handleQualityCheck = async () => {
    setLoading(true)
    // Simulate processing time
    setTimeout(() => {
      const result = performQualityChecks(csvData, headers)
      setQualityResult(result)
      setLoading(false)
    }, 1000)
  }

  const handleExportExcel = () => {
    if (!qualityResult) return

    const XLSX = require('xlsx')
    const workbook = XLSX.utils.book_new()

    // Create summary sheet
    const summaryData = [
      ['Data Quality Report'],
      [''],
      ['Total Rows', qualityResult.totalRows],
      ['Total Columns', qualityResult.totalColumns],
      ['Overall Status', qualityResult.overallStatus],
      [''],
      ['Missing Values'],
      ...Object.entries(qualityResult.missingValues).map(([col, stats]) => [col, stats.count, `${stats.percentage}%`]),
      [''],
      ['Negative Values'],
      ...Object.entries(qualityResult.negativeValues).map(([col, count]) => [col, count]),
      [''],
      ['Format Issues'],
      ...qualityResult.formatIssues.map(issue => [issue])
    ]

    const summarySheet = XLSX.utils.aoa_to_sheet(summaryData)
    XLSX.utils.book_append_sheet(workbook, summarySheet, 'Report')

    // Create data preview sheet
    const previewData = [headers, ...csvData.slice(0, 10)]
    const dataSheet = XLSX.utils.aoa_to_sheet(previewData)
    XLSX.utils.book_append_sheet(workbook, dataSheet, 'Data Preview')

    XLSX.writeFile(workbook, 'data_quality_report.xlsx')
  }

  const handleExportPDF = () => {
    if (!qualityResult) return

    const { jsPDF } = require('jspdf')
    const doc = new jsPDF()

    doc.setFontSize(20)
    doc.text('Data Quality Report', 20, 30)

    doc.setFontSize(12)
    doc.text(`Total Rows: ${qualityResult.totalRows}`, 20, 50)
    doc.text(`Total Columns: ${qualityResult.totalColumns}`, 20, 60)
    doc.text(`Overall Status: ${qualityResult.overallStatus}`, 20, 70)

    let yPos = 90

    if (Object.keys(qualityResult.missingValues).some(k => qualityResult.missingValues[k].count > 0)) {
      doc.text('Missing Values:', 20, yPos)
      yPos += 10
      Object.entries(qualityResult.missingValues).forEach(([col, stats]) => {
        if (stats.count > 0) {
          doc.text(`- ${col}: ${stats.count} missing (${stats.percentage}%)`, 30, yPos)
          yPos += 10
        }
      })
    }

    if (Object.keys(qualityResult.negativeValues).length > 0) {
      doc.text('Negative Values:', 20, yPos)
      yPos += 10
      Object.entries(qualityResult.negativeValues).forEach(([col, count]) => {
        doc.text(`- ${col}: ${count} negative entries`, 30, yPos)
        yPos += 10
      })
    }

    if (qualityResult.formatIssues.length > 0) {
      doc.text('Format Issues:', 20, yPos)
      yPos += 10
      qualityResult.formatIssues.forEach(issue => {
        doc.text(`- ${issue}`, 30, yPos)
        yPos += 10
      })
    }

    doc.save('data_quality_report.pdf')
  }

  const handleAutoFix = () => {
    if (!csvData.length || !headers.length) return

    const cleanedData = csvData.map(row => [...row])

    headers.forEach((_, colIndex) => {
      const columnData = cleanedData.map(row => row[colIndex]).filter(val => val !== null && val !== undefined && val !== '')

      // For numeric columns, replace missing with mean
      if (columnData.some(val => typeof val === 'number' || (!isNaN(Number(val)) && val !== ''))) {
        const numericValues = columnData
          .map(val => typeof val === 'number' ? val : Number(val))
          .filter(val => !isNaN(val))

        if (numericValues.length > 0) {
          const mean = numericValues.reduce((sum, val) => sum + val, 0) / numericValues.length
          cleanedData.forEach(row => {
            if (row[colIndex] === null || row[colIndex] === undefined || row[colIndex] === '') {
              row[colIndex] = Math.round(mean * 100) / 100 // Round to 2 decimal places
            }
          })
        }
      } else {
        // For string columns, replace missing with mode (most frequent value)
        const valueCounts: Record<string, number> = {}
        columnData.forEach(val => {
          const strVal = String(val)
          valueCounts[strVal] = (valueCounts[strVal] || 0) + 1
        })

        const mode = Object.entries(valueCounts).reduce((a, b) => a[1] > b[1] ? a : b)[0]

        cleanedData.forEach(row => {
          if (row[colIndex] === null || row[colIndex] === undefined || row[colIndex] === '') {
            row[colIndex] = mode
          }
        })
      }
    })

    setCsvData(cleanedData)
    setQualityResult(null) // Reset quality result so user can re-run analysis
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <header className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Data Quality Checker
          </h1>
          <p className="text-lg text-gray-600">
            Analyze CSV datasets and generate comprehensive data quality reports
          </p>
        </header>

        <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
          <FileUpload onFileProcessed={handleFileProcessed} />
        </div>

        {csvData.length > 0 && (
          <div className="mb-8">
            <DataPreview data={csvData} headers={headers} />
          </div>
        )}

        {csvData.length > 0 && !qualityResult && (
          <div className="text-center mb-8">
            <button
              onClick={handleQualityCheck}
              disabled={loading}
              className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold py-3 px-6 rounded-lg transition-colors duration-200"
            >
              {loading ? 'Analyzing...' : 'Run Quality Check'}
            </button>
          </div>
        )}

        {qualityResult && (
          <>
            <QualityReport result={qualityResult} />
            <div className="mt-8">
              <CleaningSuggestions result={qualityResult} />
            </div>
            <div className="mt-8 text-center space-x-4">
              <button
                onClick={handleAutoFix}
                className="bg-purple-600 hover:bg-purple-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors duration-200"
              >
                Auto-Fix Minor Issues
              </button>
              <button
                onClick={handleExportExcel}
                className="bg-green-600 hover:bg-green-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors duration-200"
              >
                Export to Excel
              </button>
              <button
                onClick={handleExportPDF}
                className="bg-red-600 hover:bg-red-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors duration-200"
              >
                Export to PDF
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

// Data quality checking functions
function performQualityChecks(data: any[][], headers: string[]): DataQualityResult {
  const totalRows = data.length
  const totalColumns = headers.length

  // Missing values check
  const missingValues: Record<string, { count: number; percentage: number }> = {}
  headers.forEach((header, colIndex) => {
    let missingCount = 0
    data.forEach(row => {
      const value = row[colIndex]
      if (value === null || value === undefined || value === '' || value === 'null' || value === 'NULL') {
        missingCount++
      }
    })
    missingValues[header] = {
      count: missingCount,
      percentage: Math.round((missingCount / totalRows) * 100 * 100) / 100
    }
  })

  // Negative values check (for numeric columns)
  const negativeValues: Record<string, number> = {}
  headers.forEach((header, colIndex) => {
    let negativeCount = 0
    data.forEach(row => {
      const value = row[colIndex]
      if (typeof value === 'number' && value < 0) {
        negativeCount++
      } else if (typeof value === 'string' && !isNaN(Number(value)) && Number(value) < 0) {
        negativeCount++
      }
    })
    if (negativeCount > 0) {
      negativeValues[header] = negativeCount
    }
  })

  // Format issues check
  const formatIssues: string[] = []
  headers.forEach((header, colIndex) => {
    const columnData = data.map(row => row[colIndex])
    const dataTypes = new Set()

    columnData.forEach(value => {
      if (value === null || value === undefined || value === '') return

      if (typeof value === 'number') {
        dataTypes.add('number')
      } else if (typeof value === 'string') {
        // Check if it's a number string
        if (!isNaN(Number(value))) {
          dataTypes.add('string-number')
        } else {
          dataTypes.add('string')
        }
      } else {
        dataTypes.add(typeof value)
      }
    })

    // Check for mixed types
    if (dataTypes.size > 2) {
      formatIssues.push(`${header}: Mixed data types detected`)
    }

    // Check for date format issues if column name suggests date
    if (header.toLowerCase().includes('date') || header.toLowerCase().includes('time')) {
      let invalidDates = 0
      columnData.forEach(value => {
        if (value && isNaN(Date.parse(value))) {
          invalidDates++
        }
      })
      if (invalidDates > 0) {
        formatIssues.push(`${header}: ${invalidDates} invalid date/time formats`)
      }
    }
  })

  // Overall status
  const hasIssues = Object.values(missingValues).some(v => v.count > 0) ||
                   Object.keys(negativeValues).length > 0 ||
                   formatIssues.length > 0

  const overallStatus = hasIssues ? 'Needs Cleaning' : 'Good'

  return {
    totalRows,
    totalColumns,
    missingValues,
    negativeValues,
    formatIssues,
    overallStatus
  }
}

export default App
