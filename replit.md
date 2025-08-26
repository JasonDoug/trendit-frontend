# Overview

Trendit is a comprehensive Reddit data analytics platform built as a full-stack application with React frontend and Express backend. The application provides advanced Reddit data search, collection, analysis, and export capabilities. It features real-time data querying, background collection jobs with persistent storage, sentiment analysis, and comprehensive analytics dashboards. The platform is designed to handle large-scale Reddit data operations with user-friendly interfaces for both quick searches and complex data analysis workflows.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
The client-side application uses React with TypeScript, built with Vite for development and bundling. The UI is constructed using shadcn/ui components with Radix UI primitives, styled with Tailwind CSS. The application follows a component-based architecture with:

- **Routing**: Uses Wouter for lightweight client-side routing
- **State Management**: React Query (TanStack Query) for server state management and data fetching
- **Form Handling**: React Hook Form with Zod validation schemas
- **Styling**: Tailwind CSS with custom Reddit-themed color palette and design system
- **Component Library**: shadcn/ui with Radix UI primitives for accessibility

Key features include a fixed sidebar navigation, responsive design patterns, real-time job monitoring with polling, and comprehensive search interfaces ranging from quick searches to advanced multi-parameter queries.

## Backend Architecture
The server is built on Express.js with TypeScript, following a RESTful API design pattern. The architecture separates concerns between:

- **Route Handlers**: Located in `server/routes.ts`, handling HTTP endpoints for search, collection jobs, and analytics
- **Storage Layer**: Abstracted through an `IStorage` interface with in-memory implementation for development
- **API Structure**: Two main endpoint categories - `/api/query/` for real-time searches and `/api/collect/` for background jobs
- **Development Server**: Custom Vite integration for hot module replacement in development

The backend provides both synchronous search capabilities and asynchronous job processing for large-scale data collection operations.

## Data Storage Solutions
The application uses PostgreSQL as the primary database with Drizzle ORM for type-safe database operations:

- **Database Configuration**: Drizzle configured for PostgreSQL with migrations support
- **Schema Design**: Comprehensive schema covering users, collection jobs, and Reddit posts/comments
- **Development Storage**: In-memory storage implementation for rapid development and testing
- **Production Ready**: Database schema includes proper indexing, relationships, and data types for production deployment

Key tables include `users` for authentication, `collection_jobs` for background task management, and `reddit_posts`/`reddit_comments` for data storage with full Reddit metadata preservation.

## Authentication and Authorization
The application is prepared for Auth0 integration as indicated in the API documentation, though current implementation uses a simplified approach for development. The authentication system is designed to support:

- **User Management**: Basic user schema with username/password for development
- **Session Handling**: Ready for Auth0 JWT token integration
- **API Protection**: Authentication middleware can be easily integrated across all API endpoints

# External Dependencies

## Reddit Data API Integration
The core functionality relies on Reddit's Data API for retrieving posts and comments. The application handles Reddit API rate limits and provides comprehensive search parameters including subreddit filtering, score thresholds, time filters, and content type specifications.

## Database Services
- **Neon Database**: PostgreSQL hosting service configured through `@neondatabase/serverless`
- **Drizzle ORM**: Type-safe database operations with schema migrations
- **Connection Pooling**: Configured for production-ready database connections

## UI Component Libraries
- **Radix UI**: Comprehensive set of accessible UI primitives
- **shadcn/ui**: Pre-built component library built on Radix UI
- **Lucide React**: Icon library for consistent iconography
- **Tailwind CSS**: Utility-first styling framework

## Development and Build Tools
- **Vite**: Modern build tool with HMR for development
- **TypeScript**: Full type safety across frontend and backend
- **ESBuild**: Fast JavaScript bundler for production builds
- **React Query**: Server state management and caching

## Form and Validation
- **React Hook Form**: Performance-focused form library
- **Zod**: Runtime type validation and schema parsing
- **Date-fns**: Date manipulation and formatting utilities

The application architecture supports both development and production deployments with clear separation of concerns, type safety throughout the stack, and scalable data processing capabilities.