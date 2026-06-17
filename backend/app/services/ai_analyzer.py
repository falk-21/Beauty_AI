import cv2
import numpy as np
import base64
import random
import json
from app.core.config import settings

# Try to initialize Gemini API
HAS_GEMINI = False
try:
    if settings.GEMINI_API_KEY:
        from google import genai
        from google.genai import types
        from pydantic import BaseModel
        
        class GeminiFaceAnalysis(BaseModel):
            faceShape: str
            undertone: str
            age: int
            dominantEmotion: str
            features: list[str]
            recommendedStyle: str

        # Initialize the new genai client
        client = genai.Client(api_key=settings.GEMINI_API_KEY)
        HAS_GEMINI = True
        print("Gemini API client initialized successfully. Live analysis is active.")
except Exception as e:
    print(f"Error configuring Gemini API: {e}")

# Try to load ML libraries, fallback to mock if unavailable
HAS_ML = False
try:
    import mediapipe as mp
    from deepface import DeepFace
    
    # Check if Solutions API is available
    if hasattr(mp, "solutions") and hasattr(mp.solutions, "face_mesh"):
        mp_face_mesh = mp.solutions.face_mesh
        face_mesh = mp_face_mesh.FaceMesh(
            static_image_mode=True,
            max_num_faces=1,
            refine_landmarks=True,
            min_detection_confidence=0.5
        )
        HAS_ML = True
    else:
        print("MediaPipe 'solutions' module not found. Running in mock mode.")
except Exception as e:
    print(f"ML libraries could not be fully loaded ({type(e).__name__}: {e}). Running in mock mode.")
    HAS_ML = False

def decode_image(base64_string: str) -> np.ndarray:
    """Decode base64 image string to OpenCV format"""
    try:
        encoded_data = base64_string.split(',')[1] if ',' in base64_string else base64_string
        nparr = np.frombuffer(base64.b64decode(encoded_data), np.uint8)
        img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        return img
    except Exception:
        return None

def analyze_face(base64_image: str) -> dict:
    """
    Analyzes the face using Gemini API if configured.
    Falls back to MediaPipe/DeepFace or mock analysis if unavailable.
    """
    # 1. Try Gemini API first if configured
    if HAS_GEMINI:
        try:
            # Decode the base64 image
            encoded_data = base64_image.split(',')[1] if ',' in base64_image else base64_image
            image_bytes = base64.b64decode(encoded_data)
            
            # Detect MIME type from prefix
            mime_type = "image/jpeg"
            if base64_image.startswith("data:"):
                try:
                    mime_type = base64_image.split(";")[0].split(":")[1]
                except Exception:
                    pass
            
            # Use Types Part for GenAI SDK
            image_part = types.Part.from_bytes(
                data=image_bytes,
                mime_type=mime_type,
            )
            
            prompt = (
                "Analyze the face in this image. You MUST return a JSON object with: "
                "1. 'faceShape': (e.g. Round, Oval, Heart, Square, Diamond) "
                "2. 'undertone': (e.g. Warm, Cool, Neutral) "
                "3. 'age': estimated age as an integer "
                "4. 'dominantEmotion': (e.g. happy, sad, angry, surprised, neutral) "
                "5. 'features': list of 2-3 prominent facial features (e.g. High cheekbones, Symmetrical eyes) "
                "6. 'recommendedStyle': recommended style (e.g. Soft Glam, Bold Confidence, Natural Glow)"
            )
            
            response = client.models.generate_content(
                model='gemini-2.0-flash',  # Use gemini-2.0-flash for optimal speed/quality balance
                contents=[image_part, prompt],
                config=types.GenerateContentConfig(
                    response_mime_type="application/json",
                    response_schema=GeminiFaceAnalysis,
                ),
            )
            
            # Convert response.parsed Pydantic model directly to dict
            result = response.parsed.model_dump()
            print("Successfully completed face analysis using Gemini API.")
            return result
        except Exception as e:
            print(f"Gemini API analysis failed: {e}. Falling back to local analysis.")

    # 2. Fallback to Local ML or Mock analysis
    if not HAS_ML:
        face_shapes = ["Round", "Oval", "Heart", "Square"]
        undertones = ["Warm", "Cool", "Neutral"]
        emotions = ["happy", "neutral", "surprise"]
        
        face_shape = random.choice(face_shapes)
        undertone = random.choice(undertones)
        emotion = random.choice(emotions)
        age = random.randint(22, 35)
        
        return {
            "faceShape": face_shape,
            "undertone": undertone,
            "age": age,
            "dominantEmotion": emotion,
            "features": ["High cheekbones", "Symmetrical structure", "Radiant skin"],
            "recommendedStyle": "Soft Glam" if emotion in ["happy", "neutral"] else "Bold Confidence"
        }

    image = decode_image(base64_image)
    if image is None:
        raise ValueError("Invalid image data")

    try:
        rgb_image = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)
    except Exception as e:
        raise ValueError(f"Could not convert image to RGB: {e}")
    
    # MediaPipe Face Mesh
    landmarks_data = []
    face_shape = "Unknown"
    try:
        results = face_mesh.process(rgb_image)
        if results.multi_face_landmarks:
            for landmark in results.multi_face_landmarks[0].landmark:
                landmarks_data.append({"x": landmark.x, "y": landmark.y, "z": landmark.z})
            
            jaw_width = abs(landmarks_data[234]["x"] - landmarks_data[454]["x"])
            face_length = abs(landmarks_data[10]["y"] - landmarks_data[152]["y"])
            ratio = jaw_width / face_length
            if ratio > 0.9:
                face_shape = "Round"
            elif ratio < 0.7:
                face_shape = "Oval"
            else:
                face_shape = "Heart"
    except Exception as e:
        print(f"MediaPipe processing failed: {e}")

    # DeepFace Analysis
    age = None
    emotion = "neutral"
    try:
        df_results = DeepFace.analyze(rgb_image, actions=['age', 'gender', 'emotion'], enforce_detection=False)
        df_result = df_results[0] if isinstance(df_results, list) else df_results
        age = df_result.get('age')
        emotion = df_result.get('dominant_emotion')
    except Exception as e:
        print(f"DeepFace processing failed: {e}")

    undertone = "Warm"

    return {
        "faceShape": face_shape if face_shape != "Unknown" else "Oval",
        "undertone": undertone,
        "age": age if age else 25,
        "dominantEmotion": emotion,
        "features": ["High cheekbones", "Prominent jawline"],
        "recommendedStyle": "Soft Glam" if emotion in ["happy", "neutral"] else "Bold Confidence"
    }
