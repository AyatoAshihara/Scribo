import pytest
from unittest.mock import MagicMock, patch
from app.routers.answers import submit_answer, get_answer, AnswerSubmission, AnswerResponse, AnswerDetail
from fastapi import HTTPException

@pytest.mark.asyncio
async def test_submit_answer_draft():
    # Mock submission_table
    with patch("app.routers.answers.submission_table") as mock_table:
        submission = AnswerSubmission(
            exam_type="IS",
            problem_id="YEAR#2024SPRING#ESSAY#Q1",
            answers={"設問ア": "test", "設問イ": "test", "設問ウ": "test"},
            status="draft"
        )
        
        response = await submit_answer(submission)
        
        assert response.message == "回答を下書き保存しました"
        assert response.submission_id is not None
        
        # Verify put_item was called
        mock_table.put_item.assert_called_once()
        call_args = mock_table.put_item.call_args[1]["Item"]
        assert call_args["status"] == "draft"
        assert call_args["submission_id"] == response.submission_id

@pytest.mark.asyncio
async def test_submit_answer_submitted():
    with patch("app.routers.answers.submission_table") as mock_table:
        submission = AnswerSubmission(
            exam_type="IS",
            problem_id="YEAR#2024SPRING#ESSAY#Q1",
            answers={"設問ア": "test", "設問イ": "test", "設問ウ": "test"},
            status="submitted"
        )
        
        response = await submit_answer(submission)
        
        assert response.message == "回答を提出しました"
        
        mock_table.put_item.assert_called_once()
        call_args = mock_table.put_item.call_args[1]["Item"]
        assert call_args["status"] == "submitted"

@pytest.mark.asyncio
async def test_get_answer_found():
    with patch("app.routers.answers.submission_table") as mock_table:
        mock_table.get_item.return_value = {
            "Item": {
                "submission_id": "123",
                "exam_type": "IS",
                "problem_id": "YEAR#2024SPRING#ESSAY#Q1",
                "answers": {"設問ア": "test", "設問イ": "test", "設問ウ": "test"},
                "status": "draft",
                "submitted_at": "2024-01-01T00:00:00Z"
            }
        }
        
        response = await get_answer("123")
        
        assert response.submission_id == "123"
        assert response.status == "draft"

@pytest.mark.asyncio
async def test_get_answer_not_found():
    with patch("app.routers.answers.submission_table") as mock_table:
        mock_table.get_item.return_value = {}
        
        with pytest.raises(HTTPException) as excinfo:
            await get_answer("999")
        
        assert excinfo.value.status_code == 404
