# Development Guide

## Implementation Details and Key Code Snippets

This guide provides detailed implementation examples for each major feature.

## 1. Canvas Editor Setup

### Fabric.js Initialization

```typescript
// src/hooks/useCanvas.ts
import { useEffect, useRef } from 'react';
import { fabric } from 'fabric';

export const useCanvas = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fabricCanvasRef = useRef<fabric.Canvas | null>(null);

  useEffect(() => {
    if (!canvasRef.current) return;

    const canvas = new fabric.Canvas(canvasRef.current, {
      width: 800,
      height: 600,
      backgroundColor: '#ffffff',
      preserveObjectStacking: true,
    });

    fabricCanvasRef.current = canvas;

    // Event listeners
    canvas.on('object:modified', () => {
      saveToHistory();
    });

    return () => {
      canvas.dispose();
    };
  }, []);

  return { canvasRef, fabricCanvas: fabricCanvasRef.current };
};
```

## 2. Undo/Redo System

```typescript
// src/store/editorStore.ts
interface HistoryState {
  past: string[];
  present: string;
  future: string[];
}

const useHistoryStore = create<{
  history: HistoryState;
  pushHistory: (state: string) => void;
  undo: () => string | null;
  redo: () => string | null;
}>((set, get) => ({
  history: { past: [], present: '', future: [] },

  pushHistory: (state) => {
    set((s) => ({
      history: {
        past: [...s.history.past, s.history.present],
        present: state,
        future: [],
      },
    }));
  },

  undo: () => {
    const { history } = get();
    if (history.past.length === 0) return null;
    
    const previous = history.past[history.past.length - 1];
    const newPast = history.past.slice(0, -1);
    
    set({
      history: {
        past: newPast,
        present: previous,
        future: [history.present, ...history.future],
      },
    });
    
    return previous;
  },

  redo: () => {
    const { history } = get();
    if (history.future.length === 0) return null;
    
    const next = history.future[0];
    const newFuture = history.future.slice(1);
    
    set({
      history: {
        past: [...history.past, history.present],
        present: next,
        future: newFuture,
      },
    });
    
    return next;
  },
}));
```

## 3. Image Upload with Presigned URLs

```typescript
// backend/src/upload/upload.service.ts
@Injectable()
export class UploadService {
  async getPresignedUploadUrl(
    filename: string,
    contentType: string,
  ): Promise<{ uploadUrl: string; key: string }> {
    const key = `uploads/${uuidv4()}-${filename}`;
    
    const command = new PutObjectCommand({
      Bucket: this.bucket,
      Key: key,
      ContentType: contentType,
    });

    const uploadUrl = await getSignedUrl(this.s3Client, command, {
      expiresIn: 3600,
    });

    return { uploadUrl, key };
  }
}

// frontend/src/lib/upload.ts
export async function getPresignedUrl(filename: string, contentType: string) {
  const response = await api.get('/upload/presign', {
    params: { filename, contentType },
  });
  return response.data;
}

export async function uploadToS3(presignedUrl: string, file: File) {
  await fetch(presignedUrl, {
    method: 'PUT',
    body: file,
    headers: { 'Content-Type': file.type },
  });
}
```

## 4. JWT Authentication Flow

```typescript
// backend/src/auth/auth.service.ts
@Injectable()
export class AuthService {
  async login(dto: LoginDto) {
    const [user] = await this.db
      .select()
      .from(users)
      .where(eq(users.email, dto.email))
      .limit(1);

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isValid = await bcrypt.compare(dto.password, user.password);
    if (!isValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const token = this.jwtService.sign({
      sub: user.id,
      email: user.email,
    });

    return { user: { id: user.id, email: user.email }, token };
  }
}
```

```typescript
// frontend/src/lib/auth.ts
export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      authAPI.getProfile()
        .then((res) => setUser(res.data))
        .catch(() => logout())
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (email: string, password: string) => {
    const res = await authAPI.login(email, password);
    localStorage.setItem('token', res.data.token);
    setUser(res.data.user);
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
  };

  return { user, loading, login, logout };
}
```

## 5. AI Background Removal

```typescript
// backend/src/ai/ai.service.ts
@Injectable()
export class AIService {
  async removeBackground(imageUrl: string): Promise<string> {
    const apiKey = this.configService.get<string>('REMOVE_BG_API_KEY');

    const response = await fetch('https://api.remove.bg/v1.0/removebg', {
      method: 'POST',
      headers: {
        'X-Api-Key': apiKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        image_url: imageUrl,
        size: 'auto',
        format: 'png',
        channels: 'rgba',
      }),
    });

    if (!response.ok) {
      throw new BadRequestException('Background removal failed');
    }

    const buffer = await response.arrayBuffer();
    const base64 = Buffer.from(buffer).toString('base64');
    
    return `data:image/png;base64,${base64}`;
  }
}
```

