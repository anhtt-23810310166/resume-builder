import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import request from 'supertest';
import { Resume } from './entities/resume.entity';
import { ResumeController } from './resume.controller';
import { ResumeService } from './resume.service';

describe('Resume API', () => {
  let app: INestApplication;
  const path = '/api/resumes';
  const uuid = '322d7000-9d01-487e-a677-b56f72da1eba';
  const db = {
    create: (values: Partial<Resume>) => ({ ...values, id: uuid }),
    save: (resume: Resume) => resume,
    findOne: jest.fn().mockResolvedValue({ id: uuid, shortId: 'ABC123' }),
  };
  beforeAll(async () => {
    const mod = await Test.createTestingModule({
      controllers: [ResumeController],
      providers: [ResumeService, { provide: getRepositoryToken(Resume), useValue: db }],
    }).compile();
    app = mod.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ transform: true, whitelist: true }));
    await app.init();
  });
  afterAll(async () => {
    await app.close();
  });

  it('keeps styling, generates a private code and strips other properties', async () => {
    const draft = {
      fullName: 'Nguyễn An',
      title: 'CV',
      photo: '/portrait.webp',
      font: 'inter',
      color: '#334455',
      locale: 'vi',
      size: 15,
      template: 'modern',
    };
    const res = await request(app.getHttpServer())
      .post(path)
      .send({ ...draft, extra: 0 })
      .expect(201);
    expect(res.body).toEqual({
      id: uuid,
      data: draft,
      shortId: expect.stringMatching(/^[A-F0-9]{32}$/),
    });
  });
  it('rejects remote image URLs', async () => {
    await request(app.getHttpServer())
      .post(path)
      .send({ fullName: 'A', photo: 'https://example.com/img' })
      .expect(400);
  });
  it('looks up old codes without a PostgreSQL uuid cast', async () => {
    await request(app.getHttpServer())
      .get(path + '/abc123')
      .expect(200);
    expect(db.findOne).toHaveBeenLastCalledWith({ where: { shortId: 'ABC123' } });
  });
  it('keeps support for UUIDs', async () => {
    await request(app.getHttpServer())
      .get(path + '/' + uuid)
      .expect(200);
    expect(db.findOne).toHaveBeenLastCalledWith({ where: { id: uuid } });
  });
  it('does not expose a public directory of resumes', async () => {
    await request(app.getHttpServer()).get(path).expect(404);
  });
});
