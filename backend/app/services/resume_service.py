import os
import re
import shutil
import uuid
import json
from datetime import datetime
from fastapi import UploadFile, HTTPException
from sqlalchemy.orm import Session

from app.models import Student, ResumeAnalysis
from app.parsers.resume_parser import extract_resume_data


UPLOAD_FOLDER = "uploads"
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

ALLOWED_EXTENSIONS = {".pdf", ".docx", ".doc"}
MAX_FILE_SIZE = 10 * 1024 * 1024  # 10 MB


PROFILE_FIELDS_META = [
    {"field": "first_name", "label": "First Name", "category": "Personal"},
    {"field": "last_name", "label": "Last Name", "category": "Personal"},
    {"field": "phone", "label": "Phone Number", "category": "Personal"},
    {"field": "college", "label": "College / University", "category": "Education"},
    {"field": "degree", "label": "Degree", "category": "Education"},
    {"field": "branch", "label": "Branch / Specialization", "category": "Education"},
    {"field": "cgpa", "label": "CGPA / Percentage", "category": "Education"},
    {"field": "graduation_year", "label": "Graduation Year", "category": "Education"},
    {"field": "skills", "label": "Technical Skills", "category": "Professional"},
    {"field": "about", "label": "Professional Summary / About", "category": "Professional"},
    {"field": "linkedin", "label": "LinkedIn Profile", "category": "Social"},
    {"field": "github", "label": "GitHub Profile", "category": "Social"},
    {"field": "portfolio", "label": "Portfolio Website", "category": "Social"}
]


def sanitize_filename(filename: str) -> str:
    """Sanitize the original filename to prevent path traversal and unwanted characters."""
    base = os.path.basename(filename)
    clean = re.sub(r"[^\w.\-]", "_", base)
    return clean


def compare_student_profile(student: Student, extracted_data: dict) -> list[dict]:
    """
    Compares extracted resume data against current student profile.
    Rule:
    - If current field is empty and extracted has data -> fill_suggested (checked by default).
    - If current field has data and extracted differs -> overwrite_conflict (unchecked by default, preserves manual entry).
    - If both match -> matches (no action needed).
    - If extracted has no data -> no_data (preserves existing).
    """
    comparison = []

    for meta in PROFILE_FIELDS_META:
        field = meta["field"]
        current_val = getattr(student, field, None)
        extracted_val = extracted_data.get(field, None)

        cur_str = str(current_val).strip() if current_val is not None else ""
        ext_str = str(extracted_val).strip() if extracted_val is not None else ""

        if not ext_str:
            status = "no_data"
            should_update = False
        elif not cur_str:
            status = "fill_suggested"
            should_update = True
        elif cur_str.lower() == ext_str.lower():
            status = "matches"
            should_update = False
        else:
            status = "overwrite_conflict"
            should_update = False  # Preserves manual entry by default!

        comparison.append({
            "field": field,
            "label": meta["label"],
            "category": meta["category"],
            "current_value": cur_str if cur_str else None,
            "extracted_value": ext_str if ext_str else None,
            "status": status,
            "should_update_by_default": should_update
        })

    return comparison


