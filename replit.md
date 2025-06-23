# XNRT Platform - Complete Backend API

## Overview

A complete Express.js backend API with TypeScript, PostgreSQL, JWT authentication, and bcrypt password hashing. The XNRT Platform is a cryptocurrency staking and referral system featuring deposits, wallet management, multi-tier staking, and automated referral rewards distribution.

## System Architecture

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **Database**: PostgreSQL with Drizzle ORM
- **Authentication**: JWT-based with bcrypt password hashing (12 salt rounds)
- **API Design**: RESTful API with comprehensive validation
- **Middleware**: JWT authentication middleware for protected routes

### XNRT Platform Features
- **Deposit System**: USDT to XNRT token conversion (1 USDT = 100 XNRT)
- **Wallet Management**: User XNRT token balances with automatic updates
- **Staking Tiers**: Multiple staking options with different ROI percentages
- **Referral System**: 3-level referral rewards (6%, 3%, 1%)
- **Admin Functions**: Staking tier management for administrators

### Database Schema
```
├── users                 # User accounts with referral tracking
├── deposits              # USDT deposit records with XNRT issuance
├── xnrt_wallets         # User XNRT token balances
├── staking_tiers        # Configurable staking options
├── stakes               # Active user stakes with time periods
└── referral_rewards     # Multi-level referral reward tracking
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - User registration with optional referral
- `POST /api/auth/login` - User authentication with JWT token
- `GET /api/protected` - Protected route example

### XNRT Platform
- `POST /api/deposit` - Process USDT deposits and issue XNRT tokens
- `GET /api/deposits` - User's deposit history
- `GET /api/wallet` - User's XNRT wallet balance
- `GET /api/staking-tiers` - Available staking options (public)
- `POST /api/admin/staking-tier` - Create new staking tiers (admin only)
- `POST /api/stake` - Create new stake with selected tier
- `GET /api/stakes` - User's active stakes with tier details
- `GET /api/health` - System health check

### Current Staking Tiers
- **Bronze Tier**: 30 days, 5% ROI
- **Silver Tier**: 60 days, 12% ROI  
- **Gold Tier**: 90 days, 20% ROI
- **Platinum Tier**: 180 days, 35% ROI

## Data Flow

### Authentication Flow
1. User submits credentials via React form
2. Frontend sends POST request to `/api/auth/login`
3. Backend validates credentials against PostgreSQL
4. JWT token generated and returned to client
5. Token stored and included in subsequent requests
6. Middleware validates token on protected routes

### Database Operations
1. Drizzle ORM provides type-safe database queries
2. Connection pooling through Neon serverless PostgreSQL
3. Automatic schema validation with Zod integration
4. Migration system for schema updates

## External Dependencies

### Core Dependencies
- **@neondatabase/serverless**: PostgreSQL database connection
- **drizzle-orm**: Type-safe ORM with PostgreSQL dialect
- **bcrypt**: Password hashing for security
- **jsonwebtoken**: JWT token generation and verification
- **@tanstack/react-query**: Server state management
- **@radix-ui/***: Accessible UI primitives

### Development Tools
- **tsx**: TypeScript execution for development
- **esbuild**: Fast bundling for production
- **tailwindcss**: Utility-first CSS framework
- **vite**: Modern build tool with HMR

## Deployment Strategy

### Development Environment
- **Command**: `npm run dev`
- **Hot Reload**: Vite development server with TypeScript compilation
- **Port**: 5000 (configured in .replit)
- **Database**: Requires DATABASE_URL environment variable

### Production Build
- **Frontend**: Vite builds to `dist/public`
- **Backend**: esbuild bundles server to `dist/index.js`
- **Start Command**: `npm run start`
- **Platform**: Replit autoscale deployment

### Environment Variables
- `DATABASE_URL`: PostgreSQL connection string (required)
- `JWT_SECRET`: Secret key for JWT signing (optional, has fallback)
- `JWT_EXPIRES_IN`: Token expiration time (optional, defaults to 24h)
- `NODE_ENV`: Environment mode (development/production)

## Changelog

- June 23, 2025. Initial setup

## User Preferences

Preferred communication style: Simple, everyday language.