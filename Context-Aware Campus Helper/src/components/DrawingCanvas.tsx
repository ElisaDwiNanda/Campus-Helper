import { useRef, useEffect, useState, useCallback } from 'react';
import { Button } from './ui/button';
import { Slider } from './ui/slider';
import { Card, CardContent } from './ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Separator } from './ui/separator';
import { 
  Pen, 
  Pencil, 
  Highlighter, 
  Eraser, 
  Undo2, 
  Redo2, 
  Download, 
  Trash2, 
  Palette,
  Square
} from 'lucide-react';

export interface DrawingCanvasProps {
  width?: number;
  height?: number;
  onSave?: (dataUrl: string) => void;
  initialDrawing?: string;
}

interface DrawingPath {
  tool: string;
  color: string;
  size: number;
  points: { x: number; y: number }[];
  opacity?: number;
}

export function DrawingCanvas({ 
  width = 800, 
  height = 600, 
  onSave, 
  initialDrawing 
}: DrawingCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [currentTool, setCurrentTool] = useState('pen');
  const [currentColor, setCurrentColor] = useState('#000000');
  const [currentSize, setCurrentSize] = useState(3);
  const [paths, setPaths] = useState<DrawingPath[]>([]);
  const [currentPath, setCurrentPath] = useState<DrawingPath | null>(null);
  const [undoStack, setUndoStack] = useState<DrawingPath[][]>([]);
  const [redoStack, setRedoStack] = useState<DrawingPath[][]>([]);

  // Tool configurations
  const tools = {
    pen: { 
      name: 'Pen', 
      icon: Pen, 
      opacity: 1.0, 
      lineCap: 'round' as CanvasLineCap,
      lineJoin: 'round' as CanvasLineJoin
    },
    pencil: { 
      name: 'Pencil', 
      icon: Pencil, 
      opacity: 0.8, 
      lineCap: 'round' as CanvasLineCap,
      lineJoin: 'round' as CanvasLineJoin
    },
    marker: { 
      name: 'Marker', 
      icon: Highlighter, 
      opacity: 0.6, 
      lineCap: 'round' as CanvasLineCap,
      lineJoin: 'round' as CanvasLineJoin
    },
    highlighter: { 
      name: 'Highlighter', 
      icon: Square, 
      opacity: 0.3, 
      lineCap: 'butt' as CanvasLineCap,
      lineJoin: 'miter' as CanvasLineJoin
    },
    eraser: { 
      name: 'Eraser', 
      icon: Eraser, 
      opacity: 1.0, 
      lineCap: 'round' as CanvasLineCap,
      lineJoin: 'round' as CanvasLineJoin
    }
  };

  // Color palette
  const colorPalette = [
    '#000000', '#1f2937', '#374151', '#6b7280', // Grays
    '#dc2626', '#ea580c', '#d97706', '#eab308', // Reds to yellows
    '#65a30d', '#16a34a', '#059669', '#0d9488', // Greens
    '#0891b2', '#0284c7', '#2563eb', '#4f46e5', // Blues
    '#7c3aed', '#9333ea', '#c026d3', '#db2777', // Purples to pinks
  ];

  // Initialize canvas and load initial drawing
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas size
    canvas.width = width;
    canvas.height = height;

    // Load initial drawing if provided
    if (initialDrawing) {
      const img = new Image();
      img.onload = () => {
        ctx.clearRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0);
      };
      img.src = initialDrawing;
    } else {
      // Clear canvas with white background
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, width, height);
    }
  }, [width, height, initialDrawing]);

  // Redraw canvas
  const redrawCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);

    // Draw all paths
    paths.forEach(path => {
      if (path.points.length < 2) return;

      ctx.beginPath();
      ctx.strokeStyle = path.tool === 'eraser' ? '#ffffff' : path.color;
      ctx.lineWidth = path.size;
      ctx.globalAlpha = path.opacity || tools[path.tool as keyof typeof tools]?.opacity || 1;
      ctx.lineCap = tools[path.tool as keyof typeof tools]?.lineCap || 'round';
      ctx.lineJoin = tools[path.tool as keyof typeof tools]?.lineJoin || 'round';

      // For highlighter, use special blending
      if (path.tool === 'highlighter') {
        ctx.globalCompositeOperation = 'multiply';
      } else if (path.tool === 'eraser') {
        ctx.globalCompositeOperation = 'destination-out';
      } else {
        ctx.globalCompositeOperation = 'source-over';
      }

      ctx.moveTo(path.points[0].x, path.points[0].y);
      
      // Use quadratic curves for smoother lines
      for (let i = 1; i < path.points.length; i++) {
        const current = path.points[i];
        const previous = path.points[i - 1];
        const midX = (current.x + previous.x) / 2;
        const midY = (current.y + previous.y) / 2;
        
        if (i === 1) {
          ctx.lineTo(midX, midY);
        } else {
          ctx.quadraticCurveTo(previous.x, previous.y, midX, midY);
        }
      }
      
      // Draw the last point
      if (path.points.length > 1) {
        const lastPoint = path.points[path.points.length - 1];
        ctx.lineTo(lastPoint.x, lastPoint.y);
      }

      ctx.stroke();
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
    });
  }, [paths, width, height, tools]);

  // Redraw when paths change
  useEffect(() => {
    redrawCanvas();
  }, [redrawCanvas]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey) {
        switch (e.key) {
          case 'z':
            e.preventDefault();
            if (e.shiftKey) {
              redo();
            } else {
              undo();
            }
            break;
          case 'y':
            e.preventDefault();
            redo();
            break;
          case 's':
            e.preventDefault();
            saveDrawing();
            break;
          case 'd':
            e.preventDefault();
            downloadDrawing();
            break;
          default:
            break;
        }
      }

      // Number keys for tool selection
      if (!e.ctrlKey && !e.metaKey && !e.altKey) {
        const toolKeys = ['1', '2', '3', '4', '5'];
        const toolNames = ['pen', 'pencil', 'marker', 'highlighter', 'eraser'];
        const keyIndex = toolKeys.indexOf(e.key);
        
        if (keyIndex !== -1 && toolNames[keyIndex]) {
          setCurrentTool(toolNames[keyIndex]);
        }
      }
    };

    document.addEventListener('keydown', handleKeyPress);
    return () => document.removeEventListener('keydown', handleKeyPress);
  }, [undoStack.length, redoStack.length]);

  // Get mouse/touch position
  const getEventPos = (e: React.MouseEvent | React.TouchEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };

    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    if ('touches' in e) {
      const touch = e.touches[0] || e.changedTouches[0];
      return {
        x: (touch.clientX - rect.left) * scaleX,
        y: (touch.clientY - rect.top) * scaleY
      };
    } else {
      return {
        x: (e.clientX - rect.left) * scaleX,
        y: (e.clientY - rect.top) * scaleY
      };
    }
  };

  const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    setIsDrawing(true);
    const pos = getEventPos(e);
    
    const newPath: DrawingPath = {
      tool: currentTool,
      color: currentColor,
      size: currentTool === 'highlighter' ? currentSize * 3 : currentSize,
      points: [pos],
      opacity: tools[currentTool as keyof typeof tools]?.opacity
    };
    
    setCurrentPath(newPath);
    
    // Save state for undo
    setUndoStack(prev => [...prev, paths]);
    setRedoStack([]); // Clear redo stack when new action is performed
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing || !currentPath) return;
    
    const pos = getEventPos(e);
    const updatedPath = {
      ...currentPath,
      points: [...currentPath.points, pos]
    };
    
    setCurrentPath(updatedPath);
    
    // Temporary draw for immediate feedback
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Redraw everything including current path
    const tempPaths = [...paths, updatedPath];
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);
    
    tempPaths.forEach(path => {
      if (path.points.length < 2) return;

      ctx.beginPath();
      ctx.strokeStyle = path.tool === 'eraser' ? '#ffffff' : path.color;
      ctx.lineWidth = path.size;
      ctx.globalAlpha = path.opacity || tools[path.tool as keyof typeof tools]?.opacity || 1;
      ctx.lineCap = tools[path.tool as keyof typeof tools]?.lineCap || 'round';
      ctx.lineJoin = tools[path.tool as keyof typeof tools]?.lineJoin || 'round';

      if (path.tool === 'highlighter') {
        ctx.globalCompositeOperation = 'multiply';
      } else if (path.tool === 'eraser') {
        ctx.globalCompositeOperation = 'destination-out';
      } else {
        ctx.globalCompositeOperation = 'source-over';
      }

      ctx.moveTo(path.points[0].x, path.points[0].y);
      
      for (let i = 1; i < path.points.length; i++) {
        const current = path.points[i];
        const previous = path.points[i - 1];
        const midX = (current.x + previous.x) / 2;
        const midY = (current.y + previous.y) / 2;
        
        if (i === 1) {
          ctx.lineTo(midX, midY);
        } else {
          ctx.quadraticCurveTo(previous.x, previous.y, midX, midY);
        }
      }
      
      if (path.points.length > 1) {
        const lastPoint = path.points[path.points.length - 1];
        ctx.lineTo(lastPoint.x, lastPoint.y);
      }

      ctx.stroke();
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
    });
  };

  const stopDrawing = () => {
    if (currentPath && currentPath.points.length > 0) {
      setPaths(prev => [...prev, currentPath]);
    }
    setIsDrawing(false);
    setCurrentPath(null);
  };

  const undo = () => {
    if (undoStack.length === 0) return;
    
    const previousState = undoStack[undoStack.length - 1];
    setRedoStack(prev => [paths, ...prev]);
    setPaths(previousState);
    setUndoStack(prev => prev.slice(0, -1));
  };

  const redo = () => {
    if (redoStack.length === 0) return;
    
    const nextState = redoStack[0];
    setUndoStack(prev => [...prev, paths]);
    setPaths(nextState);
    setRedoStack(prev => prev.slice(1));
  };

  const clearCanvas = () => {
    setUndoStack(prev => [...prev, paths]);
    setRedoStack([]);
    setPaths([]);
  };

  const saveDrawing = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const dataUrl = canvas.toDataURL('image/png');
    onSave?.(dataUrl);
  };

  const downloadDrawing = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const dataUrl = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.download = `campus-drawing-${Date.now()}.png`;
    link.href = dataUrl;
    link.click();

    // Show toast notification
    import('sonner@2.0.3').then(({ toast }) => {
      toast.success('Drawing downloaded successfully! 🎨');
    });
  };

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-wrap items-center gap-4">
            {/* Tools */}
            <div className="flex items-center gap-2">
              {Object.entries(tools).map(([key, tool]) => {
                const Icon = tool.icon;
                return (
                  <Button
                    key={key}
                    variant={currentTool === key ? "default" : "outline"}
                    size="sm"
                    onClick={() => setCurrentTool(key)}
                    className="p-2"
                  >
                    <Icon className="w-4 h-4" />
                  </Button>
                );
              })}
            </div>

            <Separator orientation="vertical" className="h-6" />

            {/* Size Control */}
            <div className="flex items-center gap-2 min-w-32">
              <span className="text-sm">Size:</span>
              <Slider
                value={[currentSize]}
                onValueChange={([value]) => setCurrentSize(value)}
                min={1}
                max={20}
                step={1}
                className="flex-1"
              />
              <span className="text-xs w-6 text-center">{currentSize}</span>
            </div>

            <Separator orientation="vertical" className="h-6" />

            {/* Color Palette */}
            <div className="flex items-center gap-2">
              <Palette className="w-4 h-4" />
              <div className="flex flex-wrap gap-1 max-w-48">
                {colorPalette.map((color) => (
                  <button
                    key={color}
                    onClick={() => setCurrentColor(color)}
                    className={`w-6 h-6 rounded-full border-2 transition-transform hover:scale-110 ${
                      currentColor === color ? 'border-foreground' : 'border-muted'
                    }`}
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
              <input
                type="color"
                value={currentColor}
                onChange={(e) => setCurrentColor(e.target.value)}
                className="w-8 h-8 rounded border-2 border-muted cursor-pointer"
              />
            </div>

            <Separator orientation="vertical" className="h-6" />

            {/* Actions */}
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={undo}
                disabled={undoStack.length === 0}
              >
                <Undo2 className="w-4 h-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={redo}
                disabled={redoStack.length === 0}
              >
                <Redo2 className="w-4 h-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={clearCanvas}
              >
                <Trash2 className="w-4 h-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={downloadDrawing}
              >
                <Download className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Canvas */}
      <div className="border rounded-lg overflow-hidden bg-white shadow-sm">
        <canvas
          ref={canvasRef}
          className="block cursor-crosshair touch-none"
          style={{ width: '100%', height: 'auto', maxWidth: width }}
          onMouseDown={startDrawing}
          onMouseMove={draw}
          onMouseUp={stopDrawing}
          onMouseLeave={stopDrawing}
          onTouchStart={startDrawing}
          onTouchMove={draw}
          onTouchEnd={stopDrawing}
        />
      </div>

      {/* Canvas Info */}
      <div className="text-sm text-muted-foreground text-center space-y-1">
        <div>Canvas: {width} × {height} pixels • Current tool: {tools[currentTool as keyof typeof tools]?.name}</div>
        <div className="text-xs">
          Shortcuts: 1-5 (tools) • Ctrl+Z (undo) • Ctrl+Y (redo) • Ctrl+S (save) • Ctrl+D (download)
        </div>
      </div>
    </div>
  );
}