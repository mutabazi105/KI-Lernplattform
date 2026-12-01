from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routes.auth import router as auth_router
from app.routes.ai import router as ai_router
from app.routes.categories import router as categories_router
from app.routes.questions import router as questions_router
from app.routes.quiz import router as quiz_router


app = FastAPI(
    title="KI Lernplattform API",
    description="Backend API for the AI-powered learning platform (Team BHB).",
    version="1.0.0"
)

# CORS configuration for React Frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register application routes
app.include_router(auth_router, prefix="/api/auth", tags=["Authentication"])
app.include_router(ai_router, prefix="/api/ai", tags=["AI Feedback"])

app.include_router(
    categories_router,
    prefix="/api/categories",
    tags=["Categories"]
)

app.include_router(
    questions_router,
    prefix="/api/questions",
    tags=["Questions"]
)

app.include_router(
    quiz_router,
    prefix="/api/quiz",
    tags=["Quiz"]
)

@app.get("/", tags=["Health Check"])
def root():
    return {
        "status": "online",
        "message": "KI Lernplattform API läuft erfolgreich."
    }