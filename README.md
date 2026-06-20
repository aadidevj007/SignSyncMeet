<div align="center">

# 🤟 SignSync Meet

### *Break the Silence Barrier*

**The most advanced AI-powered inclusive video conferencing platform — with real-time sign language translation, voice-to-text, and emotion detection, all running live in your browser.**

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/aadidevj007/SignSyncMeet&project-name=signsync-meet&root-directory=apps/frontend)

![Next.js](https://img.shields.io/badge/Next.js_14-000000?style=flat-square&logo=next.js&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Firebase](https://img.shields.io/badge/Firebase-FFCA28?style=flat-square&logo=firebase&logoColor=black)
![MediaPipe](https://img.shields.io/badge/MediaPipe-00897B?style=flat-square&logo=google&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-000000?style=flat-square&logo=vercel&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-8b5cf6?style=flat-square)

</div>

---

## ✨ Key Features

| Feature | Description |
|---|---|
| 🤟 **Real-time Sign Language** | Full ASL A–Z, 0–9 + 18 common phrases recognized instantly via MediaPipe |
| 🎙️ **Voice-to-Text** | Web Speech API (real-time) + OpenAI Whisper API (high-accuracy fallback) |
| 😊 **Emotion Detection** | 7 facial emotions detected live: Happy, Sad, Angry, Surprised, Fearful, Disgusted, Neutral |
| 🎬 **Cinematic Intro** | Netflix-style aurora splash with holographic logo reveal |
| 🔐 **Firebase Auth** | Google & Email/Password sign-in with secure session management |
| 📊 **Live Captions** | Real-time caption feed with downloadable transcript export |
| 🌐 **WebRTC Ready** | Peer-to-peer video conferencing architecture |

---

## 🏗️ System Architecture

```mermaid
graph TD
    A[📷 Webcam Feed] --> B[MediaPipe HandLandmarker]
    A --> C[MediaPipe FaceLandmarker]
    B --> |21 Hand Keypoints| D[🤖 Sign Classifier\nYOLO-inspired Multi-frame Voting]
    C --> |478 Face Keypoints| E[😊 Emotion Engine\n7-Class Geometric Detector]
    D --> |Sign Text + Confidence| F[📝 Live Caption Feed]
    E --> |Emotion + Badge| G[🖥️ Video Overlay]
    H[🎤 Microphone] --> I[Web Speech API\nPrimary Real-time]
    H --> J[OpenAI Whisper API\nHigh-accuracy Fallback]
    I --> F
    J --> F
    F --> K[📋 Caption Log & Export]
    L[🔐 Firebase Auth] --> M[Protected Meeting Room]
    M --> A
```

---

## 📁 Project Structure

```
SignSyncMeet/
├── apps/
│   └── frontend/                   # Next.js 14 App Router
│       ├── app/
│       │   ├── page.tsx             # Homepage with Netflix-style intro
│       │   ├── login/               # Firebase auth page
│       │   ├── register/            # Registration page
│       │   ├── dashboard/           # User dashboard
│       │   ├── meet/[id]/           # Meeting room (AI-powered)
│       │   ├── create/              # Create/join meeting
│       │   ├── profile/             # User profile
│       │   ├── features/            # Features showcase
│       │   ├── about/               # About page
│       │   └── api/
│       │       └── transcribe/      # OpenAI Whisper API endpoint
│       ├── components/
│       │   ├── IntroSplash.tsx      # Cinematic intro animation
│       │   ├── Logo.tsx             # Brand logo components
│       │   └── Header.tsx           # Navigation header
│       ├── lib/
│       │   ├── signRecognition.ts   # AI sign classifier (YOLO-inspired)
│       │   ├── asrClient.ts         # Voice-to-text client
│       │   ├── firebase.ts          # Firebase configuration
│       │   └── auth-context.tsx     # Auth state management
│       ├── styles/
│       │   ├── globals.css          # Global design system
│       │   └── meet.css             # Meeting room styles
│       └── public/                  # Static assets
├── .env.example                     # Environment template
└── README.md
```

---

## 🚀 Quick Start

### Prerequisites
- **Node.js** v18+
- **pnpm** (recommended) or npm
- **Firebase** project
- **OpenAI** API key (optional, for Whisper fallback)

### 1. Clone the repository
```bash
git clone https://github.com/aadidevj007/SignSyncMeet.git
cd SignSyncMeet
```

### 2. Install dependencies
```bash
pnpm install
```

### 3. Configure environment
Create `apps/frontend/.env.local`:
```env
# Firebase (required)
NEXT_PUBLIC_FIREBASE_API_KEY=your_firebase_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.firebasestorage.app
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_messaging_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID=G-XXXXXXXXXX

# OpenAI Whisper (optional, for high-accuracy voice transcription)
OPENAI_API_KEY=your_openai_key
```

### 4. Run development server
```bash
# From repo root
pnpm dev

# Or directly
cd apps/frontend
node server-http.js
```

Open **http://localhost:3000**

---

## 🌐 Deploy to Vercel

Click the button below to deploy instantly:

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/aadidevj007/SignSyncMeet&project-name=signsync-meet&root-directory=apps/frontend)

Or via CLI:
```bash
cd apps/frontend
npx vercel --prod
```

> **Important:** Set the **Root Directory** to `apps/frontend` in Vercel project settings.  
> Add all environment variables from `.env.local` in Vercel's Environment Variables panel.

---

## 🤖 AI Engine Details

### Sign Language Recognition
- **Pipeline:** Camera → MediaPipe HandLandmarker (21 keypoints) → Geometric Classifier
- **Algorithm:** YOLO-inspired multi-frame confidence voting (6-frame window, majority ≥ 2)
- **Coverage:** Full ASL A–Z, Numbers 0–9, 18 common phrases (HELLO, THANK YOU, I LOVE YOU, etc.)
- **Accuracy:** >85% confidence threshold before output

### Emotion Detection
- **Pipeline:** Camera → MediaPipe FaceLandmarker (478 keypoints) → Geometric emotion classifier
- **Emotions:** Happy 😄, Surprised 😮, Angry 😠, Sad 😢, Fearful 😨, Disgusted 😒, Neutral 😐
- **Smoothing:** 5-frame rolling majority vote

### Voice-to-Text
- **Primary:** Web Speech API (browser-native, real-time, zero latency)
- **Fallback:** OpenAI Whisper-1 via `/api/transcribe` (high accuracy for unclear speech)

---

## 🔑 Test Credentials

For demo/testing:
- **Email:** `test@example.com`
- **Password:** `12345@admin`

---

## 👥 Team

| Member | Registration | Email |
|---|---|---|
| **Aadidev J** | 99230041022 | aadidevj4@gmail.com |
| **S Dhanush** | 99230041087 | — |
| **S Ganesh Kumar** | 99230041090 | — |
| **G Sudharsan** | 99230041105 | — |

---

## 📄 License

MIT © 2024 SignSync Team

---

<div align="center">

**Built with ❤️ for inclusive, accessible communication.**

*Making video conferencing accessible for the deaf and hard-of-hearing community.*

</div>
