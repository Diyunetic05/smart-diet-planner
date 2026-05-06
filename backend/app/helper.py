import json
import logging
from . import schemas
from . import configs
from google import genai

logger = logging.getLogger(__name__)


def clean_json(text: str) -> dict:
    content = text.replace("```json", "").replace("```", "")
    return json.loads(content)


def calculate_bmi_index(height, weight, age):
    bmi = weight / (height**2)
    bmi = weight / (height**2)
    if bmi < 18.5:
        return "Underweight"
    elif bmi < 25:
        return "Normal weight"
    elif bmi < 30:
        return "Overweight"
    elif bmi < 35:
        return "Obesity Class I"
    elif bmi < 40:
        return "Obesity Class II"
    else:
        return "Obesity Class III (Extreme Obesity)"


async def diet_plan(details: schemas.DietRequest):
    logger.info(f"Generating diet plan for: {details.week}")
    bmi = calculate_bmi_index(details.height, details.weight, details.age)
    client = genai.Client(api_key=configs.GOOGLE_API_KEY)
    prompt = (
        f"Generate a {details.week.title()} diet plan in JSON format for a person with the following details:\n"
        f"Age: {details.age}\n"
        f"Gender: {details.gender}\n"
        f"BMI Status: {bmi}\n"
    )
    if details.preferences:
        prompt += f"Preferences: {str(details.preferences)}\n"
    if details.diseases:
        prompt += f"Diseases: {details.diseases}\n"
    if getattr(details, "goal", ""):
        prompt += f"Goal: {details.goal}\n"
    if getattr(details, "activity_level", ""):
        prompt += f"Activity Level: {details.activity_level}\n"
    prompt += (
        "Return only JSON matching this schema: ["
        " {'type': 'breakfast', 'meals': ["
        "   {'name': str, 'veg': bool, 'ingredients': str, "
        "    'nutrition': {'calories': float, 'protein': float, 'carbs': float, 'fat': float, 'sugar': float}"
        "   }"
        " ]}, "
        " {'type': 'lunch', 'meals': [ {...} ]}, {'type': 'dinner', 'meals': [ {...} ]}"
        "]"
        "\nEach meal must include nutritional information: calories, protein (g), carbs (g), fat (g), and sugar (g)."
        "\nGive at least three meals per type."
    )
    try:
        logger.info(f"Calling Google Gemini API with prompt length: {len(prompt)}")
        response = client.models.generate_content(
            model="gemini-2.5-flash", contents=prompt
        )

        logger.info(f"API response received: {bool(response.text)}")
        if response.text:
            logger.info(f"Response text length: {len(response.text)}")
            logger.info(f"Response text preview: {response.text[:500]}")
            plan_details = clean_json(response.text)
            logger.info(f"Parsed plan details type: {type(plan_details)}")
            logger.info(f"Parsed plan details length: {len(plan_details) if isinstance(plan_details, (list, dict)) else 'N/A'}")
        else:
            logger.warning("No response text from API")
            plan_details = []
        return plan_details
    except json.JSONDecodeError as e:
        logger.error(f"JSON parsing error: {e}")
        logger.error(f"Response text was: {response.text if response else 'No response'}")
        return []
    except Exception as e:
        logger.error(f"Error generating diet plan: {e}")
        msg = str(e)
        # Detect quota / rate limit / resource exhausted errors and provide a local fallback
        if getattr(e, "status_code", None) in (429, 503) or "RESOURCE_EXHAUSTED" in msg or "rate-limit" in msg.lower() or "quota" in msg.lower():
            logger.warning("Detected quota/rate limit error from model API; returning fallback sample plan.")
            sample_plan = [
                {
                    "type": "breakfast",
                    "meals": [
                        {"name": "Oatmeal with Fruits", "veg": True, "ingredients": "Oats, milk, banana, berries", "nutrition": {"calories": 320, "protein": 8, "carbs": 55, "fat": 6, "sugar": 12}},
                        {"name": "Greek Yogurt Parfait", "veg": True, "ingredients": "Greek yogurt, granola, honey", "nutrition": {"calories": 280, "protein": 15, "carbs": 35, "fat": 7, "sugar": 14}},
                        {"name": "Scrambled Eggs", "veg": False, "ingredients": "Eggs, spinach, olive oil", "nutrition": {"calories": 220, "protein": 14, "carbs": 2, "fat": 16, "sugar": 1}}
                    ]
                },
                {
                    "type": "lunch",
                    "meals": [
                        {"name": "Grilled Chicken Salad", "veg": False, "ingredients": "Chicken, mixed greens, vinaigrette", "nutrition": {"calories": 420, "protein": 35, "carbs": 20, "fat": 18, "sugar": 6}},
                        {"name": "Quinoa Bowl", "veg": True, "ingredients": "Quinoa, chickpeas, veggies", "nutrition": {"calories": 450, "protein": 16, "carbs": 60, "fat": 12, "sugar": 5}},
                        {"name": "Turkey Sandwich", "veg": False, "ingredients": "Turkey, whole grain bread, lettuce", "nutrition": {"calories": 390, "protein": 28, "carbs": 40, "fat": 10, "sugar": 4}}
                    ]
                },
                {
                    "type": "dinner",
                    "meals": [
                        {"name": "Baked Salmon", "veg": False, "ingredients": "Salmon, lemon, asparagus", "nutrition": {"calories": 480, "protein": 35, "carbs": 5, "fat": 34, "sugar": 1}},
                        {"name": "Vegetable Stir Fry", "veg": True, "ingredients": "Mixed vegetables, tofu, soy sauce", "nutrition": {"calories": 360, "protein": 18, "carbs": 45, "fat": 10, "sugar": 7}},
                        {"name": "Lentil Soup", "veg": True, "ingredients": "Lentils, tomatoes, spices", "nutrition": {"calories": 310, "protein": 20, "carbs": 40, "fat": 4, "sugar": 3}}
                    ]
                }
            ]
            return sample_plan
        # Other errors: return structured error
        if getattr(e, "status_code", None) == 503:
            return {"error": "The model is overloaded. Please try again later."}
        else:
            return {"error": msg}
