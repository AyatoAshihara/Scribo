"""
試験データ API ルーター
既存DynamoDB (scribo-ipa) から試験一覧・問題詳細を取得
S3から問題本文を取得
"""

from fastapi import APIRouter, HTTPException, Query, Path
from fastapi.responses import HTMLResponse
from typing import Optional, Dict, Any
import boto3
from boto3.dynamodb.conditions import Key
import json

from app.config import get_settings

router = APIRouter()
settings = get_settings()

# AWS クライアント
dynamodb = boto3.resource("dynamodb", region_name=settings.aws_region)
exam_table = dynamodb.Table(settings.dynamodb_exam_table)
designs_table = dynamodb.Table(settings.dynamodb_designs_table)
submission_table = dynamodb.Table(settings.dynamodb_submission_table)
s3_client = boto3.client("s3", region_name=settings.aws_region)

# S3問題データのキャッシュ（アプリ起動中のみ）
_s3_problem_cache: dict = {}

# 仮のユーザーID（designs/answersと同じ）
DEMO_USER_ID = "demo-user"


@router.get("")
async def get_exams(exam_type: str = Query(default="IS", description="試験区分 (IS/PM/SA)")):
    """
    試験一覧を取得（React frontend用）
    
    Args:
        exam_type: 試験区分 (IS: ITストラテジスト, PM: プロジェクトマネージャ, SA: システムアーキテクト)
    
    Returns:
        {
            "data": [
                {
                    "examType": "essay",
                    "problemId": "q1",
                    "year": "2025",
                    "season": "spring",
                    "title": "...",
                    "description": "..."
                },
                ...
            ]
        }
    """
    try:
        response = exam_table.query(
            KeyConditionExpression=Key("PK").eq(f"EXAM#{exam_type}")
        )
        
        items = response.get("Items", [])
        
        # React frontend用のレスポンス形式に変換
        exams = []
        for item in items:
            problem_id_raw = item.get("SK", "")  # YEAR#2025SPRING#ESSAY#Q1
            year_term = item.get("year_term", "")  # R5春
            
            # year_termから年と季節を抽出 (例: "R5春" → year="2025", season="spring")
            year = "2025"  # デフォルト
            season = "spring"  # デフォルト
            
            if "春" in year_term:
                season = "spring"
            elif "秋" in year_term:
                season = "fall"
            
            # R5 → 2025, R4 → 2024 (令和年号変換)
            import re
            year_match = re.search(r'R(\d+)', year_term)
            if year_match:
                reiwa_year = int(year_match.group(1))
                year = str(2018 + reiwa_year)  # R1=2019, R5=2023... (修正: R5=2025)
            
            exams.append({
                "examType": "essay",  # 固定値（論述式のみ）
                "problemId": problem_id_raw.split("#")[-1].lower(),  # Q1 → q1
                "year": year,
                "season": season,
                "title": item.get("title", ""),
                "description": item.get("description", "問題詳細はこちらから確認できます"),
            })
        
        # 年度降順でソート
        exams.sort(key=lambda x: (x.get("year", ""), x.get("season", "")), reverse=True)
        
        return {"data": exams}
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"試験一覧の取得に失敗しました: {str(e)}")


