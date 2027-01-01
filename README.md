Furrever

Because love lasts forever.

An AI-powered care app for pets of all kinds: profiles, health records, memories and species-aware guidance in one place.

Built for IRYS Presents Prove & Build (Hack2skill), Challenge 02.

Live app: https://furrever-amber.vercel.app
Demo video: https://lnkd.in/p/dWa-Cxyu

The first AI reply can take about a minute while the server wakes up.

The problem

Pet information gets scattered across chats, paper and memory, and general advice often assumes every pet is a dog or a cat.

The solution
Pet profiles with photos, filled in gradually
Health Passport for records and due dates
Care Companion chat that gives species-specific guidance
Pawfect Match chat to help choose a suitable pet
Memories timeline and gallery
Dashboard reminders, training ideas, shelter map searches and store links
How AI is used

Google Gemini (gemini-3.5-flash-lite) runs behind a FastAPI backend, so the API key never reaches the browser. The assistant is instructed to:

ask for the species if it does not know it
avoid diagnoses and medicine doses
check for possible emergencies first and tell the owner to see a vet
Architecture
POST /chat
React + Vite on Vercel
FastAPI on Render
Google Gemini
Firebase Auth and Firestore
Try it in two minutes
Open the live app and sign in.
Add a pet.
Ask the Care Companion a question about that pet.
Run locally

Frontend:

npm install
npm run dev

Backend (add GEMINI_API_KEY=your_key to backend/.env):

cd backend
python -m venv .venv
.venv\Scripts\python -m pip install -r requirements.txt
.venv\Scripts\python -m uvicorn main:app --reload

For production, set VITE_API_URL to the backend URL. To use your own Firebase project, replace the config in src/firebase.ts.

Limitations and next steps
Furrever gives general information and is not a substitute for a vet.
The chat endpoint does not yet require sign-in.
Licence

See LICENSE.
