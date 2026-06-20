# Production Deployment Checklist

Complete checklist for deploying SignSync Meet to production.

## 🔑 API Keys & Secrets

### Required
- [ ] **OpenAI API Key** - Set `OPENAI_API_KEY` in `.env`
  - Get from: https://platform.openai.com/api-keys
  - Cost: ~$0.006 per minute of audio
  - Add to both `.env` and deployment platform (Vercel/Render)

- [ ] **MongoDB URI** - Set `MONGODB_URI` in `.env`
  - Create free cluster at: https://cloud.mongodb.com
  - Whitelist IP: `0.0.0.0/0` for Render
  - Format: `mongodb+srv://username:password@cluster.mongodb.net/signsync`

- [ ] **JWT Secret** - Set `JWT_SECRET` in `.env`
  - Generate: `openssl rand -hex 32`
  - Must be at least 32 characters
  - Keep secret and never commit to git

### Optional (for advanced features)
- [ ] **Firebase Service Account** - For admin operations
- [ ] **Redis URL** - For caching (optional)

## 🌐 Environment Variables

### Frontend (Vercel)
```env
NEXT_PUBLIC_FIREBASE_API_KEY=...
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=...
NEXT_PUBLIC_FIREBASE_PROJECT_ID=...
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=...
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=...
NEXT_PUBLIC_FIREBASE_APP_ID=...
NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID=...
NEXT_PUBLIC_BACKEND_URL=https://your-backend.onrender.com
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
NEXT_PUBLIC_ASR_ENGINE=openai
NEXT_PUBLIC_ASR_HOST=your-backend.onrender.com
NEXT_PUBLIC_ASR_PORT=443
```

### Backend (Render/Railway)
```env
NODE_ENV=production
PORT=10000
FRONTEND_URL=https://your-frontend.vercel.app
SUPABASE_URL=...
SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
MONGODB_URI=mongodb+srv://...
JWT_SECRET=your-secret-here
OPENAI_API_KEY=sk-...
ASR_ENGINE=openai
ASR_BACKEND=openai
```

## 🏗️ Build & Deploy

### 1. Frontend (Vercel)
- [ ] Connect GitHub repository
- [ ] Set root directory: `apps/frontend`
- [ ] Add all environment variables
- [ ] Deploy and verify HTTPS

### 2. Backend (Render)
- [ ] Connect GitHub repository
- [ ] Set build command: `cd apps/backend && npm install && npm run build`
- [ ] Set start command: `cd apps/backend && npm start`
- [ ] Add all environment variables
- [ ] Set health check path: `/health`
- [ ] Deploy and verify HTTPS

### 3. Database (MongoDB Atlas)
- [ ] Create free cluster
- [ ] Create database user
- [ ] Whitelist IP: `0.0.0.0/0`
- [ ] Get connection string
- [ ] Test connection

## 🔒 Security

- [ ] HTTPS enabled (required for getUserMedia)
- [ ] CORS configured for production domains only
- [ ] Rate limiting enabled (100 req/15min)
- [ ] Input validation on all endpoints
- [ ] Firebase authentication required
- [ ] API keys never committed to git
- [ ] `.env` in `.gitignore`

## 📊 Monitoring

- [ ] Health checks configured
- [ ] Error logging enabled
- [ ] Performance monitoring set up
- [ ] API usage tracking (OpenAI)
- [ ] Uptime monitoring (UptimeRobot, etc.)

## ✅ Testing

- [ ] Test meeting creation
- [ ] Test sign detection (Template/DTW engine)
- [ ] Test voice-to-text (with OpenAI API key)
- [ ] Test chat functionality
- [ ] Test participant management
- [ ] Test on mobile devices
- [ ] Test on different browsers

## 🚀 Performance

- [ ] Frontend bundle size optimized
- [ ] Images optimized (Next.js Image component)
- [ ] API response times < 200ms
- [ ] ASR latency < 2s
- [ ] Sign detection < 100ms

## 📝 Documentation

- [ ] API documentation updated
- [ ] Deployment guide reviewed
- [ ] Environment variables documented
- [ ] Troubleshooting guide available

## 🎯 Post-Deployment

- [ ] Test all features in production
- [ ] Monitor error logs
- [ ] Check API usage (OpenAI)
- [ ] Verify HTTPS certificates
- [ ] Test on multiple devices
- [ ] Set up alerts for errors

## 💰 Cost Estimation

### Free Tier
- **Vercel**: Free (100GB bandwidth/month)
- **Render**: Free (750 hours/month, sleeps after 15min)
- **MongoDB Atlas**: Free (512MB storage)
- **OpenAI**: Pay-as-you-go (~$0.006/min audio)

### Estimated Monthly Cost
- **Low usage** (< 100 hours/month): ~$5-10
- **Medium usage** (100-500 hours/month): ~$20-50
- **High usage** (> 500 hours/month): ~$50-200+

## 🔄 Updates & Maintenance

- [ ] Set up CI/CD pipeline
- [ ] Automated testing before deploy
- [ ] Backup strategy for database
- [ ] Update dependencies regularly
- [ ] Monitor security advisories

## 📞 Support

If you encounter issues:
1. Check error logs in deployment dashboard
2. Verify environment variables
3. Test health endpoints
4. Review browser console for client errors
5. Check API usage limits (OpenAI)

---

**Ready for Production?** ✅

Once all items are checked, your SignSync Meet is production-ready!

