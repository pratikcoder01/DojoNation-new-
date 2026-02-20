# DOJONATION - Real Karate Platform

A production-grade, full-stack karate dojo management platform built with React, TypeScript, and Supabase.

## 🥋 What is DOJONATION?

DOJONATION is a karate-only digital dojo platform where:
- **Students** train & track belt progress
- **Athletes** compete & rank  
- **Sensei** manage dojos & approve belts
- **Belts are verified**, not self-declared
- **Respect replaces likes**
- **Authority flows Sensei → Student**

This is NOT social media. This is discipline-based software.

## 🏗️ Architecture

### Frontend
- **React 19** with TypeScript (strict mode)
- **React Router** for navigation
- **TailwindCSS** for styling
- **Lucide React** for icons
- Clean architecture: `src/ui/` for all UI code

### Backend
- **Supabase** for complete backend solution
  - Authentication (Email + Password)
  - PostgreSQL database with Row Level Security (RLS)
  - File Storage for videos
  - Realtime subscriptions

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- npm or yarn
- Supabase account

### 1. Clone & Install
```bash
git clone <repository-url>
cd dojonation
npm install
```

### 2. Set up Supabase
1. Create a new Supabase project at https://supabase.com
2. Run the SQL schema from `supabase/schema.sql` in your Supabase SQL Editor
3. Configure storage bucket named `training-videos`
4. Get your project URL and anon key from Supabase settings

### 3. Environment Variables
```bash
cp .env.example .env.local
```

Edit `.env.local` and add your Supabase credentials:
```
VITE_SUPABASE_URL=your_supabase_url_here
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key_here
```

### 4. Start Development
```bash
npm run dev
```

Open http://localhost:5173 in your browser.

## 📱 Features

### 🔐 Authentication & Roles
- **Email/Password** authentication
- **Role-based access control**: student, athlete, sensei
- **Protected routes** and role guards
- **Profile management** with karate-specific fields

### 🥋 Belt Verification System
- Students submit belt requests with video proof
- Sensei review and approve/reject requests
- **No self-promotion** - belts only update on approval
- Complete belt history tracking

### 🏯 Dojo Management
- Sensei create dojos with unique invite codes
- Students join dojos via invite codes
- Sensei authority over dojo members
- Dojo-wide communication and training

### 📊 Analytics & Progress
- Training session tracking
- Weekly statistics and consistency scores
- Belt progress visualization
- Personal analytics dashboard

### 🎥 Video System
- Upload training videos with privacy controls
- **Visibility levels**: private, dojo, public
- Video proof for belt requests
- Storage integration with Supabase

### 👊 Respect System
- **Replaces likes** - discipline-focused social proof
- Only sensei/higher belts can give respect
- Influences ranking visibility
- Authority-based respect distribution

## 🗄️ Database Schema

### Core Tables
- **profiles** - User profiles with karate-specific data
- **dojos** - Dojo management with invite codes
- **belt_requests** - Belt verification workflow
- **training_sessions** - Training activity tracking
- **training_videos** - Video content with privacy
- **analytics** - User performance metrics

### Security Features
- **Row Level Security (RLS)** on all tables
- Users can only access their own data
- Sensei can view/manage dojo members
- No unauthorized belt promotions
- Secure file access controls

## 🔒 Security Implementation

### Authentication
- Supabase Auth with email/password
- JWT tokens handled automatically
- Session management with React Context

### Authorization
- **Role-based UI visibility**
- **Protected routes** with role guards
- **Database-level permissions** via RLS
- **Storage access controls**

### Data Protection
- All tables have RLS policies
- Users can only access their own data
- Sensei have controlled access to dojo data
- No self-privilege escalation possible

## 🧪 Testing Core Workflows

### 1. User Registration & Onboarding
```bash
# Test complete signup flow
1. Visit /auth/signup/basic
2. Complete all 4 steps
3. Verify profile creation in Supabase
```

### 2. Belt Verification
```bash
# Test belt promotion workflow
1. Student requests belt upgrade
2. Upload video proof
3. Sensei reviews and approves
4. Verify belt update in profile
```

### 3. Dojo Membership
```bash
# Test dojo creation and joining
1. Sensei creates dojo (gets invite code)
2. Student uses invite code to join
3. Verify sensei authority over student
```

## 🚀 Deployment

### Production Build
```bash
npm run build
```

### Environment Setup
1. Set production Supabase URL and keys
2. Configure Supabase storage permissions
3. Enable RLS policies in production
4. Set up custom domain (optional)

### Supabase Production Checklist
- [ ] SQL schema applied
- [ ] RLS policies enabled
- [ ] Storage buckets created
- [ ] Auth providers configured
- [ ] Database functions working
- [ ] API permissions set

## 📁 Project Structure

```
src/
├── contexts/          # React contexts (Auth, etc.)
├── services/          # Supabase service layer
├── ui/               # All UI components
│   ├── app/          # App screens
│   ├── auth/         # Authentication screens
│   ├── components/   # Reusable components
│   ├── layouts/      # Layout components
│   ├── navigation/   # Navigation components
│   ├── types/        # TypeScript types
│   └── utils/        # Utility functions
├── lib/              # External libraries (Supabase)
└── components/       # App-level components (ProtectedRoute)
```

## 🛠️ Development Guidelines

### Code Style
- **TypeScript strict mode** enabled
- **No any types** - proper typing required
- **Component composition** over inheritance
- **Custom hooks** for reusable logic

### Database Rules
- **Never bypass RLS** in client code
- **Use service layer** for all DB operations
- **Validate on client** and server
- **Handle errors gracefully**

### UI/UX Principles
- **Mobile-first** responsive design
- **Karate discipline** theme (red/black)
- **Respect over likes** social features
- **Authority-based** interactions

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Implement with tests
4. Follow the architectural patterns
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For issues and questions:
1. Check the [Issues](../../issues) page
2. Review the documentation
3. Join our Discord community
4. Contact the development team

---

**DOJONATION** - Building the future of digital karate training. 🥋
