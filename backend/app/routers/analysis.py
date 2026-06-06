from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from typing import Dict, Any
from app.services.ai_analyzer import analyze_face
from app.services.recommendation import get_recommendations
from app.services.rl_agent import rl_agent

router = APIRouter()

class ImageUpload(BaseModel):
    image_data: str # base64 encoded image

@router.post("/analyze", response_model=Dict[str, Any])
def analyze_user_face(payload: ImageUpload):
    try:
        # Get base AI analysis
        analysis_result = analyze_face(payload.image_data)
        
        # Get tailored makeup recommendations
        makeup_recs = get_recommendations(
            face_shape=analysis_result["faceShape"],
            undertone=analysis_result["undertone"],
            emotion=analysis_result["dominantEmotion"]
        )
        
        # Get RL adjustments
        rl_insights = rl_agent.get_personalized_adjustment(
            face_shape=analysis_result["faceShape"],
            undertone=analysis_result["undertone"],
            emotion=analysis_result["dominantEmotion"]
        )
        
        analysis_result["detailedRecommendations"] = makeup_recs
        analysis_result["rlInsights"] = rl_insights
        
        return analysis_result
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Internal Server Error: {str(e)}")
        
class FeedbackPayload(BaseModel):
    user_id: int
    face_shape: str
    undertone: str
    emotion: str
    action: str
    reward: float

@router.post("/feedback")
def submit_rl_feedback(payload: FeedbackPayload):
    """Endpoint for the frontend to send reward signals back to the RL Agent"""
    success = rl_agent.update_policy(
        user_id=payload.user_id,
        face_shape=payload.face_shape,
        undertone=payload.undertone,
        emotion=payload.emotion,
        action=payload.action,
        reward=payload.reward
    )
    return {"status": "success", "message": "Policy updated"}
