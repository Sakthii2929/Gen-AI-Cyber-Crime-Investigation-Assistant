from services.evidence_preprocessing import preprocess_evidence

sample_text = """
Your bank account will be blocked.
Verify your account immediately at https://example.com
"""

result = preprocess_evidence(sample_text)

print("\n===== EVIDENCE PREPROCESSING RESULT =====")

print("Cleaned Text:")
print(result["cleaned_text"])

print("\nExtracted URLs:")
print(result["urls"])

print("\nExtracted Email Addresses:")
print(result["email_addresses"])

print("\nSuspicious Keywords:")
print(result["suspicious_keywords"])