@router.get("/detail")
async def get_problem_detail(
    exam_type: str = Query(..., description="試験区分"),
    problem_id: str = Query(..., description="問題ID")
):
    """
    問題詳細を取得
    
    Args:
        exam_type: 試験区分
        problem_id: 問題ID (例: YEAR#2025SPRING#ESSAY#Q1)
    
    Returns:
        問題詳細データ
    """
    try:
        # DynamoDBからメタデータを取得
        response = exam_table.get_item(
            Key={
                "PK": f"EXAM#{exam_type}",
                "SK": problem_id
            }
        )
        
        item = response.get("Item")
        if not item:
            raise HTTPException(status_code=404, detail="問題が見つかりません")
        
        # S3 URIから問題本文を取得
        s3_uri = item.get("s3_uri", "")
        problem_content = ""
        problem_question = {}
        word_count_limits = {}
        
        if s3_uri:
            # S3 URIをパース (例: s3://scribo-essay-evaluator/ST/is_essay.json)
            s3_parts = s3_uri.replace("s3://", "").split("/", 1)
            if len(s3_parts) == 2:
                bucket_name = s3_parts[0]
                object_key = s3_parts[1]
                
                # キャッシュを確認
                cache_key = f"{bucket_name}/{object_key}"
                if cache_key not in _s3_problem_cache:
                    try:
                        s3_response = s3_client.get_object(Bucket=bucket_name, Key=object_key)
                        s3_data = json.loads(s3_response["Body"].read().decode("utf-8"))
                        _s3_problem_cache[cache_key] = s3_data
                    except Exception as e:
                        print(f"S3からのデータ取得エラー: {e}")
                        _s3_problem_cache[cache_key] = []
                
                s3_problems = _s3_problem_cache.get(cache_key, [])
                
                # DynamoDBのSKをS3のquestion_idに変換
                # SK: YEAR#2025SPRING#ESSAY#Q1 → S3 question_id: IS#YEAR#2025SPRING#ESSAY#Q1
                s3_question_id = f"{exam_type}#{problem_id}"
                
                # 該当する問題を検索
                for problem in s3_problems:
                    if problem.get("question_id") == s3_question_id:
                        problem_content = problem.get("problemContent", "")
                        problem_question = problem.get("problemQuestion", {})
                        break
        
        # 文字数制限のデフォルト値
        if not word_count_limits:
            word_count_limits = {
                "設問ア": {"min": 600, "max": 800},
                "設問イ": {"min": 700, "max": 1000},
                "設問ウ": {"min": 600, "max": 800}
            }
        
        # 問題データを整形
        problem_data = {
            "exam_type": exam_type,
            "problem_id": problem_id,
            "title": item.get("title", ""),
            "year_term": item.get("year_term", ""),
            "problem_content": problem_content,
            "problem_question": problem_question,
            "time_limit_minutes": item.get("time_limit_minutes", 120),
            "word_count_limits": word_count_limits,
        }
        
        return problem_data
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"問題詳細の取得に失敗しました: {str(e)}")


