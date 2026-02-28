import { FileText } from 'lucide-react'

interface DataPreviewProps {
  data: any[][]
  headers: string[]
}

export function DataPreview({ data, headers }: DataPreviewProps) {
  const previewRows = data.slice(0, 5)

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <div className="flex items-center mb-4">
        <FileText className="h-6 w-6 text-gray-600 mr-2" />
        <h2 className="text-2xl font-semibold text-gray-800">
          Dataset Preview
        </h2>
      </div>

      <div className="mb-4">
        <p className="text-gray-600">
          Showing first 5 rows of {data.length} total rows
        </p>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full table-auto border-collapse border border-gray-300">
          <thead>
            <tr className="bg-gray-50">
              {headers.map((header, index) => (
                <th
                  key={index}
                  className="border border-gray-300 px-4 py-2 text-left text-sm font-semibold text-gray-700"
                >
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {previewRows.map((row, rowIndex) => (
              <tr key={rowIndex} className="hover:bg-gray-50">
                {row.map((cell, cellIndex) => (
                  <td
                    key={cellIndex}
                    className="border border-gray-300 px-4 py-2 text-sm text-gray-600"
                  >
                    {cell === null || cell === undefined ? (
                      <span className="text-gray-400 italic">null</span>
                    ) : (
                      String(cell)
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {data.length > 5 && (
        <div className="mt-4 text-center">
          <span className="text-gray-500 text-sm">
            ... and {data.length - 5} more rows
          </span>
        </div>
      )}
    </div>
  )
}