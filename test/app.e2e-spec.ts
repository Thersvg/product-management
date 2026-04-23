import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../src/app.module';

describe('App (e2e)', () => {
  let app: INestApplication;
  let createdCategoryId: number;
  let createdProductId: number;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('Categories', () => {
    it('deve criar uma categoria', () => {
      return request(app.getHttpServer())
        .post('/category')
        .send({ name: 'Categoria Teste' })
        .expect(201)
        .expect((res) => {
          expect(res.body).toHaveProperty('id');
          expect(res.body.name).toBe('Categoria Teste');
          createdCategoryId = res.body.id;
        });
    });

    it('deve listar todas as categorias', () => {
      return request(app.getHttpServer())
        .get('/category')
        .expect(200)
        .expect((res) => {
          expect(Array.isArray(res.body)).toBe(true);
          expect(res.body.length).toBeGreaterThan(0);
          expect(res.body[0]).toHaveProperty('id');
          expect(res.body[0]).toHaveProperty('name');
        });
    });

    it('deve atualizar o pai de uma categoria', () => {
      return request(app.getHttpServer())
        .post('/category')
        .send({ name: 'Categoria Pai' })
        .expect(201)
        .then((res) => {
          const parentId = res.body.id;
          return request(app.getHttpServer())
            .patch(`/category/${createdCategoryId}/parent`)
            .send({ parentId })
            .expect(200)
            .expect((res) => {
              expect(res.body).toHaveProperty('id', createdCategoryId);
              expect(res.body.parent).toBeDefined();
              expect(res.body.parent.id).toBe(parentId);
            });
        });
    });

    it('deve remover uma categoria', () => {
      return request(app.getHttpServer())
        .delete(`/category/${createdCategoryId}`)
        .expect(200);
    });
  });

  describe('Products', () => {
    let testCategoryId: number;

    beforeAll(async () => {
      const res = await request(app.getHttpServer())
        .post('/category')
        .send({ name: 'Categoria para Produto' });
      testCategoryId = res.body.id;
    });

    it('deve criar um produto', () => {
      return request(app.getHttpServer())
        .post('/product')
        .send({
          name: 'Produto Teste',
          description: 'Descrição do produto teste',
          price: 99.99,
          categoryIds: [testCategoryId],
        })
        .expect(201)
        .expect((res) => {
          expect(res.body).toHaveProperty('id');
          expect(res.body.name).toBe('Produto Teste');
          expect(res.body.price).toBe(99.99);
          createdProductId = res.body.id;
        });
    });

    it('deve listar produtos', () => {
      return request(app.getHttpServer())
        .get('/product')
        .expect(200)
        .expect((res) => {
          expect(Array.isArray(res.body)).toBe(true);
          expect(res.body.length).toBeGreaterThan(0);
        });
    });

    it('deve buscar um produto por ID', () => {
      return request(app.getHttpServer())
        .get(`/product/${createdProductId}`)
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('id', createdProductId);
          expect(res.body.name).toBe('Produto Teste');
        });
    });

    it('deve atualizar um produto', () => {
      return request(app.getHttpServer())
        .patch(`/product/${createdProductId}`)
        .send({
          name: 'Produto Atualizado',
          price: 149.99,
        })
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('id', createdProductId);
          expect(res.body.name).toBe('Produto Atualizado');
          expect(res.body.price).toBe(149.99);
        });
    });

    it('deve remover um produto', () => {
      return request(app.getHttpServer())
        .delete(`/product/${createdProductId}`)
        .expect(200);
    });

    it('deve retornar 404 para produto não encontrado', () => {
      return request(app.getHttpServer())
        .get('/product/99999')
        .expect(404);
    });
  });
});

