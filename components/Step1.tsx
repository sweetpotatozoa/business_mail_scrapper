'use client';

import { useState } from 'react';
import { useCompanyStore } from '@/store/company-store';
import { downloadCSV } from '@/lib/utils';

export default function Step1() {
  const { jsonData, setJsonData, setCsvData, addLog, setCurrentStep } = useCompanyStore();
  const [isConverted, setIsConverted] = useState(false);
  const [fileInfo, setFileInfo] = useState<string>('');

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target?.result as string);
        setJsonData(data);
        setFileInfo(`✅ JSON 파일 로드: ${data.length}개 회사 데이터`);
        addLog(`JSON 파일 로드 성공: ${data.length}개 데이터`);
      } catch (error) {
        addLog(`❌ JSON 파일 로드 실패: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
    };
    reader.readAsText(file);
  };

  const convertToCSV = () => {
    if (jsonData.length === 0) return;

    const csvData = jsonData.map(company => ({
      name: company.name || '',
      product: company.product || '',
      description: company.description || '',
      stage: company.stage || '',
      totalInvestment: company.totalInvestment || '',
      revenue: company.revenue || '',
      employee: company.employee || '',
      category: company.category || '',
      keywords: company.keywords || '',
      businessNumber: ''
    }));

    setCsvData(csvData);
    setIsConverted(true);
    addLog(`✅ CSV 변환 완료: ${csvData.length}개 데이터`);
  };

  const downloadCSVFile = () => {
    if (jsonData.length === 0) return;
    downloadCSV(jsonData, 'companies_data.csv');
    addLog('📄 CSV 파일 다운로드 완료');
    setCurrentStep(2);
  };

  return (
    <div className="border-2 border-gray-200 rounded-lg p-6 bg-gray-50">
      <h3 className="text-xl font-semibold text-gray-700 mb-4">
        1️⃣ JSON → CSV 변환
      </h3>
      <p className="text-gray-600 mb-4">크롤링된 JSON 파일을 CSV 형태로 변환합니다.</p>
      
      <input
        type="file"
        accept=".json"
        onChange={handleFileUpload}
        className="w-full p-2 border-2 border-dashed border-gray-300 rounded-md mb-4"
      />
      
      {fileInfo && (
        <div className="bg-green-100 border border-green-300 p-3 rounded-md mb-4 text-sm">
          {fileInfo}
        </div>
      )}
      
      <div className="flex gap-2">
        <button
          onClick={convertToCSV}
          disabled={jsonData.length === 0}
          className="bg-blue-500 text-white px-4 py-2 rounded-md hover:bg-blue-600 disabled:bg-gray-400 disabled:cursor-not-allowed"
        >
          CSV로 변환
        </button>
        
        <button
          onClick={downloadCSVFile}
          disabled={!isConverted}
          className="bg-green-500 text-white px-4 py-2 rounded-md hover:bg-green-600 disabled:bg-gray-400 disabled:cursor-not-allowed"
        >
          CSV 다운로드
        </button>
      </div>
    </div>
  );
}