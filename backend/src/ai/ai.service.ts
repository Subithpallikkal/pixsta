import { Injectable, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class AIService {
  constructor(private readonly configService: ConfigService) {}

  async removeBackground(imageUrl: string): Promise<string> {
    const apiKey = this.configService.get<string>('REMOVE_BG_API_KEY');
    
    if (!apiKey) {
      throw new BadRequestException('Background removal API not configured');
    }

    const response = await fetch('https://api.remove.bg/v1.0/removebg', {
      method: 'POST',
      headers: {
        'X-Api-Key': apiKey,
      },
      body: JSON.stringify({
        image_url: imageUrl,
        size: 'auto',
        format: 'png',
      }),
    });

    if (!response.ok) {
      throw new BadRequestException('Background removal failed');
    }

    const buffer = await response.arrayBuffer();
    return `data:image/png;base64,${Buffer.from(buffer).toString('base64')}`;
  }

  async upscale(imageUrl: string, scale: number = 2): Promise<string> {
    const apiKey = this.configService.get<string>('UPSCAYL_API_KEY');
    const apiUrl = this.configService.get<string>('UPSCAYL_API_URL');

    if (!apiUrl) {
      throw new BadRequestException('Upscale API not configured');
    }

    const response = await fetch(`${apiUrl}/upscale`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(apiKey && { 'Authorization': `Bearer ${apiKey}` }),
      },
      body: JSON.stringify({
        image: imageUrl,
        scale,
        model: 'Real-ESRGAN',
      }),
    });

    if (!response.ok) {
      throw new BadRequestException('Image upscaling failed');
    }

    const data = await response.json();
    return data.result;
  }

  async generativeFill(
    imageUrl: string,
    mask: string,
    prompt: string,
  ): Promise<string> {
    const apiKey = this.configService.get<string>('OPENAI_API_KEY');

    if (!apiKey) {
      throw new BadRequestException('Generative fill API not configured');
    }

    const response = await fetch(
      'https://api.openai.com/v1/images/edits',
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          image: imageUrl,
          mask,
          prompt,
          n: 1,
          size: '1024x1024',
        }),
      },
    );

    if (!response.ok) {
      throw new BadRequestException('Generative fill failed');
    }

    const data = await response.json();
    return data.data[0].url;
  }

  async outpaint(
    imageUrl: string,
    direction: string,
    prompt: string,
  ): Promise<string> {
    const apiKey = this.configService.get<string>('OPENAI_API_KEY');

    if (!apiKey) {
      throw new BadRequestException('Outpainting API not configured');
    }

    const response = await fetch(
      'https://api.openai.com/v1/images/variations',
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          image: imageUrl,
          prompt: `Extend the image ${direction}. ${prompt}`,
          n: 1,
          size: '1024x1024',
        }),
      },
    );

    if (!response.ok) {
      throw new BadRequestException('Outpainting failed');
    }

    const data = await response.json();
    return data.data[0].url;
  }
}
