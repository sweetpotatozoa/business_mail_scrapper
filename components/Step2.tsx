'use client';

import { useState } from 'react';
import { useCompanyStore } from '@/store/company-store';
import { downloadCSV, parseCSVFile, delay } from '@/lib/utils';
import ProgressBar from './ProgressBar';

export default function Step2() {
  const { 
    csvData, 
    setCsvData, 
    setBusinessData, 
    addLog, 
    isProcessing, 
    setIsProcessing,
    setCurrentStep 
  } = useCompanyStore();
  
  const [fileInfo, setFileInfo] = useState<string>('');
  const [startIndex, setStartIndex] = useState(1);
  const [endIndex, setEndIndex] = useState(50);
  const [progress, setProgress] = useState(0);
  const [stats, setStats] = useState({ total: 0, found: 0, errors: 0 });
  const [showProgress, setShowProgress] = useState(false);
  const [processedData, setProcessedData] = useState<any[]>([]);

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const data = await parseCSVFile(file);
      setCsvData(data);
      setFileInfo(`✅ CSV 파일 로드: ${data.length}개 회사`);
      setEndIndex(Math.min(50, data.length));
      addLog(`CSV 파일 로드 성공: ${data.length}개 데이터`);
    } catch (error) {
      addLog(`❌ CSV 파일 로드 실패: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  };

  const startBusinessNumberSearch = async () => {
    if (csvData.length === 0 || isProcessing) return;

    const companies = csvData.slice(startIndex - 1, endIndex);
    setIsProcessing(true);
    setShowProgress(true);
    setStats({ total: 0, found: 0, errors: 0 });
    setProgress(0);

    const results = [...csvData];
    let found = 0, errors = 0;

    for (let i = 0; i < companies.length; i++) {
      const company = companies[i];
      const actualIndex = startIndex - 1 + i;

      addLog(`🔍 검색 중 (${startIndex + i}/${endIndex}): ${company.name}`);

      try {
        const response = await fetch('/api/search-business-number', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ companyName: company.name })
        });

        const result = await response.json();

        if (result.success) {
          results[actualIndex] = {
            ...results[actualIndex],
            businessNumber: result.businessNumber,
            matchedName: result.matchedName,
            businessStatus: result.status,
            searchResults: result.totalResults?.toString() || '1'
          };
          found++;
          addLog(`✅ 발견: ${result.businessNumber}`);
        } else {
          results[actualIndex] = {
            ...results[actualIndex],
            searchResults: 'not_found'
          };
          errors++;
          addLog(`❌ 실패: ${result.error}`);
        }
      } catch (error) {
        results[actualIndex] = {
          ...results[actualIndex],
          searchResults: 'error'
        };
        errors++;
        addLog(`❌ 오류: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }

      const currentProgress = Math.round(((i + 1) / companies.length) * 100);
      setProgress(currentProgress);
      setStats({ total: i + 1, found, errors });

      await delay(1000);
    }

    setProcessedData(results);
    setBusinessData(results);
    setIsProcessing(false);
    addLog(`🎉 사업자번호 조회 완료! 발견: ${found}, 실패: ${errors}`);
  };

  const downloadResults = () => {
    if (processedData.length === 0) return;
    
    const headers = [
      'name', 'product', 'description', 'stage', 'totalInvestment', 'revenue', 
      'employee', 'category', 'keywords', 'businessNumber', 'matchedName', 
      'businessStatus', 'searchResults'
    ];
    
    downloadCSV(processedData, 'companies_with_business_numbers.csv', headers);
    addLog('📄 사업자번호 결과 다운로드 완료');
    setCurrentStep(3);
  };

  return (
    <div className="border-2 border-gray-200 rounded-lg p-6 bg-gray-50">
      <h3 className="text-xl font-semibold text-gray-700 mb-4">
        2️⃣ 사업자번호 조회 (비즈노 API)
      </h3>
      
      <div className="bg-yellow-50 border border-yellow-200 p-3 rounded-md mb-4 text-sm text-yellow-800">
        ⚠️ <strong>API 제한:</strong> 하루 200건 제한. 배치로 나눠서 처리하세요.
      </div>
      
      <input
        type="file"
        accept=".csv"
        onChange={handleFileUpload}
        className="w-full p-2 border-2 border-dashed border-gray-300 rounded-md mb-4"
      />
      
      {fileInfo && (
        <div className="bg-green-100 border border-green-300 p-3 rounded-md mb-4 text-sm">
          {fileInfo}
        </div>
      )}
      
      <div className="flex gap-4 items-center mb-4 flex-wrap">
        <label className="font-semibold">시작 번호:</label>
        <input
          type="number"
          min="1"
          value={startIndex}
          onChange={(e) => setStartIndex(parseInt(e.target.value))}
          className="w-20 p-1 border border-gray-300 rounded"
        />
        <label className="font-semibold">종료 번호:</label>
        <input
          type="number"
          min="1"
          value={endIndex}
          onChange={(e) => setEndIndex(parseInt(e.target.value))}
          className="w-20 p-1 border border-gray-300 rounded"
        />
        <span className="text-sm text-gray-600">
          (총 {csvData.length}개 중 {endIndex - startIndex + 1}개 처리)
        </span>
      </div>
      
      <div className="flex gap-2 mb-4">
        <button
          onClick={startBusinessNumberSearch}
          disabled={csvData.length === 0 || isProcessing}
          className="bg-blue-500 text-white px-4 py-2 rounded-md hover:bg-blue-600 disabled:bg-gray-400 disabled:cursor-not-allowed"
        >
          {isProcessing ? '처리 중...' : '사업자번호 조회'}
        </button>
        
        <button
          onClick={downloadResults}
          disabled={processedData.length === 0}
          className="bg-green-500 text-white px-4 py-2 rounded-md hover:bg-green-600 disabled:bg-gray-400 disabled:cursor-not-allowed"
        >
          결과 다운로드
        </button>
      </div>
      
      {showProgress && (
        <>
          <ProgressBar progress={progress} className="mb-4" />
          
          <div className="grid grid-cols-3 gap-4 text-center">
            <div className="bg-white p-3 rounded-md border">
              <div className="text-2xl font-bold text-blue-500">{stats.total}</div>
              <div className="text-sm text-gray-600">처리 수</div>
            </div>
            <div className="bg-white p-3 rounded-md border">
              <div className="text-2xl font-bold text-green-500">{stats.found}</div>
              <div className="text-sm text-gray-600">발견</div>
            </div>
            <div className="bg-white p-3 rounded-md border">
              <div className="text-2xl font-bold text-red-500">{stats.errors}</div>
              <div className="text-sm text-gray-600">실패</div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}