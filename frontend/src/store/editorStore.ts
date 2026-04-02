import { create } from 'zustand';
import { fabric } from 'fabric';
import type { Tool, Project } from '@/types';

interface EditorState {
  canvas: fabric.Canvas | null;
  currentTool: Tool;
  zoom: number;
  history: string[];
  historyIndex: number;
  isLoading: boolean;
  currentProject: Project | null;
  selectedObject: fabric.Object | null;
  
  setCanvas: (canvas: fabric.Canvas | null) => void;
  setTool: (tool: Tool) => void;
  setZoom: (zoom: number) => void;
  pushHistory: (state: string) => void;
  undo: () => void;
  redo: () => void;
  setLoading: (loading: boolean) => void;
  setCurrentProject: (project: Project | null) => void;
  setSelectedObject: (object: fabric.Object | null) => void;
}

export const useEditorStore = create<EditorState>((set, get) => ({
  canvas: null,
  currentTool: 'select',
  zoom: 1,
  history: [],
  historyIndex: -1,
  isLoading: false,
  currentProject: null,
  selectedObject: null,

  setCanvas: (canvas) => set({ canvas }),

  setTool: (tool) => {
    const { canvas } = get();
    if (canvas) {
      canvas.isDrawingMode = tool === 'draw';
      if (tool === 'select') {
        canvas.selection = true;
      } else if (tool !== 'draw') {
        canvas.selection = false;
      }
    }
    set({ currentTool: tool });
  },

  setZoom: (zoom) => {
    const { canvas } = get();
    if (canvas) {
      canvas.setZoom(zoom);
    }
    set({ zoom });
  },

  pushHistory: (state) => {
    const { history, historyIndex } = get();
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(state);
    set({
      history: newHistory,
      historyIndex: newHistory.length - 1,
    });
  },

  undo: () => {
    const { canvas, history, historyIndex } = get();
    if (historyIndex > 0 && canvas) {
      const newIndex = historyIndex - 1;
      canvas.loadFromJSON(history[newIndex], () => {
        canvas.renderAll();
        set({ historyIndex: newIndex });
      });
    }
  },

  redo: () => {
    const { canvas, history, historyIndex } = get();
    if (historyIndex < history.length - 1 && canvas) {
      const newIndex = historyIndex + 1;
      canvas.loadFromJSON(history[newIndex], () => {
        canvas.renderAll();
        set({ historyIndex: newIndex });
      });
    }
  },

  setLoading: (loading) => set({ isLoading: loading }),

  setCurrentProject: (project) => set({ currentProject: project }),

  setSelectedObject: (object) => set({ selectedObject: object }),
}));
