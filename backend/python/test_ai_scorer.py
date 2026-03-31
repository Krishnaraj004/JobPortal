import os
import subprocess
import json
import sys

def run_test():
    print("Testing Refined Resume Scorer Logic (v2)...")
    
    # Create a dummy resume with specific skills and variations
    resume_path = "sample_test_resume.txt"
    with open(resume_path, "w") as f:
        f.write("""
        Jane Smith
        Backend Developer
        
        Experience: 4 years of experience as a Backend Developer.
        
        Projects:
        - Built a robust API using Node and Express.
        - Mentored junior developers and improved system architecture.
        
        Skills: Node, Express, MongoDB, JavaScript, Python.
        Education: B.S. in Computer Science.
        """)

    # Mock arguments - Requirement is "Node.js" but resume has "Node"
    requirements = "Node.js, Express, MongoDB"
    exp_min = "3"
    exp_max = "10"
    job_title = "Backend Developer"
    job_domain = "IT"

    # Path to the actual scorer script
    scorer_script = os.path.join(os.getcwd(), "python", "resume_scorer.py")
    
    print(f"Running: python {scorer_script} {resume_path} \"{requirements}\" {exp_min} {exp_max} \"{job_title}\" \"{job_domain}\"")
    
    try:
        result = subprocess.run(
            ["python", scorer_script, resume_path, requirements, exp_min, exp_max, job_title, job_domain],
            capture_output=True,
            text=True
        )
        
        print("\nOutput:")
        print(result.stdout)
        
        if result.stderr:
            print("Errors:", result.stderr)

        score_data = json.loads(result.stdout)
        
        if "totalScore" in score_data:
            print("\nTest Result: PASS")
            print(f"Total Score: {score_data['totalScore']}")
            print(f"Summary: {score_data.get('summary', 'No summary')}")
            
            # Since Node should match Node.js now, score should be high
            if score_data['totalScore'] >= 80:
                print("PASSED: High score achieved for matching skills (with variations).")
            else:
                print("FAILED: Score is still low despite matching skills.")
        else:
            print("\nTest Result: FAIL (Missing totalScore)")
            
    except Exception as e:
        print(f"Test Execution Error: {str(e)}")
    finally:
        if os.path.exists(resume_path):
            os.remove(resume_path)

if __name__ == "__main__":
    run_test()
