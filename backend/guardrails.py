import re
from typing import Tuple, List

PII_PATTERNS = {
    "EMAIL": r"\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b",
    "PHONE": r"\b(?:\+?\d{1,3}[-.\s]?)?(?:\(?\d{3}\)?[-.\s]?)?\d{3}[-.\s]?\d{4}\b",
    "SSN": r"\b\d{3}-\d{2}-\d{4}\b",
    "CREDIT_CARD": r"\b(?:\d{4}[-\s]?){3}\d{4}\b",
    "AADHAAR": r"\b\d{4}\s\d{4}\s\d{4}\b",
    "PAN": r"\b[A-Z]{5}[0-9]{4}[A-Z]{1}\b",
}

def mask_pii(text: str) -> Tuple[str, List[str]]:
    """Masks PII in text and returns (sanitized_text, detected_types)."""
    detected = []
    sanitized = text

    for label, pattern in PII_PATTERNS.items():
        if re.search(pattern, sanitized):
            detected.append(label)
            sanitized = re.sub(pattern, f"[REDACTED_{label}]", sanitized)

    return sanitized, detected