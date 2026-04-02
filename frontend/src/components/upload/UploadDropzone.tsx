'use client';

import React, { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload } from 'lucide-react';
import { uploadAPI } from '@/lib/api';
import { isValidImageFile, bytesToSize } from '@/utils';

interface UploadDropzoneProps {
  onUploadComplete?: (url: string) => void;
  maxSize?: number;
}

export const UploadDropzone: React.FC<UploadDropzoneProps> = ({
  onUploadComplete,
  maxSize = 5 * 1024 * 1024,
}) => {
  const onDrop = useCallback(
    async (acceptedFiles: File[]) => {
      const file = acceptedFiles[0];
      if (!file || !isValidImageFile(file)) {
        alert('Please upload a valid image file');
        return;
      }

      if (file.size > maxSize) {
        alert(`File size exceeds ${bytesToSize(maxSize)}`);
        return;
      }

      try {
        const result = await uploadAPI.uploadImage(file);
        if (onUploadComplete) {
          onUploadComplete(result.url);
        }
      } catch (error) {
        console.error('Upload failed:', error);
        alert('Failed to upload image');
      }
    },
    [maxSize, onUploadComplete]
  );

  const { getRootProps, getInputProps, isDragActive, acceptedFiles } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.gif', '.webp'],
    },
    maxSize,
    multiple: false,
  });

  return (
    <div
      {...getRootProps()}
      className={`
        border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors
        ${isDragActive ? 'border-primary bg-primary/5' : 'border-gray-300 hover:border-primary'}
      `}
    >
      <input {...getInputProps()} />
      <Upload className="w-12 h-12 mx-auto mb-4 text-gray-400" />
      <p className="text-lg font-medium">
        {isDragActive ? 'Drop the image here' : 'Drag and drop an image here'}
      </p>
      <p className="text-sm text-gray-500 mt-2">
        or click to select a file (max {bytesToSize(maxSize)})
      </p>
      {acceptedFiles.length > 0 && (
        <div className="mt-4 text-sm text-gray-600">
          Selected: {acceptedFiles[0].name} ({bytesToSize(acceptedFiles[0].size)})
        </div>
      )}
    </div>
  );
};

export async function uploadImage(file: File): Promise<string> {
  const result = await uploadAPI.uploadImage(file);
  return result.url;
}
