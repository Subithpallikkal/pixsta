'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { useCanvas } from '@/hooks/useCanvas';
import { useEditorStore } from '@/store/editorStore';
import { uploadImage } from '@/components/upload';
import { downloadImage } from '@/utils';
import {
  MousePointer,
  Hand,
  Pencil,
  Type,
  Square,
  Circle,
  Triangle,
  Crop,
  Undo2,
  Redo2,
  ZoomIn,
  ZoomOut,
  Download,
  Trash2,
  FlipHorizontal,
  FlipVertical,
  RotateCw,
  Move,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

export const CanvasEditor = () => {
  const { canvasRef, addText, addShape, addImage, rotate, flip, exportCanvas } = useCanvas();
  const {
    currentTool,
    setTool,
    zoom,
    setZoom,
    undo,
    redo,
    history,
    historyIndex,
    pushHistory,
  } = useEditorStore();
  const [imageUrl, setImageUrl] = useState<string>('');

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const url = await uploadImage(file);
    setImageUrl(url);
    addImage(url);
  };

  const handleExport = (format: 'png' | 'jpg') => {
    const dataUrl = exportCanvas(format);
    if (dataUrl) {
      downloadImage(dataUrl, `edited-image.${format}`);
    }
  };

  const handleZoomIn = () => {
    setZoom(Math.min(zoom + 0.1, 3));
  };

  const handleZoomOut = () => {
    setZoom(Math.max(zoom - 0.1, 0.5));
  };

  const handleDelete = () => {
    const canvas = useEditorStore.getState().canvas;
    if (canvas) {
      const activeObject = canvas.getActiveObject();
      if (activeObject) {
        canvas.remove(activeObject);
        canvas.renderAll();
        pushHistory(JSON.stringify(canvas.toJSON()));
      }
    }
  };

  return (
    <div className="flex h-screen bg-gray-50">
      <aside className="w-16 bg-white border-r flex flex-col items-center py-4 space-y-2">
        <TooltipProvider>
          <ToolButton
            icon={<MousePointer className="w-5 h-5" />}
            tooltip="Select"
            active={currentTool === 'select'}
            onClick={() => setTool('select')}
          />
          <ToolButton
            icon={<Hand className="w-5 h-5" />}
            tooltip="Pan"
            active={currentTool === 'pan'}
            onClick={() => setTool('pan')}
          />
          <ToolButton
            icon={<Pencil className="w-5 h-5" />}
            tooltip="Draw"
            active={currentTool === 'draw'}
            onClick={() => setTool('draw')}
          />
          <ToolButton
            icon={<Type className="w-5 h-5" />}
            tooltip="Text"
            active={currentTool === 'text'}
            onClick={() => {
              setTool('text');
              addText();
            }}
          />
          <ToolButton
            icon={<Square className="w-5 h-5" />}
            tooltip="Rectangle"
            onClick={() => addShape('rect')}
          />
          <ToolButton
            icon={<Circle className="w-5 h-5" />}
            tooltip="Circle"
            onClick={() => addShape('circle')}
          />
          <ToolButton
            icon={<Triangle className="w-5 h-5" />}
            tooltip="Triangle"
            onClick={() => addShape('triangle')}
          />
          <ToolButton
            icon={<Crop className="w-5 h-5" />}
            tooltip="Crop"
            active={currentTool === 'crop'}
            onClick={() => setTool('crop')}
          />
        </TooltipProvider>

        <div className="w-10 h-px bg-gray-200 my-2" />

        <ToolButton
          icon={<Undo2 className="w-5 h-5" />}
          tooltip="Undo"
          onClick={undo}
          disabled={historyIndex <= 0}
        />
        <ToolButton
          icon={<Redo2 className="w-5 h-5" />}
          tooltip="Redo"
          onClick={redo}
          disabled={historyIndex >= history.length - 1}
        />

        <div className="w-10 h-px bg-gray-200 my-2" />

        <ToolButton
          icon={<FlipHorizontal className="w-5 h-5" />}
          tooltip="Flip Horizontal"
          onClick={() => flip('horizontal')}
        />
        <ToolButton
          icon={<FlipVertical className="w-5 h-5" />}
          tooltip="Flip Vertical"
          onClick={() => flip('vertical')}
        />
        <ToolButton
          icon={<RotateCw className="w-5 h-5" />}
          tooltip="Rotate 90°"
          onClick={() => rotate(90)}
        />

        <div className="w-10 h-px bg-gray-200 my-2" />

        <ToolButton
          icon={<Trash2 className="w-5 h-5" />}
          tooltip="Delete"
          onClick={handleDelete}
        />

        <div className="mt-auto space-y-2">
          <ToolButton
            icon={<ZoomIn className="w-5 h-5" />}
            tooltip="Zoom In"
            onClick={handleZoomIn}
          />
          <ToolButton
            icon={<ZoomOut className="w-5 h-5" />}
            tooltip="Zoom Out"
            onClick={handleZoomOut}
          />
        </div>
      </aside>

      <main className="flex-1 flex flex-col">
        <header className="h-14 bg-white border-b px-4 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <input
              type="file"
              accept="image/*"
              onChange={handleFileUpload}
              className="hidden"
              id="image-upload"
            />
            <Button variant="outline" size="sm">
              <label htmlFor="image-upload" className="cursor-pointer">
                Upload Image
              </label>
            </Button>
          </div>
          <div className="flex items-center space-x-2">
            <span className="text-sm text-gray-500">Zoom: {Math.round(zoom * 100)}%</span>
            <Button variant="outline" size="sm" onClick={() => handleExport('png')}>
              <Download className="w-4 h-4 mr-2" />
              Export PNG
            </Button>
            <Button variant="outline" size="sm" onClick={() => handleExport('jpg')}>
              <Download className="w-4 h-4 mr-2" />
              Export JPG
            </Button>
          </div>
        </header>

        <div className="flex-1 overflow-auto bg-gray-100 p-8 flex items-center justify-center">
          <div className="bg-white shadow-xl rounded-lg overflow-hidden">
            <canvas ref={canvasRef} />
          </div>
        </div>
      </main>
    </div>
  );
};

interface ToolButtonProps {
  icon: React.ReactNode;
  tooltip: string;
  active?: boolean;
  disabled?: boolean;
  onClick?: () => void;
}

const ToolButton: React.FC<ToolButtonProps> = ({
  icon,
  tooltip,
  active,
  disabled,
  onClick,
}) => {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          onClick={onClick}
          disabled={disabled}
          className={`
            p-2 rounded-md transition-colors
            ${active ? 'bg-primary text-white' : 'hover:bg-gray-100'}
            ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
          `}
        >
          {icon}
        </button>
      </TooltipTrigger>
      <TooltipContent side="right">
        <p>{tooltip}</p>
      </TooltipContent>
    </Tooltip>
  );
};
