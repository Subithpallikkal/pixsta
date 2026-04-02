import { Injectable, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { S3Client, PutObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';
import { v4 as uuidv4 } from 'uuid';
import * as path from 'path';

@Injectable()
export class UploadService {
  private s3Client: S3Client | null = null;
  private bucket: string;
  private region: string;
  private useCloudinary: boolean;
  private cloudinaryConfig: any;

  constructor(private readonly configService: ConfigService) {
    this.bucket = this.configService.get<string>('AWS_S3_BUCKET') || '';
    this.region = this.configService.get<string>('AWS_REGION') || '';
    this.useCloudinary = this.configService.get<string>('STORAGE_PROVIDER') === 'cloudinary';

    if (!this.useCloudinary && this.bucket && this.region) {
      this.s3Client = new S3Client({
        region: this.region,
        credentials: {
          accessKeyId: this.configService.get<string>('AWS_ACCESS_KEY_ID') || '',
          secretAccessKey: this.configService.get<string>('AWS_SECRET_ACCESS_KEY') || '',
        },
      });
    } else if (this.useCloudinary) {
      this.cloudinaryConfig = {
        cloudName: this.configService.get<string>('CLOUDINARY_CLOUD_NAME'),
        apiKey: this.configService.get<string>('CLOUDINARY_API_KEY'),
        apiSecret: this.configService.get<string>('CLOUDINARY_API_SECRET'),
      };
    }
  }

  async uploadFile(
    file: Express.Multer.File,
    folder: string = 'pixsta',
  ): Promise<{ url: string; key: string }> {
    if (!file) {
      throw new BadRequestException('No file provided');
    }

    const ext = path.extname(file.originalname).toLowerCase();
    const allowedExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp'];
    
    if (!allowedExtensions.includes(ext)) {
      throw new BadRequestException('Invalid file type');
    }

    const key = `${folder}/${uuidv4()}${ext}`;

    if (this.useCloudinary) {
      return this.uploadToCloudinary(file, key);
    }

    return this.uploadToS3(file, key);
  }

  private async uploadToS3(
    file: Express.Multer.File,
    key: string,
  ): Promise<{ url: string; key: string }> {
    if (!this.s3Client) {
      throw new BadRequestException('S3 not configured');
    }

    const command = new PutObjectCommand({
      Bucket: this.bucket,
      Key: key,
      Body: file.buffer,
      ContentType: file.mimetype,
      ACL: 'public-read',
    });

    await this.s3Client.send(command);

    const url = `https://${this.bucket}.s3.${this.region}.amazonaws.com/${key}`;

    return { url, key };
  }

  private async uploadToCloudinary(
    file: Express.Multer.File,
    key: string,
  ): Promise<{ url: string; key: string }> {
    const formData = new FormData();
    formData.append('file', Buffer.from(file.buffer), {
      filename: key,
      contentType: file.mimetype,
    } as any);
    formData.append('upload_preset', this.configService.get<string>('CLOUDINARY_PRESET') || 'pixsta');

    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${this.cloudinaryConfig.cloudName}/image/upload`,
      {
        method: 'POST',
        body: formData,
      },
    );

    const data = await response.json();

    if (!response.ok) {
      throw new BadRequestException(`Cloudinary upload failed: ${data.error?.message}`);
    }

    return { url: data.secure_url, key: data.public_id };
  }

  async deleteFile(key: string): Promise<void> {
    if (this.useCloudinary) {
      await this.deleteFromCloudinary(key);
    } else if (this.s3Client) {
      await this.deleteFromS3(key);
    }
  }

  private async deleteFromS3(key: string): Promise<void> {
    if (!this.s3Client) {
      throw new BadRequestException('S3 not configured');
    }

    const command = new DeleteObjectCommand({
      Bucket: this.bucket,
      Key: key,
    });

    await this.s3Client.send(command);
  }

  private async deleteFromCloudinary(key: string): Promise<void> {
    const timestamp = Math.round(Date.now() / 1000);
    const signature = this.generateCloudinarySignature(timestamp);

    await fetch(
      `https://api.cloudinary.com/v1_1/${this.cloudinaryConfig.cloudName}/image/destroy`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          public_id: key,
          api_key: this.cloudinaryConfig.apiKey,
          timestamp,
          signature,
        }),
      },
    );
  }

  private generateCloudinarySignature(timestamp: number): string {
    const crypto = require('crypto');
    const params = `public_id=${this.cloudinaryConfig.cloudName}&timestamp=${timestamp}`;
    return crypto
      .createHash('sha1')
      .update(params + this.cloudinaryConfig.apiSecret)
      .digest('hex');
  }
}
