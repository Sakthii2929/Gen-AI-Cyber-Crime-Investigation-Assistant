
import re


CYBERCRIME_PATTERNS = {
    "Phishing": [
        "verify your account",
        "account suspended",
        "account blocked",
        "click here",
        "update your kyc",
        "confirm your password",
        "login immediately",
        "urgent verification"
    ],

    "Online Financial Fraud": [
        "unauthorized transaction",
        "payment failed",
        "bank details",
        "send money",
        "refund",
        "upi payment",
        "prize money",
        "claim your reward"
    ],

    "Identity Theft": [
        "identity stolen",
        "personal information",
        "aadhaar number",
        "pan number",
        "share your otp",
        "identity verification"
    ],

    "Account Impersonation": [
        "pretending to be",
        "fake account",
        "impersonating",
        "account hacked",
        "someone is using my account"
    ],

    "Suspicious Communication": [
        "urgent",
        "limited time",
        "winner",
        "password",
        "otp",
        "suspicious link",
        "unknown sender"
    ]
}


def classify_cybercrime(evidence_text):

    if not evidence_text or not evidence_text.strip():
        return {
            "category": "Insufficient Evidence",
            "risk_level": "Unknown",
            "matched_indicators": [],
            "explanation": "No evidence text was provided."
        }

    text = re.sub(r"\s+", " ", evidence_text.lower())

    category_scores = {}
    category_matches = {}

    for category, patterns in CYBERCRIME_PATTERNS.items():

        matched = [
            pattern
            for pattern in patterns
            if pattern in text
        ]

        category_scores[category] = len(matched)
        category_matches[category] = matched

    best_category = max(category_scores, key=category_scores.get)
    highest_score = category_scores[best_category]

    if highest_score == 0:
        return {
            "category": "Unclassified - Needs Review",
            "risk_level": "Undetermined",
            "matched_indicators": [],
            "explanation": (
                "No predefined cybercrime indicators were detected. "
                "Manual investigation is recommended."
            )
        }

    if highest_score >= 3:
        risk_level = "High"
    elif highest_score == 2:
        risk_level = "Medium"
    else:
        risk_level = "Potential"

    return {
        "category": best_category,
        "risk_level": risk_level,
        "matched_indicators": category_matches[best_category],
        "explanation": (
            f"The evidence contains {highest_score} indicator(s) "
            f"associated with {best_category}."
        )
    }
