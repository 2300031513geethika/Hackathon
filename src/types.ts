export interface DataQualityResult {
  totalRows: number
  totalColumns: number
  missingValues: Record<string, { count: number; percentage: number }>
  negativeValues: Record<string, number>
  formatIssues: string[]
  overallStatus: 'Good' | 'Needs Cleaning'
}