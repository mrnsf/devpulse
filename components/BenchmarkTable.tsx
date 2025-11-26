import React from 'react';

interface BenchmarkTableProps {
  data: {
    headers?: string[];
    rows?: (string | number)[][];
  };
}

export const BenchmarkTable: React.FC<BenchmarkTableProps> = ({ data }) => {
  if (!data.headers || !data.rows || data.rows.length === 0) {
    return null;
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-zinc-700">
      <table className="w-full text-sm">
        <thead className="bg-zinc-800/80">
          <tr>
            {data.headers.map((header, i) => (
              <th
                key={i}
                className="px-4 py-3 text-left text-xs font-semibold text-zinc-300 uppercase tracking-wider"
              >
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-800">
          {data.rows.map((row, rowIndex) => (
            <tr
              key={rowIndex}
              className={`
                ${rowIndex === 0 ? 'bg-cyan-500/10' : 'bg-zinc-900/50'}
                hover:bg-zinc-800/50 transition-colors
              `}
            >
              {row.map((cell, cellIndex) => (
                <td
                  key={cellIndex}
                  className={`
                    px-4 py-3 whitespace-nowrap
                    ${cellIndex === 0 ? 'font-medium text-zinc-200' : 'text-zinc-400'}
                    ${rowIndex === 0 && cellIndex === 1 ? 'text-cyan-400 font-semibold' : ''}
                  `}
                >
                  {cellIndex === 0 && rowIndex < 3 && (
                    <span className={`
                      inline-flex items-center justify-center w-5 h-5 mr-2 rounded-full text-xs font-bold
                      ${rowIndex === 0 ? 'bg-yellow-500 text-black' : ''}
                      ${rowIndex === 1 ? 'bg-zinc-400 text-black' : ''}
                      ${rowIndex === 2 ? 'bg-amber-700 text-white' : ''}
                    `}>
                      {rowIndex + 1}
                    </span>
                  )}
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default BenchmarkTable;
