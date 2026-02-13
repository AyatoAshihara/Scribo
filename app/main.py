"""
Scribo - IPA午後Ⅱ論述式試験 学習支援アプリケーション
FastAPI + htmx + Jinja2 構成

メインエントリーポイント
"""

from fastapi import FastAPI, Request
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates
from fastapi.responses import HTMLResponse, JSONResponse
from starlette.middleware.base import BaseHTTPMiddleware
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded

from app.config import get_settings
from app.routers import exams, answers, scoring, modules, designs, interview
from app.routers.api import health as api_health

settings = get_settings()


class UTF8JSONResponse(JSONResponse):
    """Ensure JSON responses include UTF-8 charset for consistent clients."""

    media_type = "application/json; charset=utf-8"

# レート制限設定
limiter = Limiter(key_func=get_remote_address)


# =============================================================================
# セキュリティヘッダーミドルウェア
# =============================================================================
class SecurityHeadersMiddleware(BaseHTTPMiddleware):
    """XSS、クリックジャッキング等を防ぐセキュリティヘッダーを追加"""
    
    async def dispatch(self, request: Request, call_next):
        response = await call_next(request)
        # XSS対策
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["X-Frame-Options"] = "DENY"
        response.headers["X-XSS-Protection"] = "1; mode=block"
        # リファラー情報漏洩防止
        response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
        # CSP（CDNからのスクリプト読み込みを許可）
        response.headers["Content-Security-Policy"] = (
            "default-src 'self'; "
            "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://cdn.jsdelivr.net https://cdn.tailwindcss.com https://unpkg.com; "
            "style-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net https://fonts.googleapis.com; "
            "font-src 'self' https://fonts.gstatic.com; "
            "img-src 'self' data:; "
            "connect-src 'self' https://cdn.jsdelivr.net;"
        )
        return response

# FastAPIアプリケーション初期化
app = FastAPI(
    title=settings.app_name,
    description=settings.app_description,
    version="2.0.0",
    default_response_class=UTF8JSONResponse,
)

# レート制限ハンドラー登録
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

# セキュリティヘッダーミドルウェア追加
app.add_middleware(SecurityHeadersMiddleware)

# 静的ファイル（CSS, JS）
app.mount("/static", StaticFiles(directory="app/static"), name="static")

# Jinja2テンプレート
templates = Jinja2Templates(directory="app/templates")

# Jinja2カスタムフィルタ追加
from urllib.parse import quote
templates.env.filters['urlencode'] = quote

# ルーター登録
app.include_router(exams.router, prefix="/api/exams", tags=["exams"])
app.include_router(answers.router, prefix="/api/answers", tags=["answers"])
app.include_router(scoring.router, prefix="/api/scoring", tags=["scoring"])
app.include_router(modules.router, prefix="/api/modules", tags=["modules"])
app.include_router(designs.router, prefix="/api/designs", tags=["designs"])
app.include_router(interview.router, prefix="/api/interview", tags=["interview"])
app.include_router(api_health.router, prefix="/api", tags=["health"])


# =============================================================================
# ページルート（HTMLを返す）
# =============================================================================

@app.get("/", response_class=HTMLResponse)
async def index(request: Request):
    """トップページ - 試験一覧"""
    return templates.TemplateResponse(
        "pages/index.html",
        {"request": request, "title": "試験一覧"}
    )


@app.get("/exam/{exam_type}/{problem_id:path}", response_class=HTMLResponse)
async def problem_page(request: Request, exam_type: str, problem_id: str):
    """問題閲覧・回答ページ"""
    # URLエンコードされたproblem_idをデコード
    from urllib.parse import unquote
    decoded_problem_id = unquote(problem_id)
    
    return templates.TemplateResponse(
        "pages/problem.html",
        {
            "request": request,
            "title": "問題",
            "exam_type": exam_type,
            "problem_id": decoded_problem_id,
        }
    )


@app.get("/result/{submission_id}", response_class=HTMLResponse)
async def result_page(request: Request, submission_id: str):
    """採点結果ページ"""
    return templates.TemplateResponse(
        "pages/result.html",
        {
            "request": request,
            "title": "採点結果",
            "submission_id": submission_id,
        }
    )


@app.get("/modules", response_class=HTMLResponse)
async def modules_page(request: Request):
    """準備モジュール管理ページ"""
    return templates.TemplateResponse(
        "pages/modules.html",
        {"request": request, "title": "準備モジュール (Assets)"}
    )


@app.get("/designs", response_class=HTMLResponse)
async def designs_list_page(request: Request):
    """設計図一覧ページ"""
    return templates.TemplateResponse(
        "pages/design_list.html",
        {"request": request, "title": "論文設計一覧"}
    )


@app.get("/design/{exam_type}/{problem_id:path}", response_class=HTMLResponse)
async def design_page(request: Request, exam_type: str, problem_id: str):
    """論文設計ウィザードページ"""
    from urllib.parse import unquote
    decoded_problem_id = unquote(problem_id)
    
    return templates.TemplateResponse(
        "pages/design_wizard.html",
        {
            "request": request,
            "title": "論文設計",
            "exam_type": exam_type,
            "problem_id": decoded_problem_id,
        }
    )


@app.get("/health")
async def health_check():
    """ヘルスチェックエンドポイント（ALB用）"""
    return {"status": "healthy", "app": settings.app_name}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="127.0.0.1", port=8000)
