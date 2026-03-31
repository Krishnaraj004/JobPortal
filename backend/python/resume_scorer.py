import sys
import json
import os
import re

def extract_text_from_pdf(pdf_path):
    """Extract text from a PDF file with fallback to plain text."""
    # Try PDF extraction first
    try:
        from PyPDF2 import PdfReader
        reader = PdfReader(pdf_path)
        text = ""
        for page in reader.pages:
            page_text = page.extract_text()
            if page_text:
                text += page_text + "\n"
        if text.strip():
            return text.lower()
    except:
        pass

    # Fallback: try to read as plain text file
    try:
        with open(pdf_path, 'r', encoding='utf-8', errors='ignore') as f:
            return f.read().lower()
    except:
        return ""

def calculate_skills_match(resume_text, requirements):
    """Calculate how many required skills are found in the resume using fuzzy matching."""
    if not requirements:
        return 100

    matched = 0
    total = len(requirements)
    resume_text_clean = resume_text.lower()

    for skill in requirements:
        skill_lower = skill.lower().strip()
        if not skill_lower:
            total -= 1
            continue

        # Create patterns for variations
        # e.g. for "Node.js", look for "node.js", "node js", "nodejs", "node"
        base_skill = skill_lower.replace('.js', '').replace('js', '').strip()
        
        patterns = [
            r'\b' + re.escape(skill_lower) + r'\b',
            r'\b' + re.escape(skill_lower.replace('.', '')) + r'\b',
            r'\b' + re.escape(skill_lower.replace('.', ' ')) + r'\b',
        ]
        
        if len(base_skill) > 1:
            patterns.append(r'\b' + re.escape(base_skill) + r'\b')

        found = False
        for pattern in patterns:
            if re.search(pattern, resume_text_clean):
                found = True
                break
        
        if found:
            matched += 1

    return round((matched / total) * 100) if total > 0 else 0

def calculate_experience_match(resume_text, exp_min, exp_max):
    """Extract years of experience from resume and compare with requirements."""
    # Look for experience patterns
    patterns = [
        r'(\d+)\+?\s*(?:years?|yrs?)\s*(?:of)?\s*(?:experience|exp)',
        r'experience\s*[:\-]?\s*(\d+)\s*(?:years?|yrs?)',
        r'(\d+)\s*(?:years?|yrs?)\s*(?:in|of|working)',
    ]

    years_found = []
    for pattern in patterns:
        matches = re.findall(pattern, resume_text)
        years_found.extend([int(m) for m in matches])

    if not years_found:
        return 50  # Neutral score if no experience info found

    max_years = max(years_found)

    if max_years >= exp_min and max_years <= exp_max:
        return 100
    elif max_years >= exp_min:
        return 80  # Over-qualified but still good
    elif max_years >= exp_min - 1:
        return 60  # Close to minimum
    else:
        return max(20, round((max_years / exp_min) * 100))

def calculate_education_match(resume_text):
    """Score education section based on keywords."""
    education_keywords = {
        'phd': 100, 'doctorate': 100,
        'master': 90, 'mtech': 90, 'mca': 90, 'mba': 85, 'ms ': 90,
        'bachelor': 80, 'btech': 80, 'bca': 75, 'bsc': 75, 'be ': 80, 'bs ': 80,
        'degree': 70, 'diploma': 60, 'certification': 55, 'certificate': 55
    }

    max_score = 0
    for keyword, score in education_keywords.items():
        if keyword in resume_text:
            max_score = max(max_score, score)

    return max_score if max_score > 0 else 40

def calculate_formatting_score(resume_text):
    """Score resume formatting and structure."""
    score = 50  # Base score

    # Check for common resume sections
    sections = ['experience', 'education', 'skills', 'projects', 'summary',
                'objective', 'contact', 'awards', 'achievements', 'certifications']

    sections_found = sum(1 for s in sections if s in resume_text)
    score += min(sections_found * 5, 30)

    # Check text length (too short or too long)
    word_count = len(resume_text.split())
    if 200 <= word_count <= 1500:
        score += 15
    elif 100 <= word_count <= 2000:
        score += 10
    elif word_count < 50:
        score -= 20

    # Check if contact info exists
    if re.search(r'[\w\.-]+@[\w\.-]+', resume_text):
        score += 5

    return min(score, 100)

