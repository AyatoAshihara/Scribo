"""
Scribo API ルーター
"""

from app.routers.exams import router as exams_router
from app.routers.answers import router as answers_router
from app.routers.scoring import router as scoring_router
from app.routers.modules import router as modules_router
from app.routers.designs import router as designs_router

__all__ = ["exams_router", "answers_router", "scoring_router", "modules_router", "designs_router"]
