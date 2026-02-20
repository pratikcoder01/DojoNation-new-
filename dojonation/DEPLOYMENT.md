# DOJONATION Production Deployment Guide

## 🚀 Production Setup Instructions

### 1. Supabase Project Setup

#### Create Supabase Project
1. Go to [supabase.com](https://supabase.com)
2. Click "New Project"
3. Choose organization: "Personal" or your organization
4. Project name: `dojonation-production`
5. Database password: Generate a strong password
6. Region: Choose closest to your users

#### Database Setup
1. Go to **SQL Editor** in your Supabase project
2. Run the complete schema from `supabase/production-schema.sql`
3. Run additional functions from `supabase/functions.sql`
4. Verify all tables are created with proper RLS policies

#### Storage Setup
1. Go to **Storage** section
2. Create these buckets:
   - `avatars` (public)
   - `training-videos` (public)
   - `belt-proofs` (private)

3. Set up CORS for development:
   - Add `http://localhost:5173` for local development
   - Add your production domain for live deployment

#### Authentication Setup
1. Go to **Authentication** → **Settings**
2. Enable **Email/Password** provider
3. Configure email templates (optional but recommended)
4. Set site URL: `https://your-domain.com`

### 2. Environment Configuration

#### Production Environment Variables
Create `.env.production` with:

```bash
# Production Supabase Configuration
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-production-anon-key
VITE_SUPABASE_SERVICE_ROLE_KEY=your-service-role-key  # For admin operations
```

#### Development Environment Variables
Update `.env.local` with your development project credentials:

```bash
# Development Supabase Configuration
VITE_SUPABASE_URL=https://your-dev-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-dev-anon-key
```

### 3. Database Security Verification

#### Row Level Security (RLS) Verification
Run these queries to verify RLS is working:

```sql
-- Test user isolation
SELECT * FROM profiles WHERE id = 'test-user-id';

-- Test sensei access to dojo members
SELECT * FROM belt_requests WHERE user_id IN (
  SELECT id FROM profiles WHERE dojo_id = 'test-dojo-id'
);

-- Test public data access
SELECT * FROM public_training_videos_view LIMIT 1;
```

#### Security Checklist
- [ ] RLS enabled on all tables
- [ ] Users can only access their own data
- [ ] Sensei can access dojo member data
- [ ] No self-belt promotions possible
- [ ] Storage policies implemented
- [ ] API keys are properly scoped

### 4. Frontend Deployment

#### Build for Production
```bash
# Install dependencies
npm ci

# Build production bundle
npm run build

# Preview build locally
npm run preview
```

#### Deployment Options

**Option 1: Vercel (Recommended)**
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel --prod
```

**Option 2: Netlify**
```bash
# Build and deploy to Netlify
npm run build
netlify deploy --prod --dir=dist
```

**Option 3: AWS S3 + CloudFront**
```bash
# Configure AWS CLI
aws configure

# Upload to S3
aws s3 sync dist/ s3://your-bucket-name --delete

# Invalidate CloudFront
aws cloudfront create-invalidation --distribution-id YOUR-DISTRIBUTION-ID --paths "/*"
```

### 5. Post-Deployment Verification

#### Database Connection Test
```javascript
// Test in browser console
const { data, error } = await supabase.from('profiles').select('count').single();
console.log('Database connection:', data, error);
```

#### Authentication Test
1. Test user registration
2. Test email verification
3. Test password reset
4. Test role-based access

#### Core Workflow Tests
```javascript
// Test belt request workflow
const beltRequest = await BeltRequestService.createBeltRequest({
  user_id: 'test-user',
  requested_belt: 'yellow',
  video_proof_url: 'https://example.com/video.mp4'
});

// Test dojo membership
const dojoJoin = await DojoService.joinDojo('test-user', 'test-dojo-id');

// Test respect system
const respect = await VideoService.giveRespect('video-id', 'giver-id', 'receiver-id');
```

### 6. Monitoring and Analytics

#### Supabase Dashboard Monitoring
1. Monitor database usage and performance
2. Set up alerts for high CPU usage
3. Track storage usage
4. Monitor authentication attempts

#### Error Tracking
```javascript
// Add to your main error boundary
const logError = async (error: Error, context: any) => {
  console.error('Application Error:', error, context);
  
  // Send to monitoring service
  await fetch('/api/log-error', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      error: error.message,
      stack: error.stack,
      context,
      timestamp: new Date().toISOString()
    })
  });
};
```

### 7. Performance Optimization

#### Database Indexes
The schema includes optimized indexes for:
- User profile queries
- Belt request filtering
- Video visibility sorting
- Message threading
- Analytics time-series data

#### Caching Strategy
```javascript
// Implement client-side caching for static data
const CACHE_KEYS = {
  KATA_LIBRARY: 'kata_library',
  TRAINING_DRILLS: 'training_drills',
  USER_PROFILE: 'user_profile_'
};

