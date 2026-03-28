from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from datetime import date, timedelta
import models
from database import get_db
from api.dependencies import get_current_user

router = APIRouter()

@router.get("/")
def get_dashboard_data(current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    # Calculate true streak based on actual workout sessions
    # 1. Get all unique dates the user worked out
    workouts = db.query(models.WorkoutSession.date).filter(
        models.WorkoutSession.user_id == current_user.id
    ).distinct().order_by(models.WorkoutSession.date.desc()).all()
    
    unique_dates = [w[0] for w in workouts]
    
    streak = 0
    today = date.today()
    
    if len(unique_dates) > 0:
        # Check if the streak is still alive (worked out today or yesterday)
        if unique_dates[0] == today or unique_dates[0] == today - timedelta(days=1):
            streak = 1
            # Step backwards
            current_eval_date = unique_dates[0]
            for i in range(1, len(unique_dates)):
                if unique_dates[i] == current_eval_date - timedelta(days=1):
                    streak += 1
                    current_eval_date = unique_dates[i]
                else:
                    break

    # Calculate calories burned
    workouts = db.query(models.WorkoutSession).filter(
        models.WorkoutSession.user_id == current_user.id,
        models.WorkoutSession.date == date.today()
    ).all()
    
    from services.calorie_engine import calculate_session_calories
    profile = db.query(models.UserProfile).filter(models.UserProfile.user_id == current_user.id).first()
    weight = profile.weight if profile else 70.0
    
    total_calories = sum(
        calculate_session_calories(w.exercise_name, w.duration_minutes, weight) for w in workouts
    )

    all_workouts = db.query(models.WorkoutSession).filter(
        models.WorkoutSession.user_id == current_user.id
    ).all()
    active_dates = sorted(list({w.date.isoformat() for w in all_workouts}))
    
    recent_activity = []
    # Sort workouts by ID descending (most recent first) to properly capture latest activity
    sorted_workouts = sorted(all_workouts, key=lambda x: x.id, reverse=True)
    for w in sorted_workouts[:4]:
        recent_activity.append({
            "name": w.exercise_name,
            "time": w.date.isoformat(),
            "score": f"{w.total_reps} Reps"
        })

    return {
        "streak": streak,
        "calories_burned": round(total_calories, 2),
        "total_workouts": len(all_workouts),
        "total_sessions": len(all_workouts),
        "active_dates": active_dates,
        "recent_activity": recent_activity
    }
