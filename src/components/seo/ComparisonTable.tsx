import type { ComparisonTableData } from '../../content/geo';

export default function ComparisonTable({ columns, rows, caption }: ComparisonTableData) {
  return (
    <section className="mb-12">
      <div className="overflow-x-auto -mx-4 sm:mx-0">
        <div className="inline-block min-w-full align-middle">
          <div className="overflow-hidden shadow ring-1 ring-black/5 dark:ring-white/10 sm:rounded-2xl">
            <table className="min-w-full divide-y divide-gray-300 dark:divide-gray-700">
              <thead className="bg-gray-100 dark:bg-gray-800">
                <tr>
                  {columns.map((column, index) => (
                    <th
                      key={column}
                      scope="col"
                      className={`px-4 py-3 text-left text-xs font-semibold text-gray-900 dark:text-white ${
                        index === 0 ? 'sm:pl-6' : ''
                      }`}
                    >
                      {column}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700 bg-white dark:bg-gray-900">
                {rows.map((row, rowIndex) => (
                  <tr key={row.feature} className={rowIndex % 2 === 1 ? 'bg-gray-50 dark:bg-gray-800/40' : ''}>
                    <td className="px-4 py-4 text-sm font-semibold text-gray-900 dark:text-white sm:pl-6">
                      {row.feature}
                    </td>
                    {row.values.map((value, valueIndex) => (
                      <td
                        key={`${row.feature}-${valueIndex}`}
                        className="px-4 py-4 text-sm text-gray-700 dark:text-gray-300"
                      >
                        {value}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
      {caption ? (
        <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 mt-4">{caption}</p>
      ) : null}
    </section>
  );
}
