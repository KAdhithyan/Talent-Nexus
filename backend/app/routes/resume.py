import os
import json
from fastapi import (
    APIRouter,
    UploadFile,
    File,
    Depends,
    HTTPException,
    status
)
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Student, ResumeAnalysis
from app.auth import get_current_student
from app.schemas import ApplyParsedDataRequest
from app.ai.ats import calculate_ats_score, match_resume_against_job
from app.parsers.resume_parser import extract_resume_text, extract_resume_data
from app.services.resume_service import (
    upload_resume,
    get_resume,
    delete_resume,
    parse_student_resume,
    apply_parsed_profile,
    UPLOAD_FOLDER
)

router = APIRouter(
    prefix="/resume",
    tags=["Resume"]
)


def verify_student_access(student_id: int, current_student: Student | None):
    """Enforce ownership if JWT token is provided."""
    if current_student and current_student.id != student_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Unauthorized: You can only access your own resume."
        )


@router.post("/upload/{student_id}")
def upload_resume_api(
    student_id: int,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_student: Student | None = Depends(get_current_student)
):
    verify_student_access(student_id, current_student)

    result = upload_resume(db, student_id, file)
    if result is None:
        raise HTTPException(
            status_code=404,
            detail="Student not found"
        )

    return {
        "message": "Resume Uploaded and Parsed Successfully",
        "file": result["resume_file"],
        "resume_uploaded_at": result["resume_uploaded_at"],
        "extracted_data": result["extracted_data"],
        "comparison": result["comparison"]
    }


@router.get("/parse/{student_id}")
def parse_resume_api(
    student_id: int,
    db: Session = Depends(get_db),
    current_student: Student | None = Depends(get_current_student)
):
    """Re-parse the uploaded resume and compare with current student profile."""
    verify_student_access(student_id, current_student)

    return parse_student_resume(db, student_id)


@router.post("/apply-parsed/{student_id}")
def apply_parsed_api(
    student_id: int,
    payload: ApplyParsedDataRequest,
    db: Session = Depends(get_db),
    current_student: Student | None = Depends(get_current_student)
):
    """Applies student-confirmed extracted fields directly to their profile."""
    verify_student_access(student_id, current_student)

    return apply_parsed_profile(db, student_id, payload.fields_to_update)


@router.get("/ats/{student_id}")
def get_ats_analysis_api(
    student_id: int,
    db: Session = Depends(get_db),
    current_student: Student | None = Depends(get_current_student)
):
    """Calculates transparent 0-100 ATS Score with category breakdown and keyword suggestions."""
    verify_student_access(student_id, current_student)

    student = db.query(Student).filter(Student.id == student_id).first()
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")

    if not student.resume_file:
        raise HTTPException(
            status_code=400,
            detail="No resume uploaded yet. Please upload your resume first to analyze ATS score."
        )

    file_path = os.path.join(UPLOAD_FOLDER, student.resume_file)
    if not os.path.exists(file_path):
        raise HTTPException(status_code=404, detail="Resume file not found on server.")

    text = extract_resume_text(file_path)
    data = extract_resume_data(file_path)
    ats_result = calculate_ats_score(text, data)

    # Persist in ResumeAnalysis
    try:
        analysis = db.query(ResumeAnalysis).filter(ResumeAnalysis.student_id == student_id).first()
        if analysis:
            analysis.ats_score = ats_result["overall_score"]
            analysis.suggestions = json.dumps(ats_result["suggestions"])
            analysis.missing_keywords = json.dumps(ats_result["missing_keywords"])
            db.commit()
    except Exception:
        pass

    return ats_result


@router.post("/ats/match/{student_id}")
def match_ats_job_api(
    student_id: int,
    payload: dict,
    db: Session = Depends(get_db),
    current_student: Student | None = Depends(get_current_student)
):
    """Analyzes student resume against a specific target job description."""
    verify_student_access(student_id, current_student)

    student = db.query(Student).filter(Student.id == student_id).first()
    if not student or not student.resume_file:
        raise HTTPException(status_code=400, detail="Please upload a resume first.")

    file_path = os.path.join(UPLOAD_FOLDER, student.resume_file)
    text = extract_resume_text(file_path)

    job_desc = payload.get("description", "")
    req_skills = payload.get("required_skills", "")
    return match_resume_against_job(text, job_desc, req_skills)



@router.get("/{student_id}")
def get_resume_api(
    student_id: int,
    db: Session = Depends(get_db),
    current_student: Student | None = Depends(get_current_student)
):
    verify_student_access(student_id, current_student)

    resume = get_resume(db, student_id)
    if resume is None:
        raise HTTPException(
            status_code=404,
            detail="Student not found"
        )

    return resume


@router.get("/view/{student_id}")
def preview_resume(
    student_id: int,
    db: Session = Depends(get_db)
):
    student = db.query(Student).filter(Student.id == student_id).first()
    if student is None:
        raise HTTPException(
            status_code=404,
            detail="Student not found"
        )

    if not student.resume_file:
        raise HTTPException(
            status_code=404,
            detail="Resume not found"
        )

    file_path = os.path.join(UPLOAD_FOLDER, student.resume_file)
    if not os.path.exists(file_path):
        raise HTTPException(
            status_code=404,
            detail="File not found on server"
        )

    _, ext = os.path.splitext(student.resume_file.lower())

    if ext == ".pdf":
        return FileResponse(
            path=file_path,
            media_type="application/pdf",
            headers={
                "Content-Disposition": f'inline; filename="{student.resume_file}"'
            }
        )
    elif ext == ".docx":
        return FileResponse(
            path=file_path,
            media_type="application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            headers={
                "Content-Disposition": f'attachment; filename="{student.resume_file}"'
            }
        )
    elif ext == ".doc":
        return FileResponse(
            path=file_path,
            media_type="application/msword",
            headers={
                "Content-Disposition": f'attachment; filename="{student.resume_file}"'
            }
        )
    else:
        return FileResponse(
            path=file_path,
            media_type="application/octet-stream",
            headers={
                "Content-Disposition": f'inline; filename="{student.resume_file}"'
            }
        )


@router.delete("/{student_id}")
def delete_resume_api(
    student_id: int,
    db: Session = Depends(get_db),
    current_student: Student | None = Depends(get_current_student)
):
    verify_student_access(student_id, current_student)

    result = delete_resume(db, student_id)
    if result is None:
        raise HTTPException(
            status_code=404,
            detail="Student not found"
        )

    return {
        "message": "Resume Deleted Successfully"
    }
