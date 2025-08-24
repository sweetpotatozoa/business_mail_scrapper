import Papa from 'papaparse';
import { Company } from '@/store/company-store';

export function downloadCSV(data: Company[], filename: string, headers?: string[]) {
  let csvContent: string;
  
  if (headers) {
    const csvRows = data.map(company => 
      headers.map(header => `"${(company as any)[header]?.toString().replace(/"/g, '""') || ''}"`).join(',')
    );
    csvContent = [headers.map(h => `"${h}"`).join(','), ...csvRows].join('\n');
  } else {
    csvContent = Papa.unparse(data, {
      quotes: true,
      header: true
    });
  }

  const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
}

export function parseCSVFile(file: File): Promise<Company[]> {
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        if (results.errors.length > 0) {
          reject(new Error(results.errors[0].message));
        } else {
          resolve(results.data as Company[]);
        }
      },
      error: (error) => {
        reject(error);
      }
    });
  });
}

export async function delay(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms));
}