'use client';

import { useState } from 'react';
import { useCompanyStore } from '@/store/company-store';
import { downloadCSV, parseCSVFile, delay } from '@/lib/utils';
import ProgressBar from './ProgressBar';

export default function Step3() {
  const { 
    completeData, 
    setCompleteData, 
    addLog, 
    isProcessing, 
    setIsProcessing 
  } = useCompanyStore();
  
  const [fileInfo, setFileInfo] = useState<string>('');
  const [startIndex, setStartIndex] = useState(1);
  const [endIndex, setEndIndex] = useState(20);
  const [progress, setProgress] = useState(0);
  const [stats, setStats] = useState({ total: 0, found: 0, errors: 0 });
  const [showProgress, setShowProgress] = useState(false);
  const [processedData, setProcessedData] = useState<any[]>([]);
  const [companiesWithBizNo, setCompaniesWithBizNo] = useState<any[]>([]);

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const data = await parseCSVFile(file);
      const withBizNo = data.filter(row => row.businessNumber && row.businessNumber.trim() !== '');
      
      setCompleteData(data);
      setCompaniesWithBizNo(withBizNo);
      setFileInfo(`✅ CSV 로드: 전체 ${data.length}개, 사업자번호 보유 ${withBizNo.length}개`);
      setEndIndex(Math.min(20, withBizNo.length));
      addLog(`사업자 CSV 로드: 전체 ${data.length}개, 사업자번호 보유 ${withBizNo.length}개`);
    } catch (error) {
      addLog(`❌ CSV 파일 로드 실패: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  };

  const startBusinessDetailSearch = async () => {
    if (companiesWithBizNo.length === 0 || isProcessing) return;

    const targetCompanies = companiesWithBizNo.slice(startIndex - 1, endIndex);
    setIsProcessing(true);
    setShowProgress(true);
    setStats({ total: 0, found: 0, errors: 0 });
    setProgress(0);

    const results = [...completeData];
    let found = 0, errors = 0;

    for (let i = 0; i < targetCompanies.length; i++) {
      const company = targetCompanies[i];
      
      addLog(`🔍 상세정보 조회 (${startIndex + i}/${endIndex}): ${company.name} (${company.businessNumber})`);

      try {
        const response = await fetch('/api/business-detail', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ businessNumber: company.businessNumber })
        });

        const result = await response.json();

        const originalIndex = results.findIndex(row => 
          row.name === company.name && row.businessNumber === company.businessNumber
        );

        if (result.success && originalIndex !== -1) {
          results[originalIndex] = {
            ...results[originalIndex],
            detailBizmnNm: result.bizmnNm,
            detailRprsvNm: result.rprsvNm,
            operSttusCdNm: result.operSttusCdNm,
            lctnAddr: result.lctnAddr,
            rnAddr: result.rnAddr,
            ctpvNm: result.ctpvNm,
            dclrDate: result.dclrDate,
            rprsvEmladr: result.rprsvEmladr,
            crno: result.crno,
            prmmiMnno: result.prmmiMnno,
            detailSearchStatus: 'success'
          };
          found++;
          addLog(`✅ 상세정보 발견: ${result.bizmnNm} (대표: ${result.rprsvNm})`);
        } else {
          if (originalIndex !== -1) {
            results[originalIndex] = {
              ...results[originalIndex],
              detailSearchStatus: 'not_found'
            };
          }
          errors++;
          addLog(`❌ 상세정보 없음: ${result.error}`);
        }
      } catch (error) {
        const originalIndex = results.findIndex(row => 
          row.name === company.name && row.businessNumber === company.businessNumber
        );
        if (originalIndex !== -1) {
          results[originalIndex] = {
            ...results[originalIndex],
            detailSearchStatus: 'error'
          };
        }
        errors++;
        addLog(`❌ 오류: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }

      const currentProgress = Math.round(((i + 1) / targetCompanies.length) * 100);
      setProgress(currentProgress);
      setStats({ total: i + 1, found, errors });

      await delay(1000);
    }

    setProcessedData(results);
    setIsProcessing(false);
    addLog(`🎉 상세정보 조회 완료! 발견: ${found}, 실패: ${errors}`);
  };

  const downloadCompleteResults = () => {
    if (processedData.length === 0) return;
    
    const headers = [
      'name', 'product', 'description', 'stage', 'totalInvestment', 'revenue', 'employee', 'category', 'keywords',
      'businessNumber', 'matchedName', 'businessStatus', 'searchResults',
      'detailBizmnNm', 'detailRprsvNm', 'operSttusCdNm', 'lctnAddr', 'rnAddr', 'ctpvNm', 
      'dclrDate', 'rprsvEmladr', 'crno', 'prmmiMnno', 'detailSearchStatus'
    ];
    
    downloadCSV(processedData, `companies_complete_${Date.now()}.csv`, headers);
    addLog('📄 최종 완성 파일 다운로드 완료');
  };

  return (
    <div className="border-2 border-gray-200 rounded-lg p-6 bg-gray-50">
      <h3 className="text-xl font-semibold text-gray-700 mb-4">
        3️⃣ 사업자 상세정보 조회 (공공데이터 API)
      </h3>
      
      <div className="bg-blue-50 border border-blue-200 p-3 rounded-md mb-4 text-sm text-blue-800">
        📋 사업자번호가 있는 회사들의 상세 정보를 조회합니다. (대표자, 주소, 영업상태 등)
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
          (사업자번호 보유 {companiesWithBizNo.length}개 중 {endIndex - startIndex + 1}개 처리)
        </span>
      </div>
      
      <div className="flex gap-2 mb-4">
        <button
          onClick={startBusinessDetailSearch}
          disabled={companiesWithBizNo.length === 0 || isProcessing}
          className="bg-blue-500 text-white px-4 py-2 rounded-md hover:bg-blue-600 disabled:bg-gray-400 disabled:cursor-not-allowed"
        >
          {isProcessing ? '처리 중...' : '상세정보 조회'}
        </button>
        
        <button
          onClick={downloadCompleteResults}
          disabled={processedData.length === 0}
          className="bg-green-500 text-white px-4 py-2 rounded-md hover:bg-green-600 disabled:bg-gray-400 disabled:cursor-not-allowed"
        >
          최종 결과 다운로드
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