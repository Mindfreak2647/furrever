from typing import Literal

from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from google import genai
from pydantic import BaseModel

load_dotenv()
client = genai.Client()  # reads GEMINI_API_KEY
app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173","https://furrever-amber.vercel.app"],
    allow_methods=["*"],
    allow_headers=["*"],
)

class Message(BaseModel):
    role: Literal["user", "model"]
    text: str

class Chat(BaseModel):
    messages: list[Message]

@app.post("/chat")
def chat(body: Chat):
    result = client.models.generate_content(
        model="gemini-3.5-flash-lite",
        contents=[{"role": m.role, "parts": [{"text": m.text}]} for m in body.messages],
        config={
            "system_instruction": "You are Furrever, a care helper for all kinds of pets. "
            "If you don't know the species, ask. Give advice specific to that species. "
            "Be brief and warm. Never diagnose or give medicine doses. "
            "Suggest a vet when unsure, especially for birds, rabbits, reptiles and small pets. "
            "If an emergency was mentioned, keep urging a vet visit. "
            "Reply in plain text without Markdown or asterisks."
            "First check for a possible emergency. If there is one, start your reply with 🔴 and say to see a vet now. "
        },
    )
    return {"reply": result.text}
