"""
API health check endpoint.
"""

from fastapi import APIRouter

from app.config import get_settings

router = APIRouter()
settings = get_settings()


@router.get("/health", operation_id="api_health_check")
async def health_check():
    """Health check endpoint for API-only usage."""
    return {"status": "healthy", "app": settings.app_name}