def upload_resume(
    db: Session,
    student_id: int,
    file: UploadFile
):
    """
    Safely uploads, stores, and parses a resume for a student.
    Uses a safe replacement strategy: saves the new file first, parses it,
    updates the database, and only then deletes the old resume file.
    """
    student = db.query(Student).filter(Student.id == student_id).first()
    if student is None:
        return None

    # Validate file extension
    _, ext = os.path.splitext(file.filename.lower())
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported file format '{ext}'. Only PDF, DOCX, and DOC are supported."
        )

    # Generate sanitized safe filename with student id and unique token
    safe_base = sanitize_filename(file.filename)
    unique_prefix = uuid.uuid4().hex[:8]
    new_filename = f"{student_id}_{unique_prefix}_{safe_base}"
    new_file_path = os.path.join(UPLOAD_FOLDER, new_filename)

    # Check file size while reading
    try:
        file.file.seek(0, os.SEEK_END)
        file_size = file.file.tell()
        file.file.seek(0)
    except Exception:
        file_size = 0

    if file_size > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=400,
            detail=f"File size exceeds maximum limit of {MAX_FILE_SIZE // (1024 * 1024)}MB."
        )

    # Save new file first
    with open(new_file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    # Extract resume data
    try:
        extracted_data = extract_resume_data(new_file_path)
    except Exception as e:
        # If parsing completely fails, clean up the newly saved file and raise
        if os.path.exists(new_file_path):
            os.remove(new_file_path)
        raise HTTPException(
            status_code=400,
            detail=f"Failed to parse resume: {str(e)}"
        )

    # Prepare comparison with current profile
    comparison = compare_student_profile(student, extracted_data)

    # Safe replacement: Remove previous file now that new file is saved & verified
    old_filename = student.resume_file
    if old_filename and old_filename != new_filename:
        old_path = os.path.join(UPLOAD_FOLDER, old_filename)
        if os.path.exists(old_path):
            try:
                os.remove(old_path)
            except Exception:
                pass

    # Update student record
    student.resume_file = new_filename
    student.resume_uploaded_at = datetime.utcnow()

    # Record or update in ResumeAnalysis
    try:
        existing_analysis = db.query(ResumeAnalysis).filter(
            ResumeAnalysis.student_id == student_id
        ).first()

        if existing_analysis:
            existing_analysis.resume_file = new_filename
            existing_analysis.extracted_data = json.dumps(extracted_data)
            existing_analysis.analyzed_at = datetime.utcnow()
        else:
            new_analysis = ResumeAnalysis(
                student_id=student_id,
                resume_file=new_filename,
                extracted_data=json.dumps(extracted_data)
            )
            db.add(new_analysis)
    except Exception:
        pass

    db.commit()
    db.refresh(student)

    return {
        "student": student,
        "resume_file": student.resume_file,
        "resume_uploaded_at": student.resume_uploaded_at,
        "extracted_data": extracted_data,
        "comparison": comparison
    }


def parse_student_resume(db: Session, student_id: int):
    """
    Parses the already uploaded resume of a student and compares it with their profile.
    """
    student = db.query(Student).filter(Student.id == student_id).first()
    if student is None:
        raise HTTPException(status_code=404, detail="Student not found")

    if not student.resume_file:
        raise HTTPException(status_code=404, detail="No resume uploaded for this student")

    file_path = os.path.join(UPLOAD_FOLDER, student.resume_file)
    if not os.path.exists(file_path):
        raise HTTPException(status_code=404, detail="Resume file not found on server")

    extracted_data = extract_resume_data(file_path)
    comparison = compare_student_profile(student, extracted_data)

    return {
        "student_id": student_id,
        "resume_file": student.resume_file,
        "extracted_data": extracted_data,
        "comparison": comparison
    }


def apply_parsed_profile(db: Session, student_id: int, fields_to_update: dict):
    """
    Applies user-selected and edited fields from the resume extraction review screen
    to the student's profile in PostgreSQL.
    """
    student = db.query(Student).filter(Student.id == student_id).first()
    if student is None:
        raise HTTPException(status_code=404, detail="Student not found")

    valid_fields = {
        "first_name", "last_name", "phone", "college", "degree",
        "branch", "cgpa", "graduation_year", "skills", "linkedin",
        "github", "portfolio", "about"
    }

    updated_count = 0
    for field, value in fields_to_update.items():
        if field in valid_fields and value is not None:
            # Set field on student model
            setattr(student, field, str(value).strip())
            updated_count += 1

    db.commit()
    db.refresh(student)

    return {
        "message": f"Successfully updated {updated_count} profile fields from resume.",
        "student": student
    }


def get_resume(db: Session, student_id: int):
    student = db.query(Student).filter(Student.id == student_id).first()
    if student is None:
        return None

    return {
        "resume_file": student.resume_file,
        "resume_uploaded_at": student.resume_uploaded_at
    }


def delete_resume(db: Session, student_id: int):
    student = db.query(Student).filter(Student.id == student_id).first()
    if student is None:
        return None

    if student.resume_file:
        file_path = os.path.join(UPLOAD_FOLDER, student.resume_file)
        if os.path.exists(file_path):
            try:
                os.remove(file_path)
            except Exception:
                pass

    student.resume_file = None
    student.resume_uploaded_at = None

    db.commit()
    return True
