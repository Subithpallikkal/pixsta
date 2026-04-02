'use client';

import { useEffect, useRef, useCallback } from 'react';
import { fabric } from 'fabric';
import { useEditorStore } from '@/store/editorStore';

export const useCanvas = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fabricCanvasRef = useRef<fabric.Canvas | null>(null);
  const { 
    setCanvas, 
    pushHistory, 
    setSelectedObject,
    currentTool 
  } = useEditorStore();

  useEffect(() => {
    if (!canvasRef.current) return;

    const canvas = new fabric.Canvas(canvasRef.current, {
      width: 800,
      height: 600,
      backgroundColor: '#ffffff',
      preserveObjectStacking: true,
    });

    fabricCanvasRef.current = canvas;
    setCanvas(canvas);

    canvas.on('object:modified', () => {
      pushHistory(JSON.stringify(canvas.toJSON()));
    });

    canvas.on('selection:created', (e) => {
      setSelectedObject(e.selected?.[0] || null);
    });

    canvas.on('selection:updated', (e) => {
      setSelectedObject(e.selected?.[0] || null);
    });

    canvas.on('selection:cleared', () => {
      setSelectedObject(null);
    });

    pushHistory(JSON.stringify(canvas.toJSON()));

    return () => {
      canvas.dispose();
    };
  }, []);

  const addText = useCallback((options?: fabric.ITextboxOptions) => {
    const canvas = fabricCanvasRef.current;
    if (!canvas) return;

    const text = new fabric.Textbox('Enter text', {
      left: 100,
      top: 100,
      fontSize: 24,
      fontFamily: 'Arial',
      fill: '#000000',
      ...options,
    });

    canvas.add(text);
    canvas.setActiveObject(text);
    canvas.renderAll();
    pushHistory(JSON.stringify(canvas.toJSON()));
  }, [pushHistory]);

  const addShape = useCallback((type: 'rect' | 'circle' | 'triangle', options?: any) => {
    const canvas = fabricCanvasRef.current;
    if (!canvas) return;

    let shape: fabric.Object;

    switch (type) {
      case 'rect':
        shape = new fabric.Rect({
          left: 100,
          top: 100,
          width: 100,
          height: 100,
          fill: 'transparent',
          stroke: '#000000',
          strokeWidth: 2,
          ...options,
        });
        break;
      case 'circle':
        shape = new fabric.Circle({
          left: 100,
          top: 100,
          radius: 50,
          fill: 'transparent',
          stroke: '#000000',
          strokeWidth: 2,
          ...options,
        });
        break;
      case 'triangle':
        shape = new fabric.Triangle({
          left: 100,
          top: 100,
          width: 100,
          height: 100,
          fill: 'transparent',
          stroke: '#000000',
          strokeWidth: 2,
          ...options,
        });
        break;
    }

    canvas.add(shape);
    canvas.setActiveObject(shape);
    canvas.renderAll();
    pushHistory(JSON.stringify(canvas.toJSON()));
  }, [pushHistory]);

  const addImage = useCallback((url: string) => {
    const canvas = fabricCanvasRef.current;
    if (!canvas) return;

    fabric.Image.fromURL(url, (img) => {
      if (!img) return;
      
      const containerWidth = canvas.width || 800;
      const containerHeight = canvas.height || 600;
      
      const scale = Math.min(
        containerWidth / img.width!,
        containerHeight / img.height!,
        1
      );

      img.set({
        left: (containerWidth - img.width! * scale) / 2,
        top: (containerHeight - img.height! * scale) / 2,
        scaleX: scale,
        scaleY: scale,
      });

      canvas.add(img);
      canvas.setActiveObject(img);
      canvas.renderAll();
      pushHistory(JSON.stringify(canvas.toJSON()));
    });
  }, [pushHistory]);

  const cropImage = useCallback(() => {
    const canvas = fabricCanvasRef.current;
    if (!canvas) return;

    const activeObject = canvas.getActiveObject();
    if (!activeObject || !(activeObject instanceof fabric.Image)) {
      console.warn('Select an image to crop');
      return;
    }

    const clippingRect = new fabric.Rect({
      left: activeObject.left,
      top: activeObject.top,
      width: activeObject.width! * activeObject.scaleX!,
      height: activeObject.height! * activeObject.scaleY!,
      fill: 'transparent',
      stroke: 'red',
      strokeWidth: 2,
      strokeDashArray: [5, 5],
      selectable: true,
      hasControls: true,
    });

    canvas.add(clippingRect);
    canvas.setActiveObject(clippingRect);
    canvas.renderAll();
  }, []);

  const rotate = useCallback((angle: number) => {
    const canvas = fabricCanvasRef.current;
    if (!canvas) return;

    const activeObject = canvas.getActiveObject();
    if (activeObject) {
      activeObject.rotate((activeObject.angle || 0) + angle);
      canvas.renderAll();
      pushHistory(JSON.stringify(canvas.toJSON()));
    }
  }, [pushHistory]);

  const flip = useCallback((direction: 'horizontal' | 'vertical') => {
    const canvas = fabricCanvasRef.current;
    if (!canvas) return;

    const activeObject = canvas.getActiveObject();
    if (activeObject) {
      if (direction === 'horizontal') {
        activeObject.set('flipX', !activeObject.flipX);
      } else {
        activeObject.set('flipY', !activeObject.flipY);
      }
      canvas.renderAll();
      pushHistory(JSON.stringify(canvas.toJSON()));
    }
  }, [pushHistory]);

  const resize = useCallback((width: number, height: number) => {
    const canvas = fabricCanvasRef.current;
    if (!canvas) return;

    canvas.setWidth(width);
    canvas.setHeight(height);
    canvas.renderAll();
    pushHistory(JSON.stringify(canvas.toJSON()));
  }, [pushHistory]);

  const zoom = useCallback((level: number) => {
    const canvas = fabricCanvasRef.current;
    if (!canvas) return;

    canvas.setZoom(level);
    canvas.renderAll();
  }, []);

  const exportCanvas = useCallback((format: 'png' | 'jpg' = 'png', quality: number = 1) => {
    const canvas = fabricCanvasRef.current;
    if (!canvas) return null;

    return canvas.toDataURL({
      format,
      quality,
      multiplier: 2,
    });
  }, []);

  return {
    canvasRef,
    fabricCanvas: fabricCanvasRef.current,
    addText,
    addShape,
    addImage,
    cropImage,
    rotate,
    flip,
    resize,
    zoom,
    exportCanvas,
  };
};
