
from services.cybercrime_classifier import classify_cybercrime


sample_evidence = """
URGENT! Your account will be suspended.
Verify your account immediately.
Click here to update your KYC.
"""

result = classify_cybercrime(sample_evidence)

print("\nCYBERCRIME CLASSIFICATION RESULT")
print("--------------------------------")
print("Category:", result["category"])
print("Risk Level:", result["risk_level"])
print("Matched Indicators:", result["matched_indicators"])
print("Explanation:", result["explanation"])
