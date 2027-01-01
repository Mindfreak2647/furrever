# Furrever
*Because love lasts forever.*

A pet care web app: keep a profile for every pet, track health records, save memories and ask an AI assistant for everyday guidance.

## Features
- Google and email sign-in
- Pet registration with photo upload and gradual profile completion
- Home dashboard with reminders
- Health Passport records with due dates
- Memories timeline and gallery
- Care Companion and Pawfect Match AI chats
- Trick and training ideas, shelter map searches, store search links

## Tech
React, TypeScript, Vite, Firebase (Auth and Firestore), FastAPI, Google Gemini

## Run locally
Frontend:

    npm install
    npm run dev

Backend (add `GEMINI_API_KEY=your_key` to `backend/.env`):

    cd backend
    python -m venv .venv
    .venv\Scripts\python -m pip install -r requirements.txt
    .venv\Scripts\python -m uvicorn main:app --reload

To use your own Firebase project, replace the config in `src/firebase.ts`.

## Note
Furrever gives general information and is not a substitute for a vet.

## Licence
See [LICENSE](LICENSE).