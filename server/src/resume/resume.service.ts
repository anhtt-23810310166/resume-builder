import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateResumeDto } from './dto/create-resume.dto';
import { Resume } from './entities/resume.entity';
import { randomBytes } from 'node:crypto';

@Injectable()
export class ResumeService {
  constructor(
    @InjectRepository(Resume)
    private readonly resumeRepository: Repository<Resume>,
  ) {}

  private generateShortId(): string {
    return randomBytes(16).toString('hex').toUpperCase();
  }

  async create(createResumeDto: CreateResumeDto): Promise<Resume> {
    const resume = this.resumeRepository.create({
      data: createResumeDto,
      shortId: this.generateShortId(),
    });
    return this.resumeRepository.save(resume);
  }

  async findOne(id: string): Promise<Resume> {
    // PostgreSQL rejects non-UUID values before a fallback query can run.
    const uuid = /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(id);
    const resume = await this.resumeRepository.findOne({
      where: uuid ? { id } : { shortId: id.toUpperCase() },
    });

    if (!resume) {
      throw new NotFoundException(`Resume with ID "${id}" not found`);
    }
    return resume;
  }

  async update(idOrShortId: string, updateResumeDto: CreateResumeDto): Promise<Resume> {
    const resume = await this.findOne(idOrShortId);
    resume.data = updateResumeDto;
    return this.resumeRepository.save(resume);
  }

  async remove(id: string): Promise<void> {
    const resume = await this.findOne(id);
    await this.resumeRepository.remove(resume);
  }

  getTemplates() {
    return [
      {
        id: 'classic',
        name: 'Classic',
        description: 'Traditional professional layout with clean sections',
      },
      {
        id: 'modern',
        name: 'Modern',
        description: 'Clean layout with accent headings and contact icons',
      },
      {
        id: 'professional',
        name: 'Professional',
        description: 'Two-column layout with a skills and education sidebar',
      },
      {
        id: 'minimal',
        name: 'Minimal',
        description: 'Clean whitespace-heavy design with timeline layout',
      },
    ];
  }
}
