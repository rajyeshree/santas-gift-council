# Santa's Gift Council 🎅

### Three elves. Three perspectives. One perfect gift.

Santa's Gift Council is an AI-powered gift recommendation application that brings three unique AI personalities together to help you find thoughtful gifts within your budget.

## 🎁 Live Demo

**Try the application:**  
https://santas-gift-council-cyan.vercel.app/

## ✨ What It Does

Tell Santa about the recipient, their interests, and your budget. Three AI elves independently recommend gifts, debate their choices, and let Santa make the final decision.

### Meet the Elves

- **Barnaby – The Practical Elf:** Focuses on usefulness, durability, and value for money.
- **Rosie – The Sentimental Elf:** Looks for meaningful, personal, and emotionally thoughtful gifts.
- **Jinx – The Chaotic Elf:** Thinks outside the box and suggests unusual, creative gifts.

### Santa's Final Decision

After considering all three recommendations, Santa selects a winner and explains why it is the best match.

## 🚀 Features

- AI-powered personalized gift recommendations.
- Three distinct AI personalities.
- Interactive gift council experience.
- Budget-aware gift suggestions.
- Santa's final decision and explanation.
- Gift images and visual presentation.
- Live AI generation powered by Google Gemini.
- Responsive web interface.

## 🛠️ Technology Stack

**Frontend**
- React
- TypeScript
- Vite

**Backend**
- Python
- FastAPI
- Google Gemini AI

**Deployment**
- Vercel – Frontend
- Render – Backend

## 🏗️ Project Structure

```text
santas-gift-council/
├── frontend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── package-lock.json
│
├── backend/
│   └── app/
│       └── main.py
│
├── .gitignore
└── README.md
```

## 💻 Run Locally

### 1. Clone the repository

```bash
git clone https://github.com/rajyeshree/santas-gift-council.git
cd santas-gift-council
```

### 2. Start the frontend

```bash
cd frontend
npm install
npm run dev
```

### 3. Backend configuration

The backend requires its environment variables and Python dependencies to be configured.

Set your own Gemini API key securely in the backend environment. Never commit API keys or secrets to GitHub.

The frontend uses the following environment variable to connect to the backend:

```env
VITE_API_BASE_URL=https://santas-gift-council-1.onrender.com
```

For local development, set this variable to your local backend address instead.

## 🌐 Links

- **Live Application:** https://santas-gift-council-cyan.vercel.app/
- **GitHub Repository:** https://github.com/rajyeshree/santas-gift-council

## 🎄 The Idea

Gift-giving should be personal, thoughtful, and fun.

Santa's Gift Council combines different perspectives through AI to make choosing a gift feel like a conversation with a council of creative advisors.

---

Made with ❤️ and a little Christmas magic.