```typescript
// frontend/src/components/ai/AIRemover.tsx
export const BackgroundRemover: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const { fabricCanvas } = useCanvas();

  const removeBackground = async () => {
    if (!fabricCanvas) return;

    setLoading(true);
    try {
      // Get current canvas as image
      const imageData = fabricCanvas.toDataURL();
      
      // Call API
      const result = await aiAPI.removeBackground(imageData);
      
      // Load result back to canvas
      fabric.Image.fromURL(result.resultUrl, (img) => {
        fabricCanvas.clear();
        fabricCanvas.add(img);
        fabricCanvas.renderAll();
      });
    } catch (error) {
      console.error('Background removal failed:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button onClick={removeBackground} disabled={loading}>
      {loading ? 'Removing...' : 'Remove Background'}
    </Button>
  );
};
```

## 6. Project Save/Load

```typescript
// frontend/src/hooks/useProject.ts
export const useProject = () => {
  const { fabricCanvas } = useCanvas();
  const [projectId, setProjectId] = useState<string | null>(null);

  const saveProject = async (name: string) => {
    if (!fabricCanvas) return null;

    const canvasData = JSON.stringify(fabricCanvas.toJSON());
    const thumbnail = fabricCanvas.toDataURL({
      format: 'jpeg',
      quality: 0.5,
      multiplier: 0.25,
    });

    if (projectId) {
      const result = await projectsAPI.update(projectId, {
        name,
        canvasData,
        thumbnail,
      });
      return result.data;
    } else {
      const result = await projectsAPI.create({
        name,
        canvasData,
        thumbnail,
      });
      setProjectId(result.data.id);
      return result.data;
    }
  };

  const loadProject = async (id: string) => {
    const result = await projectsAPI.getById(id);
    const { canvasData } = result.data;

    fabricCanvas?.loadFromJSON(canvasData, () => {
      fabricCanvas?.renderAll();
      setProjectId(id);
    });
  };

  return { saveProject, loadProject, projectId };
};
```

## 7. Canvas Export

```typescript
// frontend/src/utils/export.ts
export const exportCanvas = (
  canvas: fabric.Canvas,
  format: 'png' | 'jpg' = 'png',
  options: {
    quality?: number;
    multiplier?: number;
    filename?: string;
  } = {}
) => {
  const { quality = 1, multiplier = 2, filename = 'canvas-export' } = options;

  const dataUrl = canvas.toDataURL({
    format,
    quality,
    multiplier,
  });

  const link = document.createElement('a');
  link.download = `${filename}.${format}`;
  link.href = dataUrl;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

export const exportWithMetadata = async (
  canvas: fabric.Canvas,
  projectName: string
) => {
  const timestamp = new Date().toISOString();
  const filename = `${projectName}-${timestamp}`;
  
  exportCanvas(canvas, 'png', { filename });
  exportCanvas(canvas, 'jpg', { quality: 0.9, filename: `${filename}-hq` });
};
```

## 8. Error Handling

```typescript
// backend/src/common/filters/http-exception.filter.ts
@Injectable()
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse();
    const request = ctx.getRequest();

    let status = 500;
    let message = 'Internal server error';
    let errors: any = undefined;

    if (exception instanceof BadRequestException) {
      status = 400;
      const exceptionResponse = exception.getResponse();
      if (typeof exceptionResponse === 'string') {
        message = exceptionResponse;
      } else {
        message = (exceptionResponse as any).message || message;
        errors = (exceptionResponse as any).errors;
      }
    } else if (exception instanceof UnauthorizedException) {
      status = 401;
      message = exception.message;
    } else if (exception instanceof NotFoundException) {
      status = 404;
      message = exception.message;
    }

    response.status(status).json({
      statusCode: status,
      message,
      errors,
      timestamp: new Date().toISOString(),
      path: request.url,
    });
  }
}
```

## 9. Loading States

```typescript
// frontend/src/components/ui/Skeleton.tsx
export const CanvasSkeleton = () => (
  <div className="animate-pulse">
    <div className="bg-gray-200 rounded-lg w-[800px] h-[600px]" />
    <div className="flex gap-2 mt-4">
      {[...Array(5)].map((_, i) => (
        <div key={i} className="bg-gray-200 rounded h-10 w-10" />
      ))}
    </div>
  </div>
);

// Usage in component
export const EditorPage = () => {
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    // Simulate load
    setTimeout(() => setLoading(false), 1000);
  }, []);

  if (loading) return <CanvasSkeleton />;
  
  return <CanvasEditor />;
};
```

## 10. WebSocket for Real-time Collaboration (Future)

