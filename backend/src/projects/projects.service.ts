import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { DATABASE_PROVIDER } from '../database/database.module';
import { projects } from '../database/schema';
import { eq, and, desc } from 'drizzle-orm';

@Injectable()
export class ProjectsService {
  constructor(private readonly db: any) {}

  async findAll(userId: string) {
    return this.db
      .select({
        id: projects.id,
        name: projects.name,
        thumbnail: projects.thumbnail,
        width: projects.width,
        height: projects.height,
        createdAt: projects.createdAt,
        updatedAt: projects.updatedAt,
      })
      .from(projects)
      .where(eq(projects.userId, userId))
      .orderBy(desc(projects.updatedAt));
  }

  async findOne(id: string, userId: string) {
    const [project] = await this.db
      .select()
      .from(projects)
      .where(and(eq(projects.id, id), eq(projects.userId, userId)))
      .limit(1);

    if (!project) {
      throw new NotFoundException('Project not found');
    }

    return project;
  }

  async create(userId: string, data: { name: string; canvasData?: any; thumbnail?: string; width?: number; height?: number }) {
    const [project] = await this.db
      .insert(projects)
      .values({
        userId,
        name: data.name,
        canvasData: data.canvasData,
        thumbnail: data.thumbnail,
        width: data.width,
        height: data.height,
      })
      .returning();

    return project;
  }

  async update(id: string, userId: string, data: { name?: string; canvasData?: any; thumbnail?: string }) {
    const [project] = await this.db
      .select()
      .from(projects)
      .where(and(eq(projects.id, id), eq(projects.userId, userId)))
      .limit(1);

    if (!project) {
      throw new NotFoundException('Project not found');
    }

    const [updated] = await this.db
      .update(projects)
      .set({
        ...data,
        updatedAt: new Date(),
      })
      .where(and(eq(projects.id, id), eq(projects.userId, userId)))
      .returning();

    return updated;
  }

  async remove(id: string, userId: string) {
    const [project] = await this.db
      .select()
      .from(projects)
      .where(and(eq(projects.id, id), eq(projects.userId, userId)))
      .limit(1);

    if (!project) {
      throw new NotFoundException('Project not found');
    }

    await this.db
      .delete(projects)
      .where(and(eq(projects.id, id), eq(projects.userId, userId)));

    return { message: 'Project deleted successfully' };
  }
}
