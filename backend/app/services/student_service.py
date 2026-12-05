from sqlalchemy.orm import Session

from app.models import Student
from app.schemas import (
    StudentRegister,
    StudentLogin,
    StudentProfileUpdate
)

from app.auth import (
    hash_password,
    verify_password,
    create_access_token
)

def register_student(db: Session, student: StudentRegister):

    existing_student = db.query(Student).filter(
        Student.email == student.email
    ).first()

    if existing_student:
        return None

    new_student = Student(
        first_name=student.first_name,
        last_name=student.last_name,
        email=student.email,
        password=hash_password(student.password),
        college=student.college,
        graduation_year=student.graduation_year
    )

    db.add(new_student)
    db.commit()
    db.refresh(new_student)

    return new_student


def login_student(db: Session, student: StudentLogin):

    existing_student = db.query(Student).filter(
        Student.email == student.email
    ).first()

    if existing_student is None:
        return None

    if not verify_password(
        student.password,
        existing_student.password
    ):
        return None

    token = create_access_token(
        {
            "student_id": existing_student.id,
            "email": existing_student.email
        }
    )

    return {
        "student": existing_student,
        "token": token
    }

# ----------------------------------
# Get Student Profile
# ----------------------------------

def get_student_profile(db: Session, student_id: int):

    student = db.query(Student).filter(
        Student.id == student_id
    ).first()

    return student


# ----------------------------------
# Update Student Profile
# ----------------------------------

def update_student_profile(
    db: Session,
    student_id: int,
    profile: StudentProfileUpdate
):

    student = db.query(Student).filter(
        Student.id == student_id
    ).first()

    if student is None:
        return None

    student.phone = profile.phone
    student.college = profile.college
    student.degree = profile.degree
    student.branch = profile.branch
    student.cgpa = profile.cgpa
    student.graduation_year = profile.graduation_year
    student.skills = profile.skills
    student.linkedin = profile.linkedin
    student.github = profile.github
    student.portfolio = profile.portfolio
    student.about = profile.about

    db.commit()
    db.refresh(student)

    return student


