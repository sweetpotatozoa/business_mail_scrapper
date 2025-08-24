import { create } from 'zustand';

export interface Company {
  name: string;
  product: string;
  description: string;
  stage: string;
  totalInvestment: string;
  revenue: string;
  employee: string;
  category: string;
  keywords: string;
  businessNumber?: string;
  matchedName?: string;
  businessStatus?: string;
  searchResults?: string;
  detailBizmnNm?: string;
  detailRprsvNm?: string;
  operSttusCdNm?: string;
  lctnAddr?: string;
  rnAddr?: string;
  ctpvNm?: string;
  dclrDate?: string;
  rprsvEmladr?: string;
  crno?: string;
  prmmiMnno?: string;
  detailSearchStatus?: string;
}

interface CompanyState {
  jsonData: Company[];
  csvData: Company[];
  businessData: Company[];
  completeData: Company[];
  isProcessing: boolean;
  currentStep: number;
  logs: string[];
  
  // Actions
  setJsonData: (data: Company[]) => void;
  setCsvData: (data: Company[]) => void;
  setBusinessData: (data: Company[]) => void;
  setCompleteData: (data: Company[]) => void;
  setIsProcessing: (processing: boolean) => void;
  setCurrentStep: (step: number) => void;
  addLog: (message: string) => void;
  clearLogs: () => void;
}

export const useCompanyStore = create<CompanyState>((set, get) => ({
  jsonData: [],
  csvData: [],
  businessData: [],
  completeData: [],
  isProcessing: false,
  currentStep: 1,
  logs: [],

  setJsonData: (data) => set({ jsonData: data }),
  setCsvData: (data) => set({ csvData: data }),
  setBusinessData: (data) => set({ businessData: data }),
  setCompleteData: (data) => set({ completeData: data }),
  setIsProcessing: (processing) => set({ isProcessing: processing }),
  setCurrentStep: (step) => set({ currentStep: step }),
  addLog: (message) => {
    const timestamp = new Date().toLocaleTimeString();
    const formattedMessage = `[${timestamp}] ${message}`;
    set((state) => ({ logs: [...state.logs, formattedMessage] }));
  },
  clearLogs: () => set({ logs: [] }),
}));