import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { AIService } from './ai.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { z } from 'zod';

const RemoveBackgroundDto = z.object({
  imageUrl: z.string().url(),
});

const UpscaleDto = z.object({
  imageUrl: z.string().url(),
  scale: z.number().min(2).max(4).default(2),
});

const GenerativeFillDto = z.object({
  imageUrl: z.string().url(),
  mask: z.string(),
  prompt: z.string().min(1),
});

const OutpaintDto = z.object({
  imageUrl: z.string().url(),
  direction: z.enum(['left', 'right', 'up', 'down']),
  prompt: z.string().min(1),
});

@Controller('ai')
@UseGuards(JwtAuthGuard)
export class AIController {
  constructor(private readonly aiService: AIService) {}

  @Post('remove-background')
  async removeBackground(@Body() dto: z.infer<typeof RemoveBackgroundDto>) {
    const result = await this.aiService.removeBackground(dto.imageUrl);
    return { success: true, resultUrl: result };
  }

  @Post('upscale')
  async upscale(@Body() dto: z.infer<typeof UpscaleDto>) {
    const result = await this.aiService.upscale(dto.imageUrl, dto.scale);
    return { success: true, resultUrl: result };
  }

  @Post('generative-fill')
  async generativeFill(@Body() dto: z.infer<typeof GenerativeFillDto>) {
    const result = await this.aiService.generativeFill(
      dto.imageUrl,
      dto.mask,
      dto.prompt,
    );
    return { success: true, resultUrl: result };
  }

  @Post('outpaint')
  async outpaint(@Body() dto: z.infer<typeof OutpaintDto>) {
    const result = await this.aiService.outpaint(
      dto.imageUrl,
      dto.direction,
      dto.prompt,
    );
    return { success: true, resultUrl: result };
  }
}
