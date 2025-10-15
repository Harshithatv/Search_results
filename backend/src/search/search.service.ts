import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class SearchService {
  constructor(private prisma: PrismaService) {}

  async searchFiles(query: string, userId?: string) {
    const files = await this.prisma.file.findMany({
      where: {
        name: {
          contains: query,
        },
      },
      include: {
        user: {
          select: {
            name: true,
            avatar: true,
          },
        },
      },
      orderBy: {
        uploadedAt: 'desc',
      },
    });

    return files.map(file => ({
      id: file.id,
      name: file.name,
      type: file.type,
      size: file.size,
      folder: file.folder,
      uploadedAt: file.uploadedAt,
      uploadedBy: file.user.name,
      uploadedByAvatar: file.user.avatar,
    }));
  }

  async searchPeople(query: string) {
    const people = await this.prisma.user.findMany({
      where: {
        OR: [
          {
            name: {
              contains: query,
            },
          },
          {
            email: {
              contains: query,
            },
          },
        ],
      },
      select: {
        id: true,
        name: true,
        email: true,
        avatar: true,
        status: true,
        lastActive: true,
      },
      orderBy: {
        lastActive: 'desc',
      },
    });

    return people.map(person => ({
      id: person.id,
      name: person.name,
      email: person.email,
      avatar: person.avatar,
      status: person.status,
      lastActive: person.lastActive,
    }));
  }

  async searchAll(query: string, userId?: string) {
    const [files, people] = await Promise.all([
      this.searchFiles(query, userId),
      this.searchPeople(query),
    ]);

    return {
      files,
      people,
      total: files.length + people.length,
    };
  }

  async saveSearchHistory(query: string, userId?: string) {
    if (userId) {
      await this.prisma.searchHistory.create({
        data: {
          query,
          userId,
        },
      });
    }
  }

  async getSearchHistory(userId: string) {
    return this.prisma.searchHistory.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 10,
    });
  }
}
