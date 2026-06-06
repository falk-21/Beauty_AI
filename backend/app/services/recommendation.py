def get_recommendations(face_shape: str, undertone: str, emotion: str) -> dict:
    """
    Generates makeup recommendations based on extracted facial features.
    This acts as the baseline before the RL agent learns personal preferences.
    """
    recommendations = {
        "foundation": "",
        "contouring": "",
        "blush": "",
        "eye_makeup": "",
        "lips": ""
    }

    # Foundation / Undertone logic
    if undertone.lower() == "warm":
        recommendations["foundation"] = "Golden/Yellow base foundation"
        recommendations["blush"] = "Peach, Coral, or Warm Bronze"
        recommendations["lips"] = "Warm Red, Peach, or Coral"
    elif undertone.lower() == "cool":
        recommendations["foundation"] = "Pink/Blue base foundation"
        recommendations["blush"] = "Rosy Pink or Plum"
        recommendations["lips"] = "Berry, Blue-Red, or Mauve"
    else:
        recommendations["foundation"] = "Neutral base foundation"
        recommendations["blush"] = "Muted Rose or Peach"
        recommendations["lips"] = "Nude or Soft Berry"

    # Contouring / Face Shape logic
    if face_shape.lower() == "round":
        recommendations["contouring"] = "Contour along the temples, jawline, and under cheekbones to add definition."
    elif face_shape.lower() == "oval":
        recommendations["contouring"] = "Light contour under cheekbones to enhance natural symmetry."
    elif face_shape.lower() == "heart":
        recommendations["contouring"] = "Contour along the temples and point of chin to soften the upper face."
    else:
        recommendations["contouring"] = "Standard 3-shape contouring (forehead, cheekbones, jawline)."

    # Eye Makeup / Emotion logic (Mood-based styling)
    if emotion in ["happy", "surprise"]:
        recommendations["eye_makeup"] = "Bright, shimmering eyeshadows with a subtle winged liner."
    elif emotion in ["sad", "fear"]:
        recommendations["eye_makeup"] = "Soft, matte neutral tones for a comforting, natural look."
    elif emotion == "angry":
        recommendations["eye_makeup"] = "Smokey eye or sharp graphic liner for a fierce, bold statement."
    else:
        recommendations["eye_makeup"] = "Classic neutral cut-crease or soft glam everyday look."

    return recommendations
