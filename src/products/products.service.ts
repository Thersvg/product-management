import {
  Injectable,
  NotFoundException,
  BadRequestException,
  InternalServerErrorException,
} from '@nestjs/common';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { Repository, ILike, In } from 'typeorm';
import { Product } from './entities/product.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Category } from '../category/entities/category.entity';
import messages from 'src/utils/messages';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product) private readonly productRepository: Repository<Product>,
    @InjectRepository(Category) private readonly categoryRepository: Repository<Category>,
  ) {}
  private async resolveCategories(categoryIds: number[]): Promise<Category[]> {
    const uniqueIds = [...new Set(categoryIds)];
    const categories = await this.categoryRepository.find({
      where: { id: In(uniqueIds) },
    });

    if (categories.length !== uniqueIds.length) {
      throw new BadRequestException(messages.One_or_more_categories_do_not_exist);
    }

    return categories;
  }
  async create(createProductDto: CreateProductDto): Promise<Product> {
    try {
      const categories = await this.resolveCategories(createProductDto.categoryIds);

      const product = this.productRepository.create({
        name: createProductDto.name,
        description: createProductDto.description,
        price: createProductDto.price,
        imageUrl: createProductDto.imageUrl ?? null,
        isActive: createProductDto.isActive ?? true,
        categories,
      });

      return await this.productRepository.save(product);
    } catch (error) {
      if (error instanceof BadRequestException) throw error;
      throw new InternalServerErrorException(messages.Error_creating_product);
    }
  }
  async findAll(name?: string): Promise<Product[]> {
    try {
      if (name?.trim()) {
        return await this.productRepository.find({
          where: { name: ILike(`%${name.trim()}%`) },
          order: { id: 'DESC' },
        });
      }

      return await this.productRepository.find({
        order: { id: 'DESC' },
      });
    } catch {
      throw new InternalServerErrorException(messages.Error_listing_products);
    }
  }
  async findOne(id: number): Promise<Product> {
    try {
      const product = await this.productRepository.findOne({ where: { id } });
      if (!product) throw new NotFoundException(messages.Product_not_found);
      return product;
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException(messages.Error_retrieving_product);
    }
  }
  async update(id: number, updateProductDto: UpdateProductDto) {
    try {
      const product = await this.productRepository.findOne({ where: { id } });
      if (!product) throw new NotFoundException(messages.Product_not_found);

      if (updateProductDto.categoryIds) {
        product.categories = await this.resolveCategories(updateProductDto.categoryIds);
      }

      if (updateProductDto.name !== undefined) product.name = updateProductDto.name;
      if (updateProductDto.description !== undefined) product.description = updateProductDto.description;
      if (updateProductDto.price !== undefined) product.price = updateProductDto.price;
      if (updateProductDto.imageUrl !== undefined) product.imageUrl = updateProductDto.imageUrl;
      if (updateProductDto.isActive !== undefined) product.isActive = updateProductDto.isActive;

      return await this.productRepository.save(product);
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof BadRequestException) throw error;
      throw new InternalServerErrorException(messages.Error_updating_product);
    }
  }
  async remove(id: number) {
    try {
      const result = await this.productRepository.delete(id);
      if (result.affected === 0) throw new NotFoundException(messages.Product_not_found);
      return { message: messages.Product_deleted_successfully };
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException(messages.Error_deleting_product);
    }
  }
}