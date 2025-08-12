# Overview

This is an AI-powered website builder that allows users to create, edit, and manage web pages through an intuitive interface. The system combines AI generation capabilities with traditional web development tools, featuring a visual page editor, media library, flow-based site architecture visualization, and export functionality. Built as a full-stack TypeScript application with React frontend and Express backend.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React 18 with TypeScript, using Vite as the build tool
- **Routing**: Wouter for client-side routing with a simple file-based page structure
- **State Management**: TanStack Query (React Query) for server state management and caching
- **UI Framework**: Radix UI components with Tailwind CSS for styling, following the shadcn/ui design system
- **Component Structure**: Modular component architecture with separate directories for UI components, pages, hooks, and utilities

## Backend Architecture
- **Runtime**: Node.js with Express.js server framework
- **Language**: TypeScript with ES modules
- **Storage**: In-memory storage implementation with interface-based design allowing for easy database integration
- **API Design**: RESTful API endpoints with comprehensive CRUD operations for pages, media, links, and generations
- **File Handling**: Multer middleware for file uploads with local filesystem storage

## Data Storage Solutions
- **Database**: Configured for PostgreSQL using Drizzle ORM with Neon Database serverless driver
- **Schema**: Well-defined database schema with tables for pages, links, media, and AI generations
- **Migration System**: Drizzle Kit for database migrations and schema management
- **Current Implementation**: Memory-based storage for development/testing with production-ready database configuration

## Authentication and Authorization
- **Current State**: No authentication system implemented
- **Session Management**: Express sessions configured with PostgreSQL session store (connect-pg-simple)
- **User Model**: Database schema includes user table structure ready for implementation

## External Dependencies

### AI and Content Generation
- **Google Generative AI**: Integration with Gemini API for AI-powered page generation and content creation
- **Features**: Automatic HTML/CSS/JavaScript generation, page thumbnails, and content suggestions

### Database and Storage
- **Neon Database**: Serverless PostgreSQL database hosting
- **Drizzle ORM**: Type-safe database interactions and query building
- **Local File Storage**: Multer-based file upload system for media assets

### UI and Styling
- **Radix UI**: Comprehensive component library for accessible UI elements
- **Tailwind CSS**: Utility-first CSS framework for styling
- **React Flow**: Interactive node-based editor for visualizing page relationships
- **Lucide React**: Icon library for UI elements

### Development Tools
- **Replit Integration**: Custom plugins for development environment and error handling
- **Vite Plugins**: Hot module replacement, runtime error overlay, and development tooling
- **TypeScript**: Full type safety across frontend, backend, and shared schemas

### Form and Data Handling
- **React Hook Form**: Form management with validation
- **Zod**: Schema validation for data integrity
- **Date-fns**: Date manipulation and formatting utilities