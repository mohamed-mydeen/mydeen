# Projects by Mohamed Mydeen Shahabudeen M

## Portfolio AI Assistant - Personal Knowledge Chatbot
- **Official URL:** https://ai.mohamedmydeen.dev
- **Status:** Live portfolio chatbot, also accessible from Mohamed's portfolio.
- **Purpose:** Helps recruiters, employers, and visitors explore Mohamed's projects, technical skills, internships, resume, and contact options.
- **Technology:** React, TypeScript, Supabase Edge Functions, pgvector, gte-small embeddings, and Groq LLM APIs.
- **Distinction:** This is the portfolio-specific chatbot. The Mydeen AI Conversational Platform at https://mydeenai.vercel.app is a separate application with general chat, web search, PDF analysis, and OCR.

## 1. Mydeen AI - Full-Stack Conversational AI Platform (Separate Project)
- **Category:** Generative AI Assistant / Full-Stack
- **Live Demo:** https://mydeenai.vercel.app (separate project; not the Portfolio AI Assistant URL)
- **GitHub:** https://github.com/mohamed-mydeen/Mydeen-AI
- **Status:** Implemented and publicly presented
- **Technologies:** React.js, TypeScript, Python, FastAPI, Supabase, PostgreSQL, Groq LLM API, OCR (Tesseract OCR / EasyOCR), Vercel

### Overview & Problem Statement
A conventional plain-text chatbot cannot help users inspect documents, extract text from images, or retrieve current web information. **Mydeen AI** combines real-time conversational assistance with document processing and web-search capabilities in one web application.

### System Architecture & Features
- **Frontend:** React.js chat interface with user authentication and persistent chat history via Supabase.
- **Backend:** Python FastAPI service routing requests across conversational inference, web search, PDF analysis, and OCR-based text extraction.
- **AI Inference:** Switched from Gemini free-tier API (due to restrictive RPM limits during development) to **Groq-hosted LLM APIs** for responsive inference.
- **Security:** Supabase authentication and server-side environment variables for API credentials.

---

## 2. Feast At Night — Food Ordering Progressive Web Application
- **Category:** Web / PWA
- **GitHub:** https://github.com/mohamed-mydeen/FeastAtNight
- **Status:** Implemented and publicly announced as launched
- **Technologies:** React.js, Vite, Tailwind CSS, Node.js, Express.js, TiDB/MySQL, Sequelize ORM, Firebase, JWT, bcrypt, PWA Service Workers

### Overview & Features
**Feast At Night** is a mobile-first food-ordering Progressive Web App designed around late-night food delivery.
- **Customer Experience:** Guest browsing, menu browsing, cart management, order placement, real-time order status tracking (`Pending → Preparing → Out for Delivery → Delivered`), ratings/feedback, and installable offline-first PWA caching (stale-while-revalidate).
- **Admin Experience:** Product management, inventory management, order monitoring and status updates, promotional offer management, and usage insights.
- **Notifications & Performance:** Firebase push notifications, lazy-loaded assets, API optimization, and SEO metadata (`sitemap.xml`, `robots.txt`).
- **Security:** JWT authentication, bcrypt password hashing, Helmet.js security headers, CORS configuration, rate limiting, and input validation.

---

## 3. SafeCheck — Seasonal Deceptive Website Detection System
- **Category:** Cybersecurity / Machine Learning
- **GitHub:** https://github.com/mohamed-mydeen/seasonal-deceptive-website-detector
- **Demo Reference:** https://share.google/IpCWMoU8eJ0w0A57w
- **Status:** Implemented Streamlit application
- **Technologies:** Python, Streamlit, SQLite, URL Analysis, SSL Validation, Domain-Age Checks, Redirection Detection

### Overview & Mechanism
**SafeCheck** evaluates suspicious URLs created around seasonal events or promotions and presents an **explainable risk score** rather than an opaque black-box label.
1. User submits a URL through the Streamlit interface.
2. Application analyzes URL/domain characteristics, SSL/TLS certificate signals, domain age, and redirection behavior.
3. Combines signals into an explainable risk assessment and records results in SQLite.

---

## 4. ServeQR — Multi-Tenant QR Restaurant Ordering Platform
- **Category:** Multi-Tenant Restaurant SaaS
- **Related GitHub:** https://github.com/mohamed-mydeen/QR--Based-Order
- **Status:** Active development
- **Technologies:** React, TypeScript, Node.js, Express.js, PostgreSQL, Prisma ORM, Socket.IO, Razorpay, Docker, Jenkins, Vitest

