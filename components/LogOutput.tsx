'use client';

import { useCompanyStore } from '@/store/company-store';

export default function LogOutput() {
  const { logs } = useCompanyStore();

  if (logs.length === 0) return null;

  return (
    <div className="mt-6 bg-gray-900 text-green-400 p-6 rounded-lg font-mono max-h-80 overflow-y-auto text-sm leading-relaxed">
      {logs.map((log, index) => (
        <div key={index} className="mb-1">
          {log}
        </div>
      ))}
    </div>
  );
}