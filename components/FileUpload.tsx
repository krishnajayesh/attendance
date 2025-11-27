import React, { useCallback } from 'react';
import { UploadCloud } from 'lucide-react';

interface FileUploadProps {
  onFileSelect: (file: File) => void;
  isLoading: boolean;
}

const FileUpload: React.FC<FileUploadProps> = ({ onFileSelect, isLoading }) => {
  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      if (isLoading) return;
      
      if (e.dataTransfer.files && e.dataTransfer.files[0]) {
        onFileSelect(e.dataTransfer.files[0]);
      }
    },
    [onFileSelect, isLoading]
  );

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onFileSelect(e.target.files[0]);
    }
  };

  return (
    <div
      onDrop={handleDrop}
      onDragOver={(e) => e.preventDefault()}
      className={`relative w-full max-w-2xl mx-auto border-2 border-dashed rounded-2xl p-10 text-center transition-all duration-300 ${
        isLoading
          ? 'border-gray-300 bg-gray-50 cursor-not-allowed opacity-70'
          : 'border-primary/30 bg-white hover:border-primary hover:bg-primary/5 cursor-pointer shadow-sm hover:shadow-md'
      }`}
    >
      <input
        type="file"
        accept="image/*"
        onChange={handleChange}
        disabled={isLoading}
        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
      />
      
      <div className="flex flex-col items-center justify-center space-y-4">
        <div className={`p-4 rounded-full ${isLoading ? 'bg-gray-200' : 'bg-primary/10'}`}>
          <UploadCloud 
            className={`w-10 h-10 ${isLoading ? 'text-gray-400' : 'text-primary'}`} 
          />
        </div>
        <div>
          <h3 className="text-lg font-semibold text-gray-900">
            {isLoading ? 'Analyzing Attendance...' : 'Upload Attendance Sheet'}
          </h3>
          <p className="text-sm text-gray-500 mt-1">
            {isLoading 
              ? 'Please wait while we calculate your skippable classes.' 
              : 'Drag & drop or click to select your screenshot'}
          </p>
        </div>
      </div>
    </div>
  );
};

export default FileUpload;