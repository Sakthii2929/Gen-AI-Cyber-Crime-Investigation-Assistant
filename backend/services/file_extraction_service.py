
from pathlib import Path
from pypdf import PdfReader
from email import policy
from email.parser import BytesParser
import pytesseract
import pymupdf

# Tesseract OCR installation path
pytesseract.pytesseract.tesseract_cmd = (
    r"C:\Program Files\Tesseract-OCR\tesseract.exe"
)


def extract_pdf_content(path):
    # First, try extracting normal PDF text
    reader = PdfReader(str(path), strict=True)

    # Limit PDF to 50 pages
    if len(reader.pages) > 50:
        raise ValueError(
            "PDF page limit exceeded. Maximum allowed is 50 pages."
        )

    if len(reader.pages) == 0:
        raise ValueError("The uploaded PDF contains no pages.")

    extracted_text = []

    for page in reader.pages:
        extracted_text.append(page.extract_text() or "")

    final_text = "\n".join(extracted_text).strip()

    # If normal text exists, return it
    if final_text:
        return final_text

    # If no text exists, use OCR for scanned PDF pages
    ocr_text = []

    document = pymupdf.open(str(path))

    try:
        # Limit OCR processing to 50 pages
        if len(document) > 50:
            raise ValueError(
                "PDF page limit exceeded. Maximum allowed is 50 pages."
            )

        for page in document:
            pixmap = page.get_pixmap(
                matrix=pymupdf.Matrix(2, 2),
                alpha=False
            )

            image = pixmap.pil_image()

            page_text = pytesseract.image_to_string(
                image,
                lang="eng"
            )

            if page_text.strip():
                ocr_text.append(page_text.strip())

    finally:
        document.close()

    final_ocr_text = "\n".join(ocr_text).strip()

    if not final_ocr_text:
        raise ValueError(
            "No readable text found in this PDF, even after OCR processing."
        )

    return final_ocr_text


def extract_file_content(file_path):
    path = Path(file_path)

    if not path.exists():
        raise FileNotFoundError(
            "Uploaded evidence file not found."
        )

    extension = path.suffix.lower()
    # Verify PDF file signature
    if extension == ".pdf":
        with open(path, "rb") as file:
            if not file.read(5) == b"%PDF-":
                raise ValueError("Invalid PDF file. File content does not match PDF format.")

    # Extract TXT, CSV and LOG files
    if extension in [".txt", ".csv", ".log"]:
        return path.read_text(
            encoding="utf-8",
            errors="replace"
        )

    # Extract PDF documents with OCR support
    elif extension == ".pdf":
        return extract_pdf_content(path)

    # Extract EML email content
    elif extension == ".eml":
        with open(path, "rb") as file:
            message = BytesParser(
                policy=policy.default
            ).parse(file)

        email_details = []

        email_details.append(
            f"From: {message.get('from', '')}"
        )

        email_details.append(
            f"To: {message.get('to', '')}"
        )

        email_details.append(
            f"Subject: {message.get('subject', '')}"
        )

        body = message.get_body(
            preferencelist=("plain",)
        )

        if body:
            email_details.append(body.get_content())

        return "\n".join(email_details)

    else:
        raise ValueError("Unsupported file format.")