// Cache for 5 minutes
const cacheWithExpiry = (key: string, data: any, ttl = 300000) => {
  const item = { data, expiry: Date.now() + ttl };
  localStorage.setItem(key, JSON.stringify(item));
};
```

### 8. Security Best Practices

#### API Security
- [ ] Use HTTPS everywhere
- [ ] Implement rate limiting
- [ ] Sanitize all inputs
- [ ] Use parameterized queries
- [ ] Validate file uploads
- [ ] Implement CSRF protection

#### Data Protection
- [ ] Encrypt sensitive data at rest
- [ ] Regular security audits
- [ ] Backup strategy implemented
- [ ] GDPR compliance checked
- [ ] User data deletion process

### 9. Scaling Considerations

#### Database Scaling
- Monitor connection pool usage
- Implement read replicas for heavy read workloads
- Optimize slow queries
- Consider database partitioning for large tables

#### CDN Configuration
```javascript
// Configure CDN for static assets
const CDN_CONFIG = {
  baseUrl: 'https://cdn.your-domain.com',
  assetPaths: {
    images: '/images',
    videos: '/videos',
    avatars: '/avatars'
  }
};
```

### 10. Troubleshooting

#### Common Issues

**Database Connection Issues**
```bash
# Check Supabase status
curl https://your-project-ref.supabase.co/rest/v1/
```

**Authentication Problems**
```javascript
// Clear auth state
localStorage.removeItem('supabase.auth.token');
window.location.href = '/auth/signin';
```

**Performance Issues**
```javascript
// Enable performance monitoring
const observer = new PerformanceObserver((list) => {
  list.getEntries().forEach((entry) => {
    if (entry.duration > 100) {
      console.warn('Slow operation:', entry.name, entry.duration);
    }
  });
});
```

### 11. Maintenance Procedures

#### Regular Backups
```bash
# Daily database backup
pg_dump your-connection-string > backup_$(date +%Y%m%d).sql

# Weekly full backup
pg_dumpall your-connection-string > full_backup_$(date +%Y%m%d).sql
```

#### Log Rotation
```bash
# Set up log rotation
logrotate -f /etc/logrotate.d/dojonation
```

### 12. Emergency Procedures

#### Incident Response
1. Identify affected systems
2. Communicate with users
3. Implement fix
4. Verify resolution
5. Post-mortem analysis

#### Rollback Plan
```bash
# Previous version tag
git checkout v1.0.0

# Database rollback
psql your-connection-string < rollback.sql
```

---

## 🎯 Success Metrics

Monitor these KPIs for production success:

### User Engagement
- Daily active users
- Session duration
- Feature adoption rate
- User retention rate

### Technical Performance
- Page load time < 2 seconds
- API response time < 500ms
- Database query time < 100ms
- Error rate < 1%

### Business Metrics
- Belt request completion rate
- Dojo formation rate
- Training session frequency
- Respect system usage

---

## 📞 Emergency Support

For production issues:
1. Check Supabase status: [status.supabase.com](https://status.supabase.com)
2. Review error logs in Supabase dashboard
3. Contact support with error details

**Production is ready when:**
- [ ] All database schemas applied
- [ ] RLS policies verified
- [ ] Storage buckets configured
- [ ] Authentication working
- [ ] Core workflows tested
- [ ] Performance benchmarks met
- [ ] Security measures in place
