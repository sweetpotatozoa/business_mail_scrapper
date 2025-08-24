'use client';

import { useEffect } from 'react';
import { useCompanyStore } from '@/store/company-store';
import Step1 from '@/components/Step1';
import Step2 from '@/components/Step2';
import Step3 from '@/components/Step3';
import LogOutput from '@/components/LogOutput';

export default function Home() {
  const { addLog } = useCompanyStore();

  useEffect(() => {
    addLog('🚀 회사 데이터 완전 처리 시스템 준비 완료');
    addLog('📋 3단계: JSON→CSV→사업자번호조회→상세정보조회');
  }, [addLog]);

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="max-w-4xl mx-auto py-8 px-4">
        <div className="bg-white rounded-xl shadow-lg p-8">
          <h1 className="text-3xl font-bold text-gray-800 text-center mb-8">
            🏢 회사 데이터 완전 처리 시스템
          </h1>
          
          <div className="space-y-6">
            <Step1 />
            <Step2 />
            <Step3 />
          </div>
          
          <LogOutput />
        </div>
      </div>
    </div>
  );
}