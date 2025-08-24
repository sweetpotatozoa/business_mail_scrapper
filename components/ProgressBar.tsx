'use client';

interface ProgressBarProps {
  progress: number;
  className?: string;
}

export default function ProgressBar({ progress, className = '' }: ProgressBarProps) {
  return (
    <div className={`bg-gray-200 rounded-full h-6 overflow-hidden ${className}`}>
      <div 
        className="bg-gradient-to-r from-green-500 to-emerald-500 h-full transition-all duration-300 flex items-center justify-center text-white text-sm font-bold"
        style={{ width: `${progress}%` }}
      >
        {progress}%
      </div>
    </div>
  );
}