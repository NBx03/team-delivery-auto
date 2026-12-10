from __future__ import annotations

import uuid
from io import BytesIO
from pathlib import Path

from fastapi import HTTPException, UploadFile, status
from PIL import Image, ImageOps, UnidentifiedImageError

MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024  # 5 MB
MAX_IMAGE_WIDTH = 1600
WEBP_QUALITY = 82
ALLOWED_IMAGE_FORMATS = {"JPEG", "PNG", "WEBP", "GIF", "BMP", "TIFF"}


async def save_uploaded_image(file: UploadFile, upload_dir: Path) -> str:
    """
    Validate an uploaded image via Pillow magic-byte inspection, resize to max width
    1600px, convert to WebP (quality=82), and save under a UUID filename.
    Returns the public URL path `/uploads/<uuid>.webp`.
    """
    raw = await file.read(MAX_IMAGE_SIZE_BYTES + 1)
    if not raw:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Uploaded file is empty",
        )
    if len(raw) > MAX_IMAGE_SIZE_BYTES:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail="Image size exceeds the 5 MB limit",
        )

    try:
        with Image.open(BytesIO(raw)) as probe:
            image_format = (probe.format or "").upper()
            probe.verify()
        if image_format not in ALLOWED_IMAGE_FORMATS:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Unsupported image format",
            )

        with Image.open(BytesIO(raw)) as img:
            transposed = ImageOps.exif_transpose(img)
            has_alpha = transposed.mode in {"RGBA", "LA"} or (
                transposed.mode == "P" and "transparency" in transposed.info
            )
            converted = transposed.convert("RGBA" if has_alpha else "RGB")

            if converted.width > MAX_IMAGE_WIDTH:
                new_height = max(
                    1, round(converted.height * (MAX_IMAGE_WIDTH / converted.width))
                )
                converted = converted.resize(
                    (MAX_IMAGE_WIDTH, new_height),
                    Image.Resampling.LANCZOS,
                )

            upload_dir.mkdir(parents=True, exist_ok=True)
            filename = f"{uuid.uuid4().hex}.webp"
            target_path = (upload_dir / filename).resolve()
            if target_path.parent != upload_dir.resolve():
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Invalid upload path",
                )

            converted.save(target_path, format="WEBP", quality=WEBP_QUALITY, method=6)
    except HTTPException:
        raise
    except (UnidentifiedImageError, OSError, ValueError) as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Uploaded file is not a valid image",
        ) from exc

    return f"/uploads/{filename}"
