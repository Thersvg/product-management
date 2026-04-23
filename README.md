# Product Management

[![NestJS](https://img.shields.io/badge/NestJS-E0234E?style=for-the-badge&logo=nestjs&logoColor=white)](https://nestjs.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![MySQL](https://img.shields.io/badge/MySQL-4479A1?style=for-the-badge&logo=mysql&logoColor=white)](https://www.mysql.com/)
[![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)](https://www.docker.com/)

Uma API RESTful para gerenciamento de produtos e categorias, construída com NestJS, TypeORM e MySQL.

## Funcionalidades

- **Gerenciamento de Produtos**: Criar, listar, atualizar e deletar produtos.
- **Gerenciamento de Categorias**: Criar, listar, atualizar e deletar categorias.
- **Validação de Dados**: Utiliza class-validator para validação de entrada.
- **Banco de Dados**: Integração com MySQL via TypeORM.
- **Docker**: Configuração fácil com Docker Compose para desenvolvimento.

## Pré-requisitos

Antes de começar, certifique-se de ter instalado:

- [Node.js](https://nodejs.org/) (versão 18 ou superior)
- [npm](https://www.npmjs.com/) ou [yarn](https://yarnpkg.com/)
- [Docker](https://www.docker.com/) e [Docker Compose](https://docs.docker.com/compose/)

## Instalação

1. **Clone o repositório:**

   ```bash
   git clone https://github.com/seu-usuario/product-management.git
   cd product-management
   ```

2. **Instale as dependências:**

   ```bash
   npm install
   ```

3. **Configure o banco de dados:**

   Use o Docker Compose para iniciar o MySQL:

   ```bash
   docker-compose up -d
   ```

   Isso iniciará um container MySQL com as seguintes configurações padrão:
   - Host: localhost
   - Porta: 3306
   - Usuário: dev
   - Senha: admin
   - Banco: dev_db

## Configuração

Você pode configurar as variáveis de ambiente criando um arquivo `.env` na raiz do projeto:

```env
DB_HOST=localhost
DB_PORT=3306
DB_USERNAME=dev
DB_PASSWORD=admin
DB_NAME=dev_db
```

## Executando a Aplicação

### Desenvolvimento

Para executar em modo de desenvolvimento com hot-reload:

```bash
npm run start:dev
```

A aplicação estará disponível em `http://localhost:3000`.

### Produção

1. **Construa a aplicação:**

   ```bash
   npm run build
   ```

2. **Execute:**

   ```bash
   npm run start:prod
   ```

### Testes

- **Testes E2E:**

  ```bash
  npm run test:e2e
  ```

## API Endpoints

### Produtos

- `GET /product?name=product` - Busca produtos por nome
- `GET /product/:id` - Obtém um produto por ID
- `POST /product` - Cria um novo produto
- `PATCH /product/:id` - Atualiza um produto
- `DELETE /product/:id` - Deleta um produto

### Categorias

- `GET /category` - Lista todas as categorias
- `POST /category` - Cria uma nova categoria
- `PATCH /category/:id/parent` - Atualiza o parente da categoria
- `DELETE /category/:id` - Deleta uma categoria

## Estrutura do Projeto

```
src/
├── app.module.ts          # Módulo principal da aplicação
├── main.ts                 # Ponto de entrada da aplicação
├── category/               # Módulo de categorias
│   ├── category.controller.ts
│   ├── category.module.ts
│   ├── category.service.ts
│   ├── dto/
│   │   └── create-category.dto.ts
│   └── entities/
│       └── category.entity.ts
├── products/               # Módulo de produtos
│   ├── products.controller.ts
│   ├── products.module.ts
│   ├── products.service.ts
│   ├── dto/
│   │   ├── create-product.dto.ts
│   │   └── update-product.dto.ts
│   └── entities/
│       └── product.entity.ts
└── utils/
    └── messages.ts         # Utilitários para mensagens
```

## Scripts Disponíveis

- `npm run build` - Compila o projeto TypeScript
- `npm run format` - Formata o código com Prettier
- `npm run start` - Inicia a aplicação
- `npm run start:dev` - Inicia em modo desenvolvimento
- `npm run start:debug` - Inicia em modo debug
- `npm run start:prod` - Inicia em modo produção
- `npm run lint` - Executa o linter ESLint
- `npm run test:e2e` - Executa testes end-to-end

## Contribuição

1. Fork o projeto
2. Crie uma branch para sua feature (`git checkout -b feature/nova-feature`)
3. Commit suas mudanças (`git commit -am 'Adiciona nova feature'`)
4. Push para a branch (`git push origin feature/nova-feature`)
5. Abra um Pull Request

## Licença

Este projeto está sob a licença UNLICENSED. Consulte o arquivo LICENSE para mais detalhes.

## Contato

Para dúvidas ou sugestões, abra uma issue no GitHub.