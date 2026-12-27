
import re


# Common keywords found in potentially suspicious messages
SUSPICIOUS_KEYWORDS = [
    "urgent",
    "verify your account",
    "account blocked",
    "account will be blocked",
    "account suspended",
    "click here",
    "password",
    "otp",
    "bank details",
    "prize",
    "winner",
    "update your kyc",
    "limited time",
    "unauthorized transaction",
    "payment failed"
]


def preprocess_evidence(evidence_text):
    """
    Preprocess submitted digital evidence and extract
    URLs, email addresses and suspicious keywords.
    """

    if not evidence_text:
        return {
            "original_text": "",
            "cleaned_text": "",
            "urls": [],
            "email_addresses": [],
            "suspicious_keywords": []
        }

    # Normalize text
    cleaned_text = evidence_text.strip()
    cleaned_text = re.sub(r"\s+", " ", cleaned_text)

    # Extract URLs
    url_pattern = r"https?://[^\s<>\"']+"
    urls = re.findall(url_pattern, cleaned_text, re.IGNORECASE)

    # Extract email addresses
    email_pattern = r"\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b"
    email_addresses = re.findall(email_pattern, cleaned_text)

    # Identify suspicious keywords
    text_lower = cleaned_text.lower()

    suspicious_keywords = [
        keyword
        for keyword in SUSPICIOUS_KEYWORDS
        if keyword in text_lower
    ]

    return {
        "original_text": evidence_text,
        "cleaned_text": cleaned_text,
        "urls": urls,
        "email_addresses": email_addresses,
        "suspicious_keywords": suspicious_keywords
    }
