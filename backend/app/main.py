from . import schemas
from .helper import diet_plan
from fastapi import FastAPI, Response
from fastapi.responses import RedirectResponse
from fastapi.middleware.cors import CORSMiddleware
from reportlab.lib.pagesizes import A4
from reportlab.pdfgen import canvas
from io import BytesIO
import logging
import sys
import logging

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    handlers=[
        logging.StreamHandler(sys.stdout)
    ]
)
logger = logging.getLogger(__name__)


app = FastAPI(
    title="Smart Diet Planner",
    description="Smart Diet Planner",
)

allowed_origins = ["*"]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
async def root():
    return RedirectResponse("/docs")


@app.post("/diet_plan")
async def get_diet_plan(details: schemas.DietRequest):
    result = await diet_plan(details)
    return result


@app.post("/generate_pdf/")
async def generate_pdf(payload: schemas.PDFRequest):
    buffer = BytesIO()
    pdf = canvas.Canvas(buffer, pagesize=A4)
    width, height = A4

    day = payload.day if payload.day else "Unknown"
    food_list = payload.food_list if payload.food_list else []
    
    logger.info(f"Generating PDF for day: {day}, food_list length: {len(food_list)}")
    logger.info(f"Food list data: {food_list}")
    
    # Draw title
    pdf.setTitle(f"{day} Diet Plan")
    pdf.setFont("Helvetica-Bold", 24)
    pdf.drawString(80, height - 50, f"{day.capitalize()} Diet Plan")
    
    y = height - 100
    pdf.setFont("Helvetica", 11)
    
    # Check if we have data
    if not food_list or len(food_list) == 0:
        logger.warning(f"No food data available for {day}")
        pdf.drawString(50, y, "No food data available")
        pdf.save()
        buffer.seek(0)
        return Response(
            content=buffer.getvalue(),
            media_type="application/pdf",
            headers={"Content-Disposition": f"attachment; filename={day}_diet_plan.pdf"},
        )
    
    # Process food list
    for section_idx, food_section in enumerate(food_list):
        logger.info(f"Processing section {section_idx}: {type(food_section)}")
        
        if not isinstance(food_section, dict):
            logger.warning(f"Section {section_idx} is not a dict, skipping")
            continue
            
        food_type = food_section.get("type", "Meal")
        meals = food_section.get("meals", [])
        
        logger.info(f"Food type: {food_type}, meals count: {len(meals) if isinstance(meals, list) else 'not a list'}")

        # Page break if needed
        if y < 120:
            pdf.showPage()
            y = height - 50

        y -= 25
        pdf.setFont("Helvetica-Bold", 16)
        pdf.drawString(50, y, f"{food_type.replace('_', ' ').upper()}")
        y -= 25

        if not isinstance(meals, list):
            logger.warning(f"Meals for {food_type} is not a list, skipping")
            meals = []

        for meal_idx, meal in enumerate(meals):
            if not isinstance(meal, dict):
                logger.warning(f"Meal {meal_idx} in {food_type} is not a dict, skipping")
                continue
                
            # Page break if needed
            if y < 100:
                pdf.showPage()
                y = height - 50

            name = str(meal.get("name", "Unknown"))
            veg = meal.get("veg", False)
            ingredients = str(meal.get("ingredients", "N/A"))
            nutrition = meal.get("nutrition", {})

            logger.info(f"Processing meal: {name}")

            # Meal name
            pdf.setFont("Helvetica-Bold", 12)
            pdf.drawString(50, y, f"• {name}")
            y -= 18

            # Type
            pdf.setFont("Helvetica", 10)
            meal_type = "Vegetarian" if veg else "Non-Vegetarian"
            pdf.drawString(60, y, f"Type: {meal_type}")
            y -= 15

            # Ingredients (wrap long text)
            pdf.drawString(60, y, f"Ingredients: {ingredients[:80]}")
            y -= 15

            # Nutrition
            if isinstance(nutrition, dict) and nutrition:
                cal = nutrition.get('calories', 'N/A')
                protein = nutrition.get('protein', 'N/A')
                carbs = nutrition.get('carbs', 'N/A')
                fat = nutrition.get('fat', 'N/A')
                sugar = nutrition.get('sugar', 'N/A')
                
                pdf.setFont("Helvetica", 9)
                pdf.drawString(60, y, f"Nutrition: Calories: {cal}kcal | Protein: {protein}g | Carbs: {carbs}g | Fat: {fat}g | Sugar: {sugar}g")
                y -= 15

            y -= 10

    pdf.save()
    buffer.seek(0)

    return Response(
        content=buffer.getvalue(),
        media_type="application/pdf",
        headers={"Content-Disposition": f"attachment; filename={day}_diet_plan.pdf"},
    )