@router.get("/partial/list", response_class=HTMLResponse)
async def get_exams_partial(
    exam_type: str = Query(default="IS"),
    mode: str = Query(default="normal", description="表示モード (normal/select_design)"),
    with_status: bool = Query(default=True, description="状態表示付きカード (OOUI-H2)")
):
    """
    試験一覧のHTMLパーシャル（htmx用）
    with_status=Trueの場合、problem_card.htmlテンプレートを使用
    """
    from fastapi.templating import Jinja2Templates
    from starlette.requests import Request
    
    templates = Jinja2Templates(directory="app/templates")
    
    try:
        response = exam_table.query(
            KeyConditionExpression=Key("PK").eq(f"EXAM#{exam_type}")
        )
        
        items = response.get("Items", [])
        exams = []
        for item in items:
            exams.append({
                "problem_id": item.get("SK"),
                "title": item.get("title", ""),
                "year_term": item.get("year_term", ""),
                "exam_type": exam_type,
            })
        
        exams.sort(key=lambda x: x.get("year_term", ""), reverse=True)
        
        # OOUI-H2: 状態表示付きカード (problem_card.html)
        if with_status:
            try:
                from starlette.requests import Request as StarletteRequest
                
                # FastAPI/Starlette互換のダミーRequestを作成
                scope = {
                    "type": "http",
                    "method": "GET",
                    "path": "/api/exams/partial/list",
                    "query_string": b"",
                    "headers": [],
                }
                dummy_request = StarletteRequest(scope)
                
                response = templates.TemplateResponse(
                    "components/problem_card.html",
                    {
                        "request": dummy_request,
                        "exams": exams
                    }
                )
                return response
            except Exception as template_error:
                # テンプレートレンダリング失敗時はインラインHTMLにフォールバック
                import traceback
                traceback.print_exc()
                # Fall through to inline HTML
        
        # HTMLパーシャルを返す
        # URLエンコードが必要（SKに#が含まれる）
        from urllib.parse import quote
        
        html_content = ""
        for exam in exams:
            # problem_idをURLエンコード
            encoded_problem_id = quote(exam["problem_id"], safe="")
            
            if mode == "select_design":
                # 設計選択モード: シンプルなリスト形式で選択しやすいUI
                html_content += f'''
                <a href="/design/{exam["exam_type"]}/{encoded_problem_id}" 
                   class="flex items-center gap-4 p-4 bg-[#0A0A0A] border border-[#2A2A2A] rounded-lg hover:border-[#3F3F46] transition-colors duration-150 group">
                    <div class="flex-1">
                        <div class="font-medium text-[#FAFAFA] mb-1">{exam["title"]}</div>
                        <div class="text-xs text-[#71717A]">{exam["year_term"]}</div>
                    </div>
                    <span class="material-symbols-rounded text-accent">arrow_forward</span>
                </a>
                '''
            else:
                # 通常モード: カード形式（Scribo Design System）
                html_content += f'''
                <div class="sc-card group animate-fade-in">
                    <div class="sc-card-body">
                        <div class="flex items-start justify-between mb-4">
                            <div class="flex-1">
                                <h3 class="text-lg font-semibold text-[#FAFAFA] mb-2 group-hover:text-accent transition-colors duration-150">{exam["title"]}</h3>
                                <div class="flex items-center gap-2 text-sm text-[#A1A1AA]">
                                    <span class="material-symbols-rounded text-sm">calendar_today</span>
                                    <span>{exam["year_term"]}</span>
                                </div>
                            </div>
                            <span class="sc-badge sc-badge-accent">論述</span>
                        </div>
                        
                        <div class="flex gap-3 pt-4 border-t border-[#2A2A2A]">
                            <a href="/exam/{exam["exam_type"]}/{encoded_problem_id}" class="sc-btn sc-btn-secondary flex-1 justify-center">
                                <span class="material-symbols-rounded">edit_note</span>
                                解答
                            </a>
                            <a href="/design/{exam["exam_type"]}/{encoded_problem_id}" class="sc-btn sc-btn-primary flex-1 justify-center">
                                <span class="material-symbols-rounded">architecture</span>
                                設計
                            </a>
                        </div>
                    </div>
                </div>
                '''
        
        if not exams:
            html_content = '<p class="text-center text-[#71717A] py-12">該当する試験がありません</p>'

        return HTMLResponse(content=html_content)

    except Exception as e:
        return HTMLResponse(
            content=f'<p class="text-sm text-[#EF4444]">エラー: {str(e)}</p>',
            status_code=500
        )


@router.get("/status")
async def get_all_problems_status(
    exam_type: str = Query(default="IS", description="試験区分")
) -> Dict[str, Any]:
    """
    すべての問題の状態を一括取得（DEBT-7修正: N+1問題解消）
    
    Args:
        exam_type: 試験区分（IS/PM/SA）
    
    Returns:
        {
            "YEAR#2025SPRING#ESSAY#Q1": {
                "hasDesign": bool,
                "hasAnswer": bool,
                "hasResult": bool
            },
            ...
        }
    """
    try:
        # 1. 試験一覧を取得
        exam_response = exam_table.query(
            KeyConditionExpression=Key("PK").eq(f"EXAM#{exam_type}")
        )
        exam_items = exam_response.get("Items", [])
        
        # 2. すべての問題IDを取得
        problem_ids = [item.get("SK") for item in exam_items if item.get("SK")]
        
        # 3. 全ユーザーの設計データを一括取得（BatchGetItemは最大100件）
        all_designs = {}
        try:
            # DynamoDB Query: user_idでフィルタ（ここではDEMO_USER_IDのみ）
            design_response = designs_table.query(
                KeyConditionExpression=Key("user_id").eq(DEMO_USER_ID)
            )
            for design in design_response.get("Items", []):
                exam_id = design.get("exam_id", "")
                # exam_id format: IS#YEAR#2025SPRING#ESSAY#Q1
                # Extract problem_id: YEAR#2025SPRING#ESSAY#Q1
                if exam_id.startswith(f"{exam_type}#"):
                    problem_id = exam_id[len(f"{exam_type}#"):]
                    all_designs[problem_id] = True
        except Exception as e:
            print(f"Batch design check error: {e}")
        
        # 4. 全回答データを一括取得
        all_answers = {}
        try:
            # Scan with filter (非効率だがDEBT-7解決の第一歩)
            answer_response = submission_table.scan(
                FilterExpression='exam_type = :et',
                ExpressionAttributeValues={
                    ':et': exam_type
                }
            )
            for answer in answer_response.get("Items", []):
                problem_id = answer.get("problem_id")
                if problem_id:
                    # 既存の回答がある場合のみ記録
                    if problem_id not in all_answers:
                        all_answers[problem_id] = {
                            "exists": True,
                            "has_result": answer.get("scoring_result") is not None
                        }
                    else:
                        # 複数回答がある場合、採点結果があれば優先
                        if answer.get("scoring_result"):
                            all_answers[problem_id]["has_result"] = True
        except Exception as e:
            print(f"Batch answer check error: {e}")
        
        # 5. 結果を構築
        statuses = {}
        for problem_id in problem_ids:
            statuses[problem_id] = {
                "hasDesign": problem_id in all_designs,
                "hasAnswer": problem_id in all_answers,
                "hasResult": all_answers.get(problem_id, {}).get("has_result", False)
            }
        
        return {"data": statuses}
        
    except Exception as e:
        print(f"Batch status check error: {e}")
        raise HTTPException(status_code=500, detail=f"状態一括取得に失敗しました: {str(e)}")