```typescript
// backend/src/collaboration/collaboration.gateway.ts
@WebSocketGateway()
export class CollaborationGateway {
  @SubscribeMessage('join')
  handleJoin(@ConnectedSocket() client: Socket, @MessageBody() projectId: string) {
    client.join(`project:${projectId}`);
    return { event: 'joined', data: { projectId } };
  }

  @SubscribeMessage('canvas-update')
  handleCanvasUpdate(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { projectId: string; canvasState: string }
  ) {
    client.to(`project:${data.projectId}`).emit('canvas-update', data.canvasState);
  }
}
```

## 11. Rate Limiting

```typescript
// backend/src/common/guards/rate-limit.guard.ts
@Injectable()
export class RateLimitGuard implements CanActivate {
  private requests = new Map<string, number[]>();

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const ip = request.ip;
    const now = Date.now();
    const windowMs = 60000; // 1 minute
    const maxRequests = 60; // 60 requests per minute

    const userRequests = this.requests.get(ip) || [];
    const recentRequests = userRequests.filter((t) => now - t < windowMs);

    if (recentRequests.length >= maxRequests) {
      throw new TooManyRequestsException('Rate limit exceeded');
    }

    recentRequests.push(now);
    this.requests.set(ip, recentRequests);

    return true;
  }
}
```

## 12. Caching Strategy

```typescript
// backend/src/common/decorators/cache.decorator.ts
export const CACHE_KEY = 'cache:';
export const CACHE_TTL = 3600; // 1 hour

@Injectable()
export class CacheService {
  private cache = new Map<string, { data: any; expiry: number }>();

  get<T>(key: string): T | null {
    const item = this.cache.get(key);
    if (!item) return null;
    
    if (Date.now() > item.expiry) {
      this.cache.delete(key);
      return null;
    }
    
    return item.data;
  }

  set(key: string, data: any, ttl = CACHE_TTL): void {
    this.cache.set(key, {
      data,
      expiry: Date.now() + ttl * 1000,
    });
  }
}
```

## Testing Strategy

```typescript
// backend/src/projects/projects.service.spec.ts
describe('ProjectsService', () => {
  let service: ProjectsService;
  let mockDb: any;

  beforeEach(async () => {
    mockDb = {
      select: jest.fn().mockReturnThis(),
      from: jest.fn().mockReturnThis(),
      where: jest.fn(),
      insert: jest.fn().mockReturnThis(),
      values: jest.fn().mockReturnThis(),
      returning: jest.fn(),
    };

    service = new ProjectsService(mockDb);
  });

  describe('findAll', () => {
    it('should return all projects for a user', async () => {
      const mockProjects = [
        { id: '1', name: 'Project 1', userId: 'user-1' },
        { id: '2', name: 'Project 2', userId: 'user-1' },
      ];

      mockDb.where.mockResolvedValue(mockProjects);

      const result = await service.findAll('user-1');

      expect(result).toEqual(mockProjects);
      expect(mockDb.where).toHaveBeenCalled();
    });
  });
});
```

## Performance Optimizations

### Canvas Performance

```typescript
// Avoid excessive renders
canvas.on('object:modified', () => {
  requestAnimationFrame(() => {
    saveToHistory();
    updateUI();
  });
});

// Use object caching for complex objects
const complexObject = new fabric.Group(objects, {
  objectCaching: true,
  subTargetCheck: true,
});

// Lazy load off-screen objects
const viewport = canvas.viewportTransform;
objects.forEach((obj) => {
  obj.visible = isInViewport(obj, viewport);
});
```

### Image Optimization

```typescript
// Compress images on upload
export async function compressImage(
  file: File,
  options = { maxWidth: 2000, maxHeight: 2000, quality: 0.8 }
): Promise<Blob> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      let { width, height } = img;

      if (width > options.maxWidth) {
        height = (height * options.maxWidth) / width;
        width = options.maxWidth;
      }

      if (height > options.maxHeight) {
        width = (width * options.maxHeight) / height;
        height = options.maxHeight;
      }

      canvas.width = width;
      canvas.height = height;

      const ctx = canvas.getContext('2d');
      ctx?.drawImage(img, 0, 0, width, height);

      canvas.toBlob(
        (blob) => resolve(blob!),
        'image/jpeg',
        options.quality
      );
    };
    img.src = URL.createObjectURL(file);
  });
}
```

## Security Checklist

- [ ] Input validation (Zod schemas)
- [ ] SQL injection prevention (parameterized queries)
- [ ] XSS prevention (sanitize HTML)
- [ ] CSRF protection
- [ ] Rate limiting
- [ ] CORS configuration
- [ ] Secure headers (Helmet)
- [ ] Environment variables for secrets
- [ ] HTTPS in production
- [ ] File type validation
- [ ] File size limits
- [ ] Token expiration
- [ ] Password hashing (bcrypt)
