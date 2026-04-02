import { fabric } from 'fabric';

export interface User {
  id: string;
  email: string;
  name: string;
  createdAt: Date;
}

export interface Project {
  id: string;
  userId: string;
  name: string;
  thumbnail: string;
  canvasData: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CanvasState {
  fabricCanvas: fabric.Canvas | null;
  selectedObject: fabric.Object | null;
  history: string[];
  historyIndex: number;
  zoom: number;
  isDrawing: boolean;
  tool: Tool;
}

export type Tool = 
  | 'select'
  | 'pan'
  | 'draw'
  | 'text'
  | 'shape'
  | 'crop'
  | 'eraser';

export interface ShapeType {
  type: 'rect' | 'circle' | 'triangle' | 'line';
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
}

export interface TextOptions {
  text: string;
  fontSize: number;
  fontFamily: string;
  fill: string;
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
}

export interface TransformOptions {
  angle: number;
  scaleX: number;
  scaleY: number;
  flipX: boolean;
  flipY: boolean;
}

export interface ExportOptions {
  format: 'png' | 'jpg';
  quality: number;
  multiplier: number;
}

export interface AIRequest {
  type: 'background-remover' | 'upscale' | 'generative-fill' | 'outpainting';
  imageUrl: string;
  mask?: string;
  prompt?: string;
  scale?: number;
}

export interface AIResponse {
  success: boolean;
  resultUrl?: string;
  error?: string;
}

export interface UploadResponse {
  url: string;
  key: string;
}