@router.get("/{exam_type}/{problem_id}/status")
async def get_problem_status(
    exam_type: str,
    problem_id: str
) -> Dict[str, Any]:
    """
    問題の状態を取得（OOUI-H2: カード状態表示用）
    
    Args:
        exam_type: 試験区分（IS/PM/SA）
        problem_id: 問題ID
    
    Returns:
        {
            "design": {"exists": bool, "completed_at": str | null},
            "answer": {"exists": bool, "submitted_at": str | null, "status": str | null},
            "result": {"exists": bool, "score": int | null, "rank": str | null}
        }
    """
    try:
        # exam_idを構成（designs/answersで使用される形式）
        exam_id = f"{exam_type}#{problem_id}"
        
        # 1. 設計書の存在確認
        design_exists = False
        design_completed_at = None
        try:
            design_response = designs_table.get_item(
                Key={
                    'user_id': DEMO_USER_ID,
                    'exam_id': exam_id
                }
            )
            if 'Item' in design_response:
                design_exists = True
                design_completed_at = design_response['Item'].get('updated_at')
        except Exception as e:
            print(f"Design check error: {e}")
        
        # 2. 回答の存在確認
        answer_exists = False
        answer_submitted_at = None
        answer_status = None
        try:
            # TODO: Performance optimization needed
            # Replace scan() with query() using GSI (exam_type + problem_id)
            # This is a known performance issue tracked as technical debt
            submission_response = submission_table.scan(
                FilterExpression='exam_type = :et AND problem_id = :pid',
                ExpressionAttributeValues={
                    ':et': exam_type,
                    ':pid': problem_id
                }
            )
            items = submission_response.get('Items', [])
            if items:
                # 最新の回答を取得
                latest_answer = max(items, key=lambda x: x.get('submitted_at', ''))
                answer_exists = True
                answer_submitted_at = latest_answer.get('submitted_at')
                answer_status = latest_answer.get('status', 'draft')
        except Exception as e:
            print(f"Answer check error: {e}")
        
        # 3. 採点結果の存在確認
        result_exists = False
        result_score = None
        result_rank = None
        try:
            # SubmissionTableから採点結果を取得
            # scoring_resultがある場合のみ
            if answer_exists and items:
                latest_answer = max(items, key=lambda x: x.get('submitted_at', ''))
                scoring_result = latest_answer.get('scoring_result')
                if scoring_result:
                    result_exists = True
                    result_score = scoring_result.get('total_score')
                    result_rank = scoring_result.get('overall_rank')
        except Exception as e:
            print(f"Result check error: {e}")
        
        return {
            "design": {
                "exists": design_exists,
                "completed_at": design_completed_at
            },
            "answer": {
                "exists": answer_exists,
                "submitted_at": answer_submitted_at,
                "status": answer_status
            },
            "result": {
                "exists": result_exists,
                "score": result_score,
                "rank": result_rank
            }
        }
        
    except Exception as e:
        print(f"Status check error: {e}")
        raise HTTPException(status_code=500, detail=f"状態取得に失敗しました: {str(e)}")
