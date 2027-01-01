# 🇮🇳 SevaConnect
### Your Services, Simplified.

**Government services, made simpler.**

SevaConnect is a web-based platform designed to simplify access to everyday public services. It aims to help users understand service requirements, prepare necessary documents, book appointments and track their applications — all through a single platform.

The idea is to reduce confusion around public service procedures and make the overall experience more organised, accessible and user-friendly.

---

## 🖥️ Homepage Preview

![SevaConnect Homepage](docs/screenshots/homepage.png)

---

## ✨ Features

### 1. Service Directory
- Explore different public services in one place.
- Services organised into categories such as Certificates, Identity, Education, Payments and Travel.
- Search for services easily.
- View service descriptions and assistance fees.

### 2. Document Assistance
- View the list of documents required for different services.
- Mark documents as ready or pending.
- Track document preparation progress through a checklist.

### 3. AI-Powered Ask Seva 🤖
- Integrated with the **Google Gemini API**.
- Helps users with service-related queries.
- Provides assistance in understanding public services and documentation requirements.
- Designed to make navigating public services easier.

### 4. Appointment Booking
- View available appointment dates and time slots.
- Select a convenient appointment slot.
- Manage service appointment requests.

### 5. Application Tracking
- View submitted service requests.
- Check application status.
- Access appointment and request details.

### 6. Operator Dashboard
- View user service applications.
- Manage application requests.
- Update application statuses.

### 7. Bilingual Interface
- Hindi and English language support.
- Designed to make the platform accessible to more users.

---

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| Frontend | Client-side interface |
| Backend | Server-side logic and API handling |
| PostgreSQL | Database management |
| Google Gemini API | AI-powered assistant |
| Git & GitHub | Version control |

---

## 📁 Project Structure

```text
SevaConnect/
│
├── client/
│   └── Frontend application
│
├── server/
│   └── Backend application
│
├── docs/
│   └── screenshots/
│       └── homepage.png
│
├── .gitignore
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites

- Node.js and npm
- PostgreSQL
- Google Gemini API key

### 1. Clone the repository

```bash
git clone <your-repository-url>
```

### 2. Navigate to the project

```bash
cd SevaConnect
```

### 3. Install frontend dependencies

```bash
cd client
npm install
```

### 4. Install backend dependencies

```bash
cd ../server
npm install
```

### 5. Configure environment variables

Create the necessary `.env` file(s) in the appropriate directories.

Add your database configuration and Gemini API key.

Example:

```env
DATABASE_URL=your_database_connection
GEMINI_API_KEY=your_gemini_api_key
```

Keep your API keys and database credentials private. Never commit `.env` files to GitHub.

### 6. Run the application

Start the frontend and backend using the development scripts defined in their respective `package.json` files.

---

## 🤖 AI Integration

SevaConnect uses the Google Gemini API to power its Ask Seva assistant.

Instead of running a large language model locally, the application communicates with Google's cloud-based AI service through API requests.

This approach allows AI-powered functionality without requiring high-end local hardware or running resource-intensive language models on the user's machine.

---

## 🎯 Project Objective

The objective of SevaConnect is to bridge the gap between people and public services by bringing service information, document preparation, appointment booking and application assistance into one platform.

The project focuses on:

- Simplifying access to public service information.
- Reducing confusion around document requirements.
- Improving the appointment and application management experience.
- Making digital public service assistance more accessible.

---

## 📌 Project Status

**Under Development 🚧**

The initial frontend, backend and PostgreSQL database integration have been established. The service directory, document checklist, appointment workflows, application tracking and AI assistant are being developed as part of the platform.

Further improvements and features will be added as development progresses.

---

## 👩‍💻 Developer

**Sakshi Khakhal**

B.Tech – Electronics and Communication Engineering  
Dr. B. R. Ambedkar National Institute of Technology, Jalandhar

---

*Built with ❤️ to make public services simpler and more accessible.*