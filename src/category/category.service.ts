import { Injectable, BadRequestException, NotFoundException, InternalServerErrorException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Category } from './entities/category.entity';
import { Repository } from 'typeorm';
import { CreateCategoryDto } from './dto/create-category.dto';
import { Product } from 'src/products/entities/product.entity';
import messages from 'src/utils/messages';

@Injectable()
export class CategoryService {
  constructor(
    @InjectRepository(Category) private readonly categoryRepository: Repository<Category>,
    @InjectRepository(Product) private readonly productRepository: Repository<Product>
  ) { }
  async findAll() {
    try {
      return await this.categoryRepository.find({ relations: ['parent', 'children'] });
    } catch {
      throw new InternalServerErrorException(messages.Error_retrieving_categories);
    }
  }
  private async hasLoop(categoryId: number, parentId: number): Promise<boolean> {
    let current = await this.categoryRepository.findOne({
      where: { id: parentId },
      relations: ['parent'],
    });

    while (current) {
      if (current.id === categoryId) return true;
      if (!current.parent) break;

      current = await this.categoryRepository.findOne({
        where: { id: current.parent.id },
        relations: ['parent'],
      });
    }

    return false;
  }
  async create(createCategoryDto: CreateCategoryDto): Promise<Category> {
    try {
      const category = this.categoryRepository.create({
        name: createCategoryDto.name,
      });
      if (createCategoryDto.parentId !== undefined) {
        const parent = await this.categoryRepository.findOne({
          where: { id: createCategoryDto.parentId },
        });
        if (!parent) throw new NotFoundException(messages.Parent_category_not_found);
        category.parent = parent;
      } else {
        category.parent = null;
      }
      return await this.categoryRepository.save(category);
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException(messages.Error_creating_category);
    }
  }
  async updateParent(categoryId: number, parentId: number | null) {
    try {
      const category = await this.categoryRepository.findOne({ where: { id: categoryId } });
      if (!category) throw new NotFoundException(messages.Category_not_found);

      if (parentId === null) {
        category.parent = null;
        return await this.categoryRepository.save(category);
      }

      if (categoryId === parentId) {
        throw new BadRequestException(messages.Category_cannot_be_parent_of_itself);
      }

      const parent = await this.categoryRepository.findOne({ where: { id: parentId } });
      if (!parent) throw new NotFoundException(messages.Parent_category_not_found);

      const loop = await this.hasLoop(categoryId, parentId);
      if (loop) {
        throw new BadRequestException(messages.Hierarchical_loop_not_allowed);
      }

      category.parent = parent;
      return await this.categoryRepository.save(category);
    } catch (error) {
      if (error instanceof BadRequestException || error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException(messages.Error_updating_category_hierarchy);
    }
  }
  async remove(id: number) {
    try {
      const category = await this.categoryRepository.findOne({ where: { id } });
      if (!category) throw new NotFoundException(messages.Category_not_found);

      const productsUsingCategory = await this.productRepository
        .createQueryBuilder('product')
        .innerJoin('product.categories', 'category', 'category.id = :id', { id })
        .getCount();
      if (productsUsingCategory > 0) {
        throw new BadRequestException(
          messages.Cannot_delete_category_because_there_are_associated_products,
        );
      }
      await this.categoryRepository.delete(id);
      return { message: messages.Category_deleted_successfully };
    } catch (error) {
      if (error instanceof BadRequestException || error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException(messages.Error_deleting_category);
    }
  }
}