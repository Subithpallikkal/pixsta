import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
  Req,
} from '@nestjs/common';
import { ProjectsService } from './projects.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { z } from 'zod';

const CreateProjectDto = z.object({
  name: z.string().min(1),
  canvasData: z.any().optional(),
  thumbnail: z.string().optional(),
  width: z.number().optional(),
  height: z.number().optional(),
});

const UpdateProjectDto = z.object({
  name: z.string().min(1).optional(),
  canvasData: z.any().optional(),
  thumbnail: z.string().optional(),
});

@Controller('projects')
@UseGuards(JwtAuthGuard)
export class ProjectsController {
  constructor(private readonly projectsService: ProjectsService) {}

  @Get()
  async findAll(@Req() req: any) {
    return this.projectsService.findAll(req.user.userId);
  }

  @Get(':id')
  async findOne(@Param('id') id: string, @Req() req: any) {
    return this.projectsService.findOne(id, req.user.userId);
  }

  @Post()
  async create(@Body() dto: z.infer<typeof CreateProjectDto>, @Req() req: any) {
    return this.projectsService.create(req.user.userId, dto);
  }

  @Put(':id')
  async update(
    @Param('id') id: string,
    @Body() dto: z.infer<typeof UpdateProjectDto>,
    @Req() req: any,
  ) {
    return this.projectsService.update(id, req.user.userId, dto);
  }

  @Delete(':id')
  async remove(@Param('id') id: string, @Req() req: any) {
    return this.projectsService.remove(id, req.user.userId);
  }
}
