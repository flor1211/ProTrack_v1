"""Private, tenant-aware Supabase Storage operations for Django."""

from __future__ import annotations

import io
import logging
import os
import posixpath
import re
import uuid
import zipfile
from functools import lru_cache
from pathlib import PurePosixPath
from typing import Any

from django.conf import settings

logger = logging.getLogger(__name__)

MAX_FILE_SIZE = 10 * 1024 * 1024
DEFAULT_SIGNED_URL_TTL = 300
MAX_SIGNED_URL_TTL = 3600
MAX_ZIP_UNCOMPRESSED_SIZE = 50 * 1024 * 1024
MAX_ZIP_COMPRESSION_RATIO = 100
MAX_ZIP_XML_SIZE = 2 * 1024 * 1024
MAX_ZIP_ENTRIES = 4096
MAX_IMAGE_PIXELS = 40_000_000

_ALLOWED_TYPES = {
    ".png": ("image/png", "images"),
    ".jpg": ("image/jpeg", "images"),
    ".jpeg": ("image/jpeg", "images"),
    ".webp": ("image/webp", "images"),
    ".pdf": ("application/pdf", "documents"),
    ".doc": ("application/msword", "documents"),
    ".docx": ("application/vnd.openxmlformats-officedocument.wordprocessingml.document", "documents"),
    ".xls": ("application/vnd.ms-excel", "documents"),
    ".xlsx": ("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "documents"),
}
_CATEGORY_LAYOUTS = {
    "logos": ("logos", False),
    "supplier_documents": ("suppliers", True),
    "quotations": ("rfqs", True),
    "purchase_order_documents": ("purchase-orders", True),
    "procurement_activity_documents": ("procurement-activities", True),
}
_LOGO_EXTENSIONS = frozenset({".png", ".jpg", ".jpeg", ".webp"})
_SAFE_METADATA_KEY = re.compile(r"^[a-zA-Z0-9_.-]{1,64}$")


class StorageError(Exception):
    """Base class for sanitized Storage service failures."""


class StorageConfigurationError(StorageError): pass
class StorageInvalidFileError(StorageError): pass
class StorageUnsupportedFileTypeError(StorageInvalidFileError): pass
class StorageFileTooLargeError(StorageInvalidFileError): pass
class StorageInvalidPathError(StorageError): pass
class StorageUploadError(StorageError): pass
class StorageSignedUrlError(StorageError): pass
class StorageDownloadError(StorageError): pass
class StorageDeleteError(StorageError): pass
class StorageObjectNotFoundError(StorageDeleteError): pass


@lru_cache(maxsize=1)
def _configured_client():
    url = getattr(settings, "SUPABASE_URL", "")
    key = getattr(settings, "SUPABASE_SERVICE_ROLE_KEY", "")
    if not url or not key:
        raise StorageConfigurationError(
            "Supabase Storage is not configured; set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY."
        )
    try:
        from supabase import create_client
        return create_client(url, key)
    except Exception:
        logger.error("Supabase Storage client initialization failed.")
        raise StorageConfigurationError("Supabase Storage client initialization failed.") from None


def _uuid(value: Any, label: str) -> uuid.UUID:
    try:
        return uuid.UUID(str(value))
    except (ValueError, TypeError, AttributeError):
        raise StorageInvalidPathError(f"Invalid {label} UUID.") from None


def _file_size(file_obj: Any) -> int:
    size = getattr(file_obj, "size", None)
    if size is not None:
        return int(size)
    try:
        position = file_obj.tell()
        file_obj.seek(0, os.SEEK_END)
        size = file_obj.tell()
        file_obj.seek(position)
        return size
    except (AttributeError, OSError):
        raise StorageInvalidFileError("File size could not be determined.") from None


def _read_bytes(file_obj: Any) -> bytes:
    try:
        file_obj.seek(0)
        data = file_obj.read(MAX_FILE_SIZE + 1)
        file_obj.seek(0)
    except (AttributeError, OSError):
        raise StorageInvalidFileError("File content could not be read.") from None
    if not isinstance(data, bytes):
        raise StorageInvalidFileError("File must be opened in binary mode.")
    return data


def _validate_content(data: bytes, extension: str) -> None:
    if extension == ".pdf":
        valid = _valid_pdf(data)
    elif extension in (".jpg", ".jpeg"):
        valid = data.startswith(b"\xff\xd8\xff")
    elif extension == ".png":
        valid = data.startswith(b"\x89PNG\r\n\x1a\n")
    elif extension == ".webp":
        valid = len(data) >= 12 and data[:4] == b"RIFF" and data[8:12] == b"WEBP"
    elif extension in (".doc", ".xls"):
        valid = _valid_ole_office(data, extension)
    elif extension in (".docx", ".xlsx"):
        valid = _valid_ooxml(data, extension)
    else:
        valid = False
    if valid and extension in (".png", ".jpg", ".jpeg", ".webp"):
        try:
            from PIL import Image
            with Image.open(io.BytesIO(data)) as image:
                expected_format = {".jpg": "JPEG", ".jpeg": "JPEG"}.get(extension, extension[1:].upper())
                valid = image.format == expected_format
                valid = valid and image.width > 0 and image.height > 0
                valid = valid and image.width * image.height <= MAX_IMAGE_PIXELS
                image.verify()
        except Exception:
            valid = False
    if not valid:
        raise StorageInvalidFileError("File content does not match its extension.")


def _valid_pdf(data: bytes) -> bool:
    if not data.startswith(b"%PDF-"):
        return False
    try:
        from pypdf import PdfReader
        reader = PdfReader(io.BytesIO(data), strict=True)
        if reader.is_encrypted:
            return False
        root = reader.trailer.get("/Root")
        if root is None or root.get("/Type") != "/Catalog":
            return False
        # Force page-tree parsing so a header plus a malformed body is rejected.
        len(reader.pages)
        return True
    except Exception:
        return False


def _valid_ole_office(data: bytes, extension: str) -> bool:
    try:
        import olefile
        if not olefile.isOleFile(io.BytesIO(data)):
            return False
        compound = olefile.OleFileIO(io.BytesIO(data), write_mode=False)
        try:
            stream_names = {"/".join(parts) for parts in compound.listdir(streams=True, storages=False)}
            if extension == ".doc":
                if "WordDocument" not in stream_names or compound.get_size("WordDocument") < 32:
                    return False
                if not ({"0Table", "1Table"} & stream_names):
                    return False
                fib = compound.openstream("WordDocument").read(32)
                if len(fib) < 32 or fib[:2] != b"\xec\xa5":
                    return False
                n_fib = int.from_bytes(fib[2:4], "little")
                fc_min = int.from_bytes(fib[24:28], "little")
                fc_mac = int.from_bytes(fib[28:32], "little")
                return 0x0065 <= n_fib <= 0x0200 and fc_min <= fc_mac <= compound.get_size("WordDocument")
        finally:
            compound.close()
        if extension == ".xls":
            import xlrd
            workbook = xlrd.open_workbook(file_contents=data, on_demand=False)
            return workbook.nsheets > 0
        return False
    except Exception:
        return False


def _valid_ooxml(data: bytes, extension: str) -> bool:
    is_docx = extension == ".docx"
    office_xml = "word/document.xml" if is_docx else "xl/workbook.xml"
    workbook_rels = "xl/_rels/workbook.xml.rels"
    expected_content_type = (
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"
        if is_docx else
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"
    )
    required = {"[Content_Types].xml", "_rels/.rels", office_xml}
    if not is_docx:
        required.add(workbook_rels)
    collected: dict[str, bytes] = {}
    try:
        from defusedxml.ElementTree import fromstring

        with zipfile.ZipFile(io.BytesIO(data), "r") as archive:
            infos = archive.infolist()
            if len(infos) > MAX_ZIP_ENTRIES:
                return False
            names = [entry.filename for entry in infos]
            if len(names) != len(set(names)) or not required.issubset(names):
                return False
            total_uncompressed = 0
            actual_total_uncompressed = 0
            for entry in infos:
                normalized = entry.filename.replace("\\", "/")
                if entry.is_dir():
                    normalized = normalized[:-1]
                if normalized.startswith("/") or any(part in ("", ".", "..") for part in normalized.split("/")):
                    return False
                total_uncompressed += entry.file_size
                if total_uncompressed > MAX_ZIP_UNCOMPRESSED_SIZE:
                    return False
                if entry.file_size and (
                    entry.compress_size == 0
                    or entry.file_size / entry.compress_size > MAX_ZIP_COMPRESSION_RATIO
                ):
                    return False
                collect_xml = entry.filename in required or (
                    not is_docx and entry.filename.startswith("xl/worksheets/") and entry.filename.endswith(".xml")
                )
                if collect_xml and entry.file_size > MAX_ZIP_XML_SIZE:
                    return False

            # Read every member in bounded chunks to verify decompression and CRC.
            for entry in infos:
                actual_member_size = 0
                collect_xml = entry.filename in required or (
                    not is_docx and entry.filename.startswith("xl/worksheets/") and entry.filename.endswith(".xml")
                )
                member_data = bytearray() if collect_xml else None
                with archive.open(entry, "r") as member:
                    while True:
                        chunk = member.read(64 * 1024)
                        if not chunk:
                            break
                        actual_member_size += len(chunk)
                        actual_total_uncompressed += len(chunk)
                        if (
                            actual_member_size > entry.file_size
                            or actual_member_size > MAX_ZIP_UNCOMPRESSED_SIZE
                            or actual_total_uncompressed > MAX_ZIP_UNCOMPRESSED_SIZE
                        ):
                            return False
                        if member_data is not None:
                            member_data.extend(chunk)
                if actual_member_size != entry.file_size:
                    return False
                if member_data is not None:
                    collected[entry.filename] = bytes(member_data)

        ns_content = "{http://schemas.openxmlformats.org/package/2006/content-types}"
        ns_rels = "{http://schemas.openxmlformats.org/package/2006/relationships}"
        content_root = fromstring(collected["[Content_Types].xml"])
        relationships_root = fromstring(collected["_rels/.rels"])
        document_root = fromstring(collected[office_xml])
        if content_root.tag != f"{ns_content}Types" or relationships_root.tag != f"{ns_rels}Relationships":
            return False
        if is_docx:
            valid_document_root = document_root.tag == "{http://schemas.openxmlformats.org/wordprocessingml/2006/main}document"
            has_document_body = document_root.find("{http://schemas.openxmlformats.org/wordprocessingml/2006/main}body") is not None
        else:
            valid_document_root = document_root.tag == "{http://schemas.openxmlformats.org/spreadsheetml/2006/main}workbook"
            has_document_body = document_root.find("{http://schemas.openxmlformats.org/spreadsheetml/2006/main}sheets") is not None
        if not valid_document_root or not has_document_body:
            return False
        matching_override = any(
            item.attrib.get("PartName") == f"/{office_xml}"
            and item.attrib.get("ContentType") == expected_content_type
            for item in content_root.findall(f"{ns_content}Override")
        )
        matching_relationship = any(
            item.attrib.get("Type", "").endswith("/officeDocument")
            and item.attrib.get("Target", "").lstrip("/") == office_xml
            for item in relationships_root.findall(f"{ns_rels}Relationship")
        )
        if not (matching_override and matching_relationship):
            return False
        if is_docx:
            return True

        rels_root = fromstring(collected[workbook_rels])
        if rels_root.tag != f"{ns_rels}Relationships":
            return False
        relationship_ns = "{http://schemas.openxmlformats.org/officeDocument/2006/relationships}"
        workbook_sheets = document_root.findall("{http://schemas.openxmlformats.org/spreadsheetml/2006/main}sheets/{http://schemas.openxmlformats.org/spreadsheetml/2006/main}sheet")
        if not workbook_sheets:
            return False
        worksheet_relationships = {
            item.attrib.get("Id"): item
            for item in rels_root.findall(f"{ns_rels}Relationship")
            if item.attrib.get("Type", "").endswith("/worksheet")
        }
        for sheet in workbook_sheets:
            relationship = worksheet_relationships.get(sheet.attrib.get(f"{relationship_ns}id"))
            if relationship is None:
                return False
            target = relationship.attrib.get("Target", "")
            worksheet_path = posixpath.normpath(target.lstrip("/") if target.startswith("/") else posixpath.join("xl", target))
            if worksheet_path.startswith("../") or worksheet_path not in collected:
                return False
            worksheet_root = fromstring(collected[worksheet_path])
            if worksheet_root.tag != "{http://schemas.openxmlformats.org/spreadsheetml/2006/main}worksheet":
                return False
            if not any(
                item.attrib.get("PartName") == f"/{worksheet_path}"
                and item.attrib.get("ContentType") == "application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"
                for item in content_root.findall(f"{ns_content}Override")
            ):
                return False
        return True
    except Exception:
        # Includes malformed ZIP records, CRC failures, invalid XML and parser errors.
        return False


def _validate_file(file_obj: Any) -> tuple[str, str, int, bytes]:
    original = getattr(file_obj, "name", "")
    if not isinstance(original, str) or not original.strip():
        raise StorageInvalidFileError("A filename is required.")
    extension = PurePosixPath(original.replace("\\", "/")).suffix.lower()
    expected = _ALLOWED_TYPES.get(extension)
    if expected is None:
        raise StorageUnsupportedFileTypeError("File extension is not allowed.")
    declared = getattr(file_obj, "content_type", None) or getattr(file_obj, "_content_type", None)
    # Django UploadedFile.content_type is untrusted input; it is checked against
    # the extension and then independently checked against the content signature.
    if declared != expected[0]:
        raise StorageInvalidFileError("Declared MIME type does not match the file extension.")
    size = _file_size(file_obj)
    if size <= 0:
        raise StorageInvalidFileError("Empty files are not allowed.")
    if size > MAX_FILE_SIZE:
        raise StorageFileTooLargeError("File exceeds the 10 MB size limit.")
    data = _read_bytes(file_obj)
    if len(data) != size or len(data) > MAX_FILE_SIZE:
        raise StorageInvalidFileError("File size changed or could not be verified.")
    _validate_content(data, extension)
    return extension, expected[0], size, data


def _safe_original_filename(name: str) -> str:
    name = name.replace("\\", "/").split("/")[-1]
    name = "".join(ch for ch in name if ch.isprintable() and ch not in "\r\n\x00")
    name = name.strip(" .")[:255]
    if not name or name in (".", ".."):
        raise StorageInvalidFileError("Filename is invalid.")
    return name


class SupabaseStorageService:
    """Central storage API. Authorization must be completed by the caller."""

    def __init__(self, client=None):
        self._client = client

    @property
    def client(self):
        if self._client is None:
            self._client = _configured_client()
        return self._client

    @property
    def bucket(self) -> str:
        bucket = getattr(settings, "SUPABASE_STORAGE_BUCKET", "protrack-uploads")
        if not bucket or bucket != bucket.strip() or "/" in bucket:
            raise StorageConfigurationError("Supabase Storage bucket configuration is invalid.")
        return bucket

    def build_path(self, *, tenant_id, category: str, related_id=None, extension: str) -> str:
        tenant = _uuid(tenant_id, "tenant")
        if category not in _CATEGORY_LAYOUTS:
            raise StorageInvalidPathError("Storage category is not supported.")
        if extension.lower() not in _ALLOWED_TYPES:
            raise StorageUnsupportedFileTypeError("File extension is not allowed.")
        branch, needs_related = _CATEGORY_LAYOUTS[category]
        object_id = uuid.uuid4()
        if category == "logos":
            return f"tenants/{tenant}/logos/{object_id}{extension.lower()}"
        if needs_related and related_id is None:
            raise StorageInvalidPathError("A related record UUID is required for this category.")
        related = _uuid(related_id, "related record")
        child = {
            "suppliers": f"suppliers/{related}/documents",
            "rfqs": f"rfqs/{related}/quotations",
            "purchase-orders": f"purchase-orders/{related}/documents",
            "procurement-activities": f"procurement-activities/{related}/documents",
        }[branch]
        return f"tenants/{tenant}/{child}/{object_id}{extension.lower()}"

    @staticmethod
    def validate_path(path: str) -> str:
        if not isinstance(path, str) or not path or len(path) > 1024:
            raise StorageInvalidPathError("Storage object path is invalid.")
        if "\\" in path or "%" in path or "\x00" in path:
            raise StorageInvalidPathError("Storage object path is invalid.")
        parts = path.split("/")
        if any(part in ("", ".", "..") for part in parts) or len(parts) < 4 or parts[0] != "tenants":
            raise StorageInvalidPathError("Storage object path is invalid.")
        try:
            uuid.UUID(parts[1])
        except ValueError:
            raise StorageInvalidPathError("Storage object path is invalid.") from None
        extension = PurePosixPath(parts[-1]).suffix.lower()
        if extension not in _ALLOWED_TYPES:
            raise StorageInvalidPathError("Storage object path is invalid.")
        try:
            uuid.UUID(parts[-1][:-len(extension)])
        except ValueError:
            raise StorageInvalidPathError("Storage object path is invalid.") from None
        layouts = (
            (4, "logos"),
            (6, "suppliers"),
            (6, "rfqs"),
            (6, "purchase-orders"),
            (6, "procurement-activities"),
        )
        valid_layout = False
        for length, marker in layouts:
            if len(parts) == length and parts[2] == marker:
                try:
                    if length == 4 or (uuid.UUID(parts[3]) and parts[4] in ("documents", "quotations")):
                        valid_layout = True
                except ValueError:
                    pass
        # Further restrict the branch names and path templates.
        if len(parts) == 6:
            valid_layout = (
                parts[2:4] == ["suppliers", parts[3]] and parts[4] == "documents"
                or parts[2:4] == ["rfqs", parts[3]] and parts[4] == "quotations"
                or parts[2:4] == ["purchase-orders", parts[3]] and parts[4] == "documents"
                or parts[2:4] == ["procurement-activities", parts[3]] and parts[4] == "documents"
            )
            try:
                uuid.UUID(parts[3])
            except ValueError:
                valid_layout = False
        if not valid_layout:
            raise StorageInvalidPathError("Storage object path is invalid.")
        return path

    @classmethod
    def validate_tenant_path(cls, path: str, tenant_id) -> str:
        path = cls.validate_path(path)
        authorized_tenant = _uuid(tenant_id, "tenant")
        path_tenant = uuid.UUID(path.split("/", 2)[1])
        if path_tenant != authorized_tenant:
            raise StorageInvalidPathError("Storage object does not belong to the authorized tenant.")
        return path

    def upload_file(self, file_obj, *, tenant_id, category: str, related_id=None, metadata=None) -> dict:
        if category == "logos":
            original_name = getattr(file_obj, "name", None)
            if isinstance(original_name, str) and original_name.strip():
                extension = PurePosixPath(original_name.replace("\\", "/")).suffix.lower()
                if extension not in _LOGO_EXTENSIONS:
                    raise StorageUnsupportedFileTypeError(
                        "Only PNG, JPEG, and WEBP images are supported for logos."
                    )
        extension, content_type, size, data = _validate_file(file_obj)
        if category == "logos" and extension not in _LOGO_EXTENSIONS:
            raise StorageUnsupportedFileTypeError(
                "Only PNG, JPEG, and WEBP images are supported for logos."
            )
        original = _safe_original_filename(file_obj.name)
        path = self.build_path(tenant_id=tenant_id, category=category, related_id=related_id, extension=extension)
        safe_metadata = {}
        if metadata:
            if not isinstance(metadata, dict) or any(not isinstance(k, str) or not _SAFE_METADATA_KEY.fullmatch(k) for k in metadata):
                raise StorageInvalidFileError("Metadata keys are invalid.")
            safe_metadata = {k: str(v)[:256] for k, v in metadata.items()}
        safe_metadata["original_filename"] = original
        try:
            response = self.client.storage.from_(self.bucket).upload(
                path, data,
                file_options={"content-type": content_type, "upsert": "false", "metadata": safe_metadata},
            )
            response_error = getattr(response, "error", None)
            if response_error is None and isinstance(response, dict):
                response_error = response.get("error")
            if response_error:
                raise RuntimeError("storage operation returned an error")
        except Exception:
            logger.error("Supabase Storage upload failed for a generated object path.")
            raise StorageUploadError("File upload failed.") from None
        upload_info = self._normalize_upload_response(response, path)
        return {
            "bucket": self.bucket,
            "path": path,
            "original_filename": original,
            "content_type": content_type,
            "size_bytes": size,
            "upload_info": upload_info,
        }

    @staticmethod
    def _normalize_upload_response(response, expected_path: str) -> dict:
        if isinstance(response, dict):
            if response.get("error") is not None:
                raise StorageUploadError("File upload failed.")
            result = response.get("data", response)
            path = result.get("path") if isinstance(result, dict) else None
            full_path = (result.get("full_path") or result.get("fullPath")) if isinstance(result, dict) else None
        else:
            path = getattr(response, "path", None)
            full_path = getattr(response, "full_path", None) or getattr(response, "fullPath", None)
        if not isinstance(path, str) or path != expected_path or not isinstance(full_path, str) or not full_path:
            raise StorageUploadError("Storage returned an incomplete upload response.")
        return {"path": path, "full_path": full_path}

    def create_signed_url(self, path: str, *, tenant_id, expires_in: int = DEFAULT_SIGNED_URL_TTL) -> str:
        path = self.validate_tenant_path(path, tenant_id)
        if type(expires_in) is not int or not 1 <= expires_in <= MAX_SIGNED_URL_TTL:
            raise ValueError(f"Signed URL expiration must be between 1 and {MAX_SIGNED_URL_TTL} seconds.")
        try:
            response = self.client.storage.from_(self.bucket).create_signed_url(path, expires_in)
            if isinstance(response, dict):
                if response.get("error") is not None:
                    raise RuntimeError("storage operation returned an error")
                result = response.get("data", response)
            else:
                result = getattr(response, "data", None)
            url = result.get("signedURL") or result.get("signedUrl") if isinstance(result, dict) else None
            if not url:
                raise RuntimeError("missing signed URL")
            return url
        except Exception:
            logger.error("Supabase Storage signed URL generation failed.")
            raise StorageSignedUrlError("Signed URL generation failed.") from None

    def download_logo(self, path: str, *, tenant_id) -> bytes:
        """Download one tenant-owned logo from the configured private bucket."""
        path = self.validate_tenant_path(path, tenant_id)
        parts = path.split("/")
        if len(parts) != 4 or parts[2] != "logos":
            raise StorageInvalidPathError("Storage object is not a logo.")
        try:
            response = self.client.storage.from_(self.bucket).download(path)
            if isinstance(response, dict):
                if response.get("error") is not None:
                    raise RuntimeError("storage operation returned an error")
                data = response.get("data")
            else:
                data = getattr(response, "data", response)
            if (
                not isinstance(data, (bytes, bytearray, memoryview))
                or not data
                or len(data) > MAX_FILE_SIZE
            ):
                raise RuntimeError("storage operation returned no object bytes")
            return bytes(data)
        except Exception:
            logger.error("Supabase Storage logo download failed.")
            raise StorageDownloadError("Logo could not be retrieved.") from None

    def delete_file(self, path: str, *, tenant_id) -> None:
        path = self.validate_tenant_path(path, tenant_id)
        try:
            response = self.client.storage.from_(self.bucket).remove([path])
            if isinstance(response, dict) and response.get("error") is not None:
                raise RuntimeError("storage operation returned an error")
            result = response.get("data") if isinstance(response, dict) else response
            if isinstance(result, (list, tuple)) and not result:
                raise StorageObjectNotFoundError("Storage object does not exist.")
            if not isinstance(result, (list, tuple)):
                raise RuntimeError("storage operation returned no deleted objects")
            if not all(isinstance(item, dict) and item.get("name") == path for item in result):
                raise RuntimeError("storage operation returned an unexpected deletion response")
        except StorageObjectNotFoundError:
            logger.warning("Supabase Storage object was not found during deletion: %s", path)
            raise
        except Exception:
            logger.error("Supabase Storage deletion failed for object path %s.", path)
            raise StorageDeleteError("File deletion failed.") from None

    def replace_file(self, file_obj, *, tenant_id, category: str, previous_path: str, related_id=None, metadata=None) -> dict:
        previous_path = self.validate_tenant_path(previous_path, tenant_id)
        new_ref = self.upload_file(file_obj, tenant_id=tenant_id, category=category, related_id=related_id, metadata=metadata)
        self.validate_tenant_path(new_ref["path"], tenant_id)
        return {"new": new_ref, "previous": {"bucket": self.bucket, "path": previous_path}}

    def cleanup_replacement(self, replacement: dict, *, tenant_id) -> None:
        """Remove the newly uploaded object if the caller cannot commit its DB update."""
        try:
            if not isinstance(replacement, dict) or not isinstance(replacement.get("new"), dict) or not isinstance(replacement.get("previous"), dict):
                raise StorageInvalidPathError("Replacement references are invalid.")
            new_ref = replacement["new"]
            previous_ref = replacement["previous"]
            if new_ref.get("bucket") != self.bucket or previous_ref.get("bucket") != self.bucket:
                raise StorageInvalidPathError("Replacement bucket does not match configured Storage bucket.")
            self.validate_tenant_path(new_ref.get("path"), tenant_id)
            self.validate_tenant_path(previous_ref.get("path"), tenant_id)
            self.delete_file(new_ref["path"], tenant_id=tenant_id)
        except StorageDeleteError:
            logger.error("Replacement cleanup failed; retry required for generated object path %s.", replacement.get("new", {}).get("path", "unknown"))
            raise