### Overview & Architecture
**ServeQR** connects table-level QR ordering, restaurant administration, kitchen operations, and payments in a multi-tenant SaaS architecture:
- **Customer Application:** Table QR entry, menu browsing, modifiers, cart, checkout, Razorpay payment flow, and live order tracking.
- **Owner Dashboard:** Restaurant, branch, table, menu, modifier, and order management.
- **Kitchen Display System (KDS):** Real-time kitchen order display and 7-stage status updates via Socket.IO.
- **Super-Admin Portal:** Platform-level tenant oversight.
- **Security & Consistency:** Multi-tenant data isolation (RBAC), QR/table-session validation, server-side pricing and tax calculations, webhook signature verification, and payment idempotency.

---

## 5. BRUTALinux — Linux Desktop Customization Project
- **Category:** Open-Source Linux Desktop Customization
- **GitHub:** https://github.com/mohamed-mydeen/BrutalLinux
- **Status:** Public open-source repository (latest release: v1.0.1)
- **Technologies:** Linux Mint Cinnamon, Bash, GTK CSS, Git, GitHub

### Overview & Features
**BRUTALinux** is a Linux Mint Cinnamon desktop customization project combining a Neo-Brutalist visual identity with a macOS-inspired dock and panel layout.
- **Themes:** Dual light and dark Neo-Brutalist themes with custom GTK CSS styling.
- **Installer & Safety:** User-level install/uninstall workflows with configuration backup/restore and dry-run support.
- **Asset Optimization:** Reduced overall project size (~9.6%), wallpapers (~35%), and GTK CSS (~12–22%) in optimization updates.

---

## 6. Intelligent Business Card Data Extractor and Manager
- **Category:** OCR / Data Extraction
- **GitHub:** https://github.com/mohamed-mydeen/Intelligent-Business-Card-Data-Extractor-and-Manager
- **Technologies:** Python, EasyOCR, MySQL, Streamlit

### Overview & Features
Extracts contact details (names, phone numbers, email addresses) from business-card images using **EasyOCR**, presents structured fields in **Streamlit**, and stores records in **MySQL** for management.

---

## 7. YouTube Data Analytics and Warehousing
- **Category:** Data Engineering / Analytics
- **Technologies:** Python, YouTube Data API, SQL, Streamlit
- **Summary:** Collects YouTube channel and video data via the YouTube Data API, organizes and persists structured data using SQL, and visualizes analytical insights in a Streamlit dashboard.

---

## 8. MetricBox — Multi-Tenant Analytics & Contact Inbox SaaS
- **Category:** SaaS / Analytics
- **Status:** Live
- **Live URL:** https://metricsbox.vercel.app
- **GitHub:** https://github.com/mohamed-mydeen/mydeenlabs
- **Technologies:** React, TypeScript, Tailwind CSS, Vercel Serverless Functions, Supabase (Auth, PostgreSQL, Row-Level Security)
- **Summary:** Multi-tenant website analytics and contact form inbox SaaS providing per-user `ml_live_...` API keys, strict RLS data isolation, real-time contact inbox management, and lightweight pageview/event collection.

---

## 9. Mydeen Developer Portfolio & Mydeen Dev Technical Blog
- **Portfolio:** https://mohamedmydeen.dev (React, TypeScript, Vite, Tailwind CSS; earlier deployment: https://mydeen.vercel.app)
- **Technical Blog:** https://blog.mohamedmydeen.dev (https://github.com/mohamed-mydeen/mydeenblog) — publishes practical articles on FastAPI, Groq AI APIs, Supabase, React performance, offline-first PWAs, TypeScript, Linux, Git, and DevOps.

---

## 10. Institutional, Hackathon & Additional Public Projects
- **FXEC–MSME Business Incubation Hub (Architecture & Requirements):** Designed a multi-layer digital operating system connecting MSMEs, students, Applied Labs, mentors, IPR/EDC cells, and funding schemes (proposed stack: React + Vite, Tailwind CSS, Python FastAPI, PostgreSQL, SQLAlchemy, Alembic, Docker).
- **FileMind AI (Team Hackathon Project):** Decentralized document storage and AI Q&A concept built with teammates using Filecoin/IPFS (CID-based storage) for the DevSpot PL Genesis Online Hackathon.
- **Game Dashboard:** Next.js App Router, TypeScript, Express.js, and MySQL CRUD dashboard (`GameDashboard`).
- **Additional Public Repositories:** `Railway-complains-and-feedback-Portal-using-Flask` (Flask), `TNEA-cutoff-checker`, `Real-time-Face-Detection-and-Authentication-System-Using-OpenCV-` (OpenCV), `Blood-donor-connect`, and `music-app` (HTML5/CSS3).
