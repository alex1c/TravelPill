# Medication Tracker App

## Overview

This is a medication tracking Progressive Web App (PWA) built to help users manage their medication schedules and history. The application provides a mobile-first iOS-inspired interface for tracking medications, setting reminders, and viewing medication history. It includes features for medication management, reminder notifications, and offline functionality.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **React + TypeScript**: Main UI framework using TypeScript for type safety
- **Vite**: Build tool and development server for fast development and optimized builds
- **ShadCN UI Components**: Design system using Radix UI primitives with Tailwind CSS styling
- **React Router (Wouter)**: Lightweight client-side routing for navigation
- **TanStack Query**: Data fetching, caching, and state management for server state
- **React Hook Form**: Form handling with validation using Zod schemas
- **PWA Support**: Service worker implementation for offline functionality and installability

### Backend Architecture
- **Express.js**: REST API server with TypeScript
- **Drizzle ORM**: Type-safe database ORM with PostgreSQL dialect
- **Zod Validation**: Schema validation for API endpoints and form data
- **Memory Storage Fallback**: In-memory storage implementation for development/testing
- **Middleware**: Request logging, JSON parsing, and error handling

### Data Storage Solutions
- **PostgreSQL**: Primary database configured via Drizzle ORM for production
- **LocalStorage**: Client-side storage for app settings, offline caching, and PWA data persistence
- **Memory Storage**: Development/fallback storage implementation

### Key Components and Features
- **Medication Management**: CRUD operations for medications with dosage, frequency, and scheduling
- **Reminder System**: Time-based notifications with snooze functionality and browser notification API
- **History Tracking**: Records of taken, missed, and snoozed medications
- **Responsive Design**: Mobile-first iOS-inspired UI with bottom navigation
- **Offline Support**: Service worker caching and localStorage persistence
- **Time Zone Handling**: Client-side timezone detection and display

### State Management Pattern
- **Server State**: TanStack Query for API data fetching and caching
- **Client State**: React hooks and context for UI state management
- **Persistent State**: localStorage for user preferences and offline data
- **Form State**: React Hook Form with Zod validation schemas

### Authentication and Authorization
- No authentication system implemented - appears to be a single-user application
- Session management via express-session with PostgreSQL store (connect-pg-simple)

## External Dependencies

### Database and ORM
- **@neondatabase/serverless**: Serverless PostgreSQL driver for Neon database
- **drizzle-orm**: Type-safe SQL query builder and ORM
- **drizzle-kit**: Database migrations and schema management tools

### UI and Styling
- **Tailwind CSS**: Utility-first CSS framework for styling
- **Radix UI**: Headless component primitives for accessibility
- **Lucide React**: Icon library for consistent iconography
- **class-variance-authority**: CSS class variant management
- **tailwind-merge**: Utility for merging Tailwind CSS classes

### Development and Build Tools
- **Vite**: Frontend build tool and development server
- **TypeScript**: Static type checking and enhanced development experience
- **ESBuild**: Fast JavaScript bundler for production builds
- **PostCSS**: CSS processing with Tailwind CSS and Autoprefixer

### Data Management
- **TanStack React Query**: Server state management and data fetching
- **React Hook Form**: Form handling and validation
- **Zod**: Runtime type validation and schema definition
- **date-fns**: Date manipulation and formatting utilities

### PWA and Notifications
- **Service Worker**: Browser caching and offline functionality
- **Web Notifications API**: Browser-based medication reminders
- **localStorage**: Client-side data persistence

### Development Dependencies
- **@replit/vite-plugin-runtime-error-modal**: Development error handling
- **@replit/vite-plugin-cartographer**: Replit-specific development tools
- **tsx**: TypeScript execution for development server