# Tennis Tournament - Sistema de Agendamento de Quadras

Sistema completo para agendamento de quadras de tênis para torneios, desenvolvido com React (frontend) e Node.js/Express (backend).

## Funcionalidades

- ✅ Cadastro e login de usuários
- ✅ Visualização de quadras disponíveis
- ✅ Agendamento de quadras
- ✅ Sistema de oponentes (outros jogadores podem se juntar aos agendamentos)
- ✅ Dashboard com três abas: Quadras Disponíveis, Jogos Disponíveis, Meus Agendamentos
- ✅ Autenticação JWT
- ✅ Interface responsiva e moderna

## Tecnologias Utilizadas

### Frontend
- React 18
- Vite
- Tailwind CSS
- Shadcn/UI Components
- Lucide React Icons
- React Router DOM

### Backend
- Node.js
- Express.js
- SQLite (desenvolvimento)
- JWT (autenticação)
- bcryptjs (hash de senhas)
- CORS

## Estrutura do Projeto

```
tennis-tournament/
├── tennis-frontend/          # Aplicação React
├── tennis-backend-vercel/    # API Node.js otimizada para Vercel
├── tennis-backend/          # API Spring Boot (versão original)
└── README.md
```

## Deploy no Vercel

### 1. Deploy do Backend

1. Navegue até a pasta `tennis-backend-vercel`
2. Instale as dependências: `npm install`
3. Faça o deploy no Vercel:
   ```bash
   npx vercel --prod
   ```
4. Configure as variáveis de ambiente no painel do Vercel:
   - `JWT_SECRET`: Chave secreta para JWT

### 2. Deploy do Frontend

1. Navegue até a pasta `tennis-frontend`
2. Atualize a URL da API em `src/services/api.js` com a URL do backend deployado
3. Instale as dependências: `pnpm install`
4. Faça o build: `pnpm run build`
5. Faça o deploy no Vercel:
   ```bash
   npx vercel --prod
   ```

## Desenvolvimento Local

### Backend
```bash
cd tennis-backend-vercel
npm install
npm run dev
```
O servidor estará disponível em `http://localhost:8080`

### Frontend
```bash
cd tennis-frontend
pnpm install
pnpm run dev
```
A aplicação estará disponível em `http://localhost:5173`

## API Endpoints

### Autenticação
- `POST /api/auth/signup` - Cadastro de usuário
- `POST /api/auth/signin` - Login de usuário

### Quadras
- `GET /api/courts` - Listar quadras disponíveis

### Agendamentos
- `POST /api/bookings` - Criar agendamento
- `GET /api/bookings` - Listar meus agendamentos
- `GET /api/bookings/available` - Listar jogos disponíveis para se juntar
- `POST /api/bookings/:id/join` - Se juntar a um agendamento

## Como Usar

1. **Cadastro**: Crie uma conta com nome, sobrenome, usuário, email e senha
2. **Login**: Faça login com seu usuário e senha
3. **Visualizar Quadras**: Na aba "Quadras Disponíveis", veja todas as quadras
4. **Agendar**: Clique em "Agendar Quadra" e escolha data/horário
5. **Encontrar Oponente**: Na aba "Jogos Disponíveis", veja agendamentos aguardando oponente
6. **Se Juntar**: Clique em "Se Juntar" para participar de um jogo
7. **Meus Agendamentos**: Veja todos os seus agendamentos na aba correspondente

## Licença

Este projeto foi desenvolvido para fins educacionais e de demonstração.

