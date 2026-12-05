from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.schemas import (
    StudentRegister,
    StudentLogin,
    StudentProfileUpdate,
    StudentProfileResponse
)
from app.services.student_service import (
    register_student,
    login_student,
    get_student_profile,
    update_student_profile
)

router = APIRouter(
    prefix="/student",
    tags=["Student"]
)


@router.post("/register")
def register(student: StudentRegister, db: Session = Depends(get_db)):

    result = register_student(db, student)

    if result is None:
        raise HTTPException(
            status_code=400,
            detail="Email already registered"
        )

    return {
        "message": "Student Registered Successfully"
    }


@router.post("/login")
def login(student: StudentLogin, db: Session = Depends(get_db)):

    result = login_student(db, student)

    if result is None:
        raise HTTPException(
            status_code=401,
            detail="Invalid Email or Password"
        )

    return {
        "message": "Login Successful",
        "access_token": result["token"],
        "token_type": "bearer",
        "student": {
            "id": result["student"].id,
            "first_name": result["student"].first_name,
            "last_name": result["student"].last_name,
            "email": result["student"].email
        }
    }


# ---------------------------------------
# Get Student Profile
# ---------------------------------------

@router.get(
    "/profile/{student_id}",
    response_model=StudentProfileResponse
)
def get_profile(
    student_id: int,
    db: Session = Depends(get_db)
):

    student = get_student_profile(
        db,
        student_id
    )

    if student is None:
        raise HTTPException(
            status_code=404,
            detail="Student not found"
        )

    return student


# ---------------------------------------
# Update Student Profile
# ---------------------------------------

@router.put(
    "/profile/{student_id}",
    response_model=StudentProfileResponse
)
def update_profile(
    student_id: int,
    profile: StudentProfileUpdate,
    db: Session = Depends(get_db)
):

    student = update_student_profile(
        db,
        student_id,
        profile
    )

    if student is None:
        raise HTTPException(
            status_code=404,
            detail="Student not found"
        )

    return student