def get_ai_score(resume_text, job_title, job_domain, requirements_str, exp_min, exp_max):
    """Score resume using Google Gemini AI."""
    api_key = os.environ.get("GEMINI_API_KEY")
    if not api_key or api_key == "your_gemini_api_key_here" or "AIza" not in api_key:
        return None

    try:
        import google.generativeai as genai
        genai.configure(api_key=api_key)
        model = genai.GenerativeModel('gemini-pro')

        prompt = f"""
        Act as an expert HR Recruiter and Resume Analyst.
        Evaluate the provided resume text against the following job requirements.
        Be fair but thorough. A "good" resume that matches most core skills and has relevant projects should score above 80.
        A perfect match should score 95-100.
        
        JOB INFORMATION:
        - Title: {job_title}
        - Domain/Industry: {job_domain}
        - Required Skills: {requirements_str}
        - Experience Required: {exp_min} to {exp_max} years

        RESUME TEXT:
        \"\"\"{resume_text[:4000]}\"\"\"

        Provide a scoring in JSON format with the following fields:
        1. totalScore: (0-100) - Consider skills match (40%), experience (25%), projects (25%), and domain relevance (10%).
        2. summary: A constructive explanation of the score. Mention specific strengths (like projects or skills) that justify the score.

        Response MUST be ONLY the JSON object.
        """

        response = model.generate_content(prompt)
        text_response = response.text
        # Clean response if needed (sometimes AI wraps in ```json)
        if "```json" in text_response:
             text_response = text_response.split("```json")[1].split("```")[0].strip()
        elif "```" in text_response:
             text_response = text_response.split("```")[1].split("```")[0].strip()

        return json.loads(text_response)
    except Exception as e:
        print(f"AI Scoring Error: {str(e)}", file=sys.stderr)
        return None

def score_resume(pdf_path, requirements_str, exp_min, exp_max, job_title="", job_domain=""):
    """Main scoring function."""
    resume_text = extract_text_from_pdf(pdf_path)

    if not resume_text or len(resume_text.strip()) < 10:
        return {
            "totalScore": 0,
            "message": "Could not extract text from resume"
        }

    # Try AI Scoring first
    ai_result = get_ai_score(resume_text, job_title, job_domain, requirements_str, exp_min, exp_max)
    if ai_result:
        return {
            "totalScore": ai_result.get("totalScore", 0),
            "summary": ai_result.get("summary", "AI Analysis complete.")
        }

    # Fallback to rule-based scoring
    requirements = [r.strip() for r in requirements_str.split(',') if r.strip()]
    skills_score = calculate_skills_match(resume_text, requirements)
    experience_score = calculate_experience_match(resume_text, exp_min, exp_max)
    
    # Project check for fallback
    project_score = 40
    if any(k in resume_text.lower() for k in ['project', 'portfolio', 'developed', 'built', 'created']):
        project_score = 80

    # Simple domain relevance check for fallback
    domain_relevance = 50
    if job_domain and job_domain.lower() in resume_text.lower():
        domain_relevance = 100

    total_score = round(
        skills_score * 0.45 +
        experience_score * 0.25 +
        project_score * 0.20 +
        domain_relevance * 0.10
    )

    return {
        "totalScore": total_score,
        "summary": "Rule-based scoring (Fallback used - projects included)"
    }

if __name__ == "__main__":
    if len(sys.argv) < 4:
        print(json.dumps({
            "totalScore": 0,
            "breakdown": {
                "skillsMatch": 0,
                "experienceMatch": 0,
                "educationMatch": 0,
                "domainRelevance": 0
            },
            "message": "Usage: python resume_scorer.py <resume_path> <requirements> <exp_min> <exp_max> [job_title] [job_domain]"
        }))
        sys.exit(1)

    pdf_path = sys.argv[1]
    requirements_str = sys.argv[2]
    exp_min = int(sys.argv[3]) if len(sys.argv) > 3 else 0
    exp_max = int(sys.argv[4]) if len(sys.argv) > 4 else 10
    job_title = sys.argv[5] if len(sys.argv) > 5 else ""
    job_domain = sys.argv[6] if len(sys.argv) > 6 else ""

    result = score_resume(pdf_path, requirements_str, exp_min, exp_max, job_title, job_domain)
    print(json.dumps(result))
