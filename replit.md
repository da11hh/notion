# ProjecTio - Trello + Notion Platform

## Overview

ProjecTio is a full-stack web application that combines project management features from Trello with knowledge management capabilities from Notion. The platform allows users to create workspaces containing both kanban-style boards for project tracking and rich text pages for documentation. Built as a monorepo with a React frontend and Express backend, the application provides a unified interface for managing projects and capturing knowledge.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite for fast development and optimized production builds
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query for server state management and caching
- **UI Components**: Shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with CSS variables for theming
- **Drag & Drop**: React Beautiful DnD for kanban board interactions

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **Database ORM**: Drizzle ORM for type-safe database operations
- **Session Management**: Express session with PostgreSQL store
- **Build Tool**: ESBuild for production bundling

### Database Design
- **Database**: PostgreSQL with Neon serverless driver
- **Schema Management**: Drizzle Kit for migrations and schema management
- **Key Tables**:
  - Users table for authentication
  - Workspaces for organizing projects
  - Boards for kanban-style project management
  - Lists and Cards for board structure
  - Pages for Notion-style documentation
  - Labels for card categorization

### Authentication & Authorization
- **Provider**: Replit Auth integration with OpenID Connect
- **Session Storage**: PostgreSQL-backed sessions
- **Security**: HTTP-only cookies with secure flags
- **User Management**: Automatic user creation and profile management

### Project Structure
- **Monorepo Setup**: Shared schema and types between frontend and backend
- **Client Directory**: React application with component-based architecture
- **Server Directory**: Express API with modular route handling
- **Shared Directory**: Common TypeScript types and database schema

## External Dependencies

### Database & Infrastructure
- **Neon Database**: Serverless PostgreSQL database
- **Replit Authentication**: OAuth provider for user authentication
- **Replit Development Tools**: Cartographer and dev banner for development environment

### Frontend Libraries
- **UI Framework**: Radix UI primitives for accessible components
- **Styling**: Tailwind CSS for utility-first styling
- **State Management**: TanStack Query for API state management
- **Drag & Drop**: React Beautiful DnD for interactive board management
- **Forms**: React Hook Form with Zod validation

### Backend Services
- **Database Driver**: Neon serverless PostgreSQL driver
- **Session Management**: Connect-pg-simple for PostgreSQL session storage
- **Authentication**: OpenID Client for Replit auth integration
- **Development**: TSX for TypeScript execution in development

### Development Tools
- **Build System**: Vite for frontend, ESBuild for backend
- **Type Checking**: TypeScript with strict configuration
- **Code Quality**: ESLint configuration through Vite
- **Testing**: React Testing Library setup (components present)