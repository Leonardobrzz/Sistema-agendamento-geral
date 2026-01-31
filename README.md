# BizBooker Pro

**Sistema de agendamento profissional para conectar prestadores de serviços e clientes de forma simples e eficiente.**

![Interface do BizBooker Pro](interface.png)

## 📋 Sobre o Projeto

O **BizBooker Pro** é uma plataforma completa de agendamento online que permite que profissionais e empresas gerenciem seus serviços, horários e agendamentos de forma profissional. Clientes podem visualizar disponibilidade, agendar serviços e acompanhar seus compromissos facilmente.

## ✨ Características

### Para Prestadores de Serviços
- 📅 **Gestão de Agenda** - Controle total sobre horários disponíveis e agendamentos
- 💼 **Cadastro de Serviços** - Crie e gerencie seus serviços com nome, descrição, duração e preço
- 📊 **Dashboard Completo** - Visualize todos os agendamentos e gerencie seu negócio
- ⏰ **Horários Personalizados** - Defina dias e horários de atendimento
- ✅ **Gerenciamento de Status** - Confirme, cancele ou finalize agendamentos

### Para Clientes
- 🔍 **Busca de Serviços** - Encontre profissionais e serviços disponíveis
- 📆 **Agendamento Fácil** - Reserve horários de forma rápida e intuitiva
- 📱 **Meus Agendamentos** - Acompanhe todos os seus compromissos em um só lugar
- 🔔 **Atualizações em Tempo Real** - Receba informações sobre status dos agendamentos

### Recursos Técnicos
- 🔐 **Autenticação Segura** - Sistema completo de login e registro via Supabase
- 👤 **Perfis de Usuário** - Diferencie entre prestadores de serviço e clientes
- 🎨 **Interface Moderna** - Design responsivo e intuitivo com Tailwind CSS
- ⚡ **Performance** - Aplicação rápida e otimizada com Vite e React
- 🔄 **Sincronização em Tempo Real** - Dados sempre atualizados

## 🛠️ Tecnologias

- **React** + **TypeScript** - Framework e tipagem
- **Vite** - Build tool e dev server
- **Tailwind CSS** - Estilização
- **shadcn/ui** - Componentes UI
- **Supabase** - Backend (Autenticação + Database)
- **React Router** - Navegação
- **React Query** - Gerenciamento de estado e cache

## 🚀 Instalação

```sh
# Clonar o repositório
git clone <seu-repositorio>

# Instalar dependências
npm install

# Iniciar servidor de desenvolvimento
npm run dev

# Build para produção
npm run build
```

## ⚙️ Configuração

Crie um arquivo `.env` na raiz do projeto com suas credenciais do Supabase:

```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_PUBLISHABLE_KEY=your_supabase_key
```

## 📱 Como Usar

1. **Registro**: Crie uma conta como prestador de serviços ou cliente
2. **Prestadores**: Configure seus serviços e horários disponíveis
3. **Clientes**: Navegue pelos serviços e agende seus horários
4. **Gestão**: Acompanhe e gerencie todos os agendamentos pelo dashboard

## 📄 Licença

Este projeto está sob a licença MIT.
