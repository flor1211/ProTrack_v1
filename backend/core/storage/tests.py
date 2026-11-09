import io
import sys
import types
import uuid
import zipfile
from dataclasses import dataclass
from unittest.mock import Mock, patch

from PIL import Image
from django.test import SimpleTestCase, override_settings
from pypdf import PdfWriter

from .service import (
    MAX_SIGNED_URL_TTL,
    StorageConfigurationError,
    StorageDeleteError,
    StorageDownloadError,
    StorageFileTooLargeError,
    StorageInvalidFileError,
    StorageInvalidPathError,
    StorageObjectNotFoundError,
    StorageSignedUrlError,
    StorageUnsupportedFileTypeError,
    StorageUploadError,
    SupabaseStorageService,
    _configured_client,
    _valid_ooxml,
    _valid_ole_office,
)

TENANT_ID = uuid.UUID("6d526c41-6e53-4966-9efb-44845da18217")
OTHER_TENANT_ID = uuid.UUID("3a419526-fcc5-41c2-a840-9445b5ab1dc4")
CONTENT_TYPES_NS = "http://schemas.openxmlformats.org/package/2006/content-types"
RELS_NS = "http://schemas.openxmlformats.org/package/2006/relationships"
WORD_NS = "http://schemas.openxmlformats.org/wordprocessingml/2006/main"
SHEET_NS = "http://schemas.openxmlformats.org/spreadsheetml/2006/main"


@dataclass
class UploadResponse:
    """Mirrors the attribute response returned by supabase-py UploadResponse."""
    path: str
    full_path: str

    @property
    def fullPath(self):
        return self.full_path


def png_bytes():
    result = io.BytesIO()
    Image.new("RGB", (2, 2), "red").save(result, format="PNG")
    return result.getvalue()


def image_bytes(image_format):
    result = io.BytesIO()
    Image.new("RGB", (2, 2), "red").save(result, format=image_format)
    return result.getvalue()


def pdf_bytes():
    writer = PdfWriter()
    writer.add_blank_page(width=72, height=72)
    result = io.BytesIO()
    writer.write(result)
    return result.getvalue()


def ooxml_bytes(extension, *, extra_files=None, compression=zipfile.ZIP_STORED):
    is_docx = extension == ".docx"
    office_path = "word/document.xml" if is_docx else "xl/workbook.xml"
    main_type = (
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"
        if is_docx else
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"
    )
    if is_docx:
        root = f'<w:document xmlns:w="{WORD_NS}"><w:body/></w:document>'
        content_types = f'<Types xmlns="{CONTENT_TYPES_NS}"><Override PartName="/{office_path}" ContentType="{main_type}"/></Types>'
    else:
        root = (
            f'<workbook xmlns="{SHEET_NS}" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">'
            '<sheets><sheet name="Sheet1" sheetId="1" r:id="rIdSheet1"/></sheets></workbook>'
        )
        content_types = (
            f'<Types xmlns="{CONTENT_TYPES_NS}"><Override PartName="/{office_path}" ContentType="{main_type}"/>'
            '<Override PartName="/xl/worksheets/sheet1.xml" '
            'ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>'
        )
    rels = (
        f'<Relationships xmlns="{RELS_NS}"><Relationship Id="rId1" '
        f'Type="{RELS_NS}/officeDocument" Target="{office_path}"/></Relationships>'
    )
    values = {
        "[Content_Types].xml": content_types,
        "_rels/.rels": rels,
        office_path: root,
    }
    if not is_docx:
        values.update({
            "xl/_rels/workbook.xml.rels": (
                f'<Relationships xmlns="{RELS_NS}"><Relationship Id="rIdSheet1" '
                f'Type="{RELS_NS}/worksheet" Target="worksheets/sheet1.xml"/></Relationships>'
            ),
            "xl/worksheets/sheet1.xml": f'<worksheet xmlns="{SHEET_NS}"><sheetData/></worksheet>',
        })
    values.update(extra_files or {})
    result = io.BytesIO()
    with zipfile.ZipFile(result, "w", compression=compression) as archive:
        for name, content in values.items():
            archive.writestr(name, content)
    return result.getvalue()


def corrupt_zip_member(data, member_name):
    result = bytearray(data)
    with zipfile.ZipFile(io.BytesIO(data)) as archive:
        info = archive.getinfo(member_name)
        offset = info.header_offset
        name_length = int.from_bytes(result[offset + 26:offset + 28], "little")
        extra_length = int.from_bytes(result[offset + 28:offset + 30], "little")
        content_offset = offset + 30 + name_length + extra_length
        result[content_offset] ^= 0x01
    return bytes(result)


class Uploaded(io.BytesIO):
    def __init__(self, name="logo.png", content=None, content_type="image/png", size=None):
        content = png_bytes() if content is None else content
        super().__init__(content)
        self.name = name
        self.content_type = content_type
        self.size = len(content) if size is None else size


class SupabaseStorageServiceTests(SimpleTestCase):
    def setUp(self):
        self.bucket = Mock()
        self.storage = Mock()
        self.storage.from_.return_value = self.bucket
        self.client = Mock(storage=self.storage)
        self.service = SupabaseStorageService(client=self.client)

    def tearDown(self):
        _configured_client.cache_clear()

    def logo_path(self, tenant=TENANT_ID):
        return f"tenants/{tenant}/logos/{uuid.uuid4()}.png"

    def mock_upload_success(self, path=None):
        path = path or self.logo_path()
        self.bucket.upload.return_value = UploadResponse(path, f"protrack-uploads/{path}")
        return path

    @override_settings(SUPABASE_URL="", SUPABASE_SERVICE_ROLE_KEY="")
    def test_missing_configuration_has_sanitized_error(self):
        _configured_client.cache_clear()
        with self.assertRaises(StorageConfigurationError) as caught:
            _configured_client()
        self.assertNotIn("service_role", str(caught.exception))

    @override_settings(
        SUPABASE_URL="https://project.supabase.co",
        SUPABASE_SERVICE_ROLE_KEY="backend-only-service-role",
    )
    def test_client_initialization_uses_server_service_role_key(self):
        create_client = Mock(return_value=self.client)
        fake_module = types.ModuleType("supabase")
        fake_module.create_client = create_client
        with patch.dict(sys.modules, {"supabase": fake_module}):
            _configured_client.cache_clear()
            self.assertIs(_configured_client(), self.client)
        create_client.assert_called_once_with("https://project.supabase.co", "backend-only-service-role")

    @override_settings(
        SUPABASE_URL="https://project.supabase.co",
        SUPABASE_SERVICE_ROLE_KEY="backend-only-service-role",
    )
    def test_client_initialization_error_does_not_leak_key(self):
        fake_module = types.ModuleType("supabase")
        fake_module.create_client = Mock(side_effect=RuntimeError("backend-only-service-role"))
        with patch.dict(sys.modules, {"supabase": fake_module}):
            _configured_client.cache_clear()
            with self.assertLogs("core.storage.service", level="ERROR") as captured:
                with self.assertRaises(StorageConfigurationError) as caught:
                    _configured_client()
        self.assertNotIn("backend-only-service-role", str(captured.output))
        self.assertNotIn("backend-only-service-role", str(caught.exception))

    def test_successful_upload_normalizes_actual_sdk_attributes(self):
        self.bucket.upload.side_effect = lambda path, *_args, **_kwargs: UploadResponse(path, f"protrack-uploads/{path}")
        result = self.service.upload_file(Uploaded(), tenant_id=TENANT_ID, category="logos")
        self.assertEqual(result["bucket"], "protrack-uploads")
        self.assertEqual(result["upload_info"]["path"], result["path"])
        self.assertEqual(result["upload_info"]["full_path"], f"protrack-uploads/{result['path']}")
        self.assertEqual(result["original_filename"], "logo.png")
        self.assertEqual(result["content_type"], "image/png")
        self.assertEqual(self.bucket.upload.call_args.kwargs["file_options"]["upsert"], "false")
        self.assertNotIn("public", result)

    def test_logo_category_accepts_all_supported_image_formats(self):
        self.bucket.upload.side_effect = lambda path, *_args, **_kwargs: UploadResponse(
            path, f"protrack-uploads/{path}"
        )
        for name, image_format, mime in (
            ("logo.png", "PNG", "image/png"),
            ("logo.jpg", "JPEG", "image/jpeg"),
            ("logo.jpeg", "JPEG", "image/jpeg"),
            ("logo.webp", "WEBP", "image/webp"),
        ):
            with self.subTest(name=name):
                uploaded = Uploaded(name, image_bytes(image_format), mime)
                result = self.service.upload_file(
                    uploaded, tenant_id=TENANT_ID, category="logos"
                )
                self.assertEqual(result["content_type"], mime)

    def test_logo_category_rejects_document_formats_before_storage_upload(self):
        for name, mime in (
            ("logo.pdf", "application/pdf"),
            ("logo.doc", "application/msword"),
            ("logo.docx", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"),
            ("logo.xls", "application/vnd.ms-excel"),
            ("logo.xlsx", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"),
        ):
            with self.subTest(name=name), self.assertRaises(StorageUnsupportedFileTypeError):
                self.service.upload_file(
                    Uploaded(name, b"document-bytes", mime),
                    tenant_id=TENANT_ID,
                    category="logos",
                )
        self.bucket.upload.assert_not_called()

    def test_upload_supports_documented_dictionary_response(self):
        def upload(path, *_args, **_kwargs):
            return {"data": {"path": path, "fullPath": f"protrack-uploads/{path}"}, "error": None}
        self.bucket.upload.side_effect = upload
        result = self.service.upload_file(Uploaded(), tenant_id=TENANT_ID, category="logos")
        self.assertEqual(result["upload_info"]["path"], result["path"])

    def test_upload_rejects_error_and_incomplete_responses(self):
        for response in (
            {"data": None, "error": "denied"},
            None,
            UploadResponse("wrong/path.png", "bucket/wrong/path.png"),
        ):
            with self.subTest(response=response):
                self.bucket.upload.return_value = response
                with self.assertRaises(StorageUploadError):
                    self.service.upload_file(Uploaded(), tenant_id=TENANT_ID, category="logos")

    def test_successful_signed_url_dictionary_response(self):
        path = self.logo_path()
        self.bucket.create_signed_url.return_value = {"signedURL": "https://signed.test/x", "signedUrl": "https://signed.test/x"}
        self.assertEqual(self.service.create_signed_url(path, tenant_id=TENANT_ID, expires_in=60), "https://signed.test/x")
        self.bucket.create_signed_url.assert_called_once_with(path, 60)

    def test_signed_url_accepts_nested_response_and_rejects_incomplete_response(self):
        path = self.logo_path()
        self.bucket.create_signed_url.return_value = {"data": {"signedUrl": "https://signed.test/nested"}, "error": None}
        self.assertEqual(self.service.create_signed_url(path, tenant_id=TENANT_ID), "https://signed.test/nested")
        self.bucket.create_signed_url.return_value = {"signedURL": None}
        with self.assertRaises(StorageSignedUrlError):
            self.service.create_signed_url(path, tenant_id=TENANT_ID)

    def test_delete_accepts_sdk_list_response(self):
        path = self.logo_path()
        self.bucket.remove.return_value = [{"name": path, "id": "deleted-id"}]
        self.service.delete_file(path, tenant_id=TENANT_ID)
        self.bucket.remove.assert_called_once_with([path])

    def test_delete_accepts_wrapped_list_response(self):
        path = self.logo_path()
        self.bucket.remove.return_value = {"data": [{"name": path}], "error": None}
        self.service.delete_file(path, tenant_id=TENANT_ID)

    def test_delete_rejects_error_incomplete_and_missing_object_responses(self):
        path = self.logo_path()
        for response in ({"data": None, "error": "denied"}, None, [], {"data": []}, [{"name": "other/path.png"}]):
            with self.subTest(response=response):
                self.bucket.remove.return_value = response
                error_type = StorageObjectNotFoundError if response in ([], {"data": []}) else StorageDeleteError
                with self.assertRaises(error_type):
                    self.service.delete_file(path, tenant_id=TENANT_ID)

    def test_path_validation_allows_same_tenant_and_rejects_other_tenant(self):
        path = self.logo_path()
        self.assertEqual(self.service.validate_tenant_path(path, TENANT_ID), path)
        with self.assertRaises(StorageInvalidPathError):
            self.service.validate_tenant_path(path, OTHER_TENANT_ID)
        with self.assertRaises(StorageInvalidPathError):
            self.service.validate_tenant_path(path, None)

    def test_cross_tenant_signed_url_is_rejected_before_storage_call(self):
        with self.assertRaises(StorageInvalidPathError):
            self.service.create_signed_url(self.logo_path(OTHER_TENANT_ID), tenant_id=TENANT_ID)
        self.bucket.create_signed_url.assert_not_called()

    def test_download_logo_returns_bytes_from_configured_bucket(self):
        path = self.logo_path()
        expected = png_bytes()
        self.bucket.download.return_value = expected
        self.assertEqual(self.service.download_logo(path, tenant_id=TENANT_ID), expected)
        self.storage.from_.assert_called_once_with("protrack-uploads")
        self.bucket.download.assert_called_once_with(path)

    def test_download_logo_accepts_sdk_wrapped_byte_responses(self):
        path = self.logo_path()
        expected = png_bytes()
        for response in ({"data": expected, "error": None}, types.SimpleNamespace(data=expected)):
            with self.subTest(response_type=type(response).__name__):
                self.bucket.download.return_value = response
                self.assertEqual(self.service.download_logo(path, tenant_id=TENANT_ID), expected)

    def test_download_logo_rejects_cross_tenant_and_non_logo_paths_before_storage(self):
        with self.assertRaises(StorageInvalidPathError):
            self.service.download_logo(self.logo_path(OTHER_TENANT_ID), tenant_id=TENANT_ID)
        document_path = f"tenants/{TENANT_ID}/suppliers/{uuid.uuid4()}/documents/{uuid.uuid4()}.png"
        with self.assertRaises(StorageInvalidPathError):
            self.service.download_logo(document_path, tenant_id=TENANT_ID)
        self.bucket.download.assert_not_called()

    def test_download_logo_sanitizes_sdk_errors_and_invalid_responses(self):
        path = self.logo_path()
        secret = "service-role-secret-value"
        for response in (None, {"data": None, "error": secret}, b""):
            with self.subTest(response=response):
                self.bucket.download.return_value = response
                with self.assertLogs("core.storage.service", level="ERROR") as captured:
                    with self.assertRaises(StorageDownloadError) as caught:
                        self.service.download_logo(path, tenant_id=TENANT_ID)
                self.assertNotIn(secret, str(captured.output))
                self.assertNotIn(secret, str(caught.exception))

    def test_cross_tenant_delete_is_rejected_before_storage_call(self):
        with self.assertRaises(StorageInvalidPathError):
            self.service.delete_file(self.logo_path(OTHER_TENANT_ID), tenant_id=TENANT_ID)
        self.bucket.remove.assert_not_called()

    def test_cross_tenant_replace_is_rejected_before_upload(self):
        with self.assertRaises(StorageInvalidPathError):
            self.service.replace_file(
                Uploaded(), tenant_id=TENANT_ID, category="logos",
                previous_path=self.logo_path(OTHER_TENANT_ID),
            )
        self.bucket.upload.assert_not_called()

    def test_cross_tenant_cleanup_rejects_old_or_new_path(self):
        for new_tenant, old_tenant in ((OTHER_TENANT_ID, TENANT_ID), (TENANT_ID, OTHER_TENANT_ID)):
            replacement = {
                "new": {"bucket": "protrack-uploads", "path": self.logo_path(new_tenant)},
                "previous": {"bucket": "protrack-uploads", "path": self.logo_path(old_tenant)},
            }
            with self.subTest(new_tenant=new_tenant, old_tenant=old_tenant), self.assertRaises(StorageInvalidPathError):
                self.service.cleanup_replacement(replacement, tenant_id=TENANT_ID)
        self.bucket.remove.assert_not_called()

    def test_valid_replacement_does_not_delete_previous_object(self):
        previous = self.logo_path()
        self.bucket.upload.side_effect = lambda path, *_args, **_kwargs: UploadResponse(path, f"protrack-uploads/{path}")
        replacement = self.service.replace_file(Uploaded(), tenant_id=TENANT_ID, category="logos", previous_path=previous)
        self.assertNotEqual(replacement["new"]["path"], previous)
        self.assertEqual(replacement["previous"]["path"], previous)
        self.bucket.remove.assert_not_called()

    def test_cleanup_removes_new_object_only(self):
        new_path, old_path = self.logo_path(), self.logo_path()
        replacement = {
            "new": {"bucket": "protrack-uploads", "path": new_path},
            "previous": {"bucket": "protrack-uploads", "path": old_path},
        }
        self.bucket.remove.return_value = [{"name": new_path}]
        self.service.cleanup_replacement(replacement, tenant_id=TENANT_ID)
        self.bucket.remove.assert_called_once_with([new_path])

    def test_cleanup_failure_is_logged_without_leaking_sdk_error(self):
        new_path, old_path = self.logo_path(), self.logo_path()
        replacement = {
            "new": {"bucket": "protrack-uploads", "path": new_path},
            "previous": {"bucket": "protrack-uploads", "path": old_path},
        }
        self.bucket.remove.side_effect = RuntimeError("service-role-secret-value")
        with self.assertLogs("core.storage.service", level="ERROR") as captured:
            with self.assertRaises(StorageDeleteError):
                self.service.cleanup_replacement(replacement, tenant_id=TENANT_ID)
        self.assertNotIn("service-role-secret-value", str(captured.output))
        self.assertIn(new_path, str(captured.output))

    def test_signed_url_expiry_boundaries(self):
        path = self.logo_path()
        for expiry in (1, MAX_SIGNED_URL_TTL):
            self.bucket.create_signed_url.return_value = {"signedURL": "https://signed.test/x"}
            self.assertEqual(self.service.create_signed_url(path, tenant_id=TENANT_ID, expires_in=expiry), "https://signed.test/x")

    def test_signed_url_expiry_rejects_bool_non_integer_and_out_of_range(self):
        path = self.logo_path()
        for expiry in (True, False, 1.5, "60", 0, -1, MAX_SIGNED_URL_TTL + 1):
            with self.subTest(expiry=expiry), self.assertRaises(ValueError):
                self.service.create_signed_url(path, tenant_id=TENANT_ID, expires_in=expiry)
        self.bucket.create_signed_url.assert_not_called()

    def test_invalid_extension_mime_signature_and_disguised_image(self):
        with self.assertRaises(StorageUnsupportedFileTypeError):
            self.service.upload_file(Uploaded("bad.exe", b"MZ", "application/octet-stream"), tenant_id=TENANT_ID, category="logos")
        with self.assertRaises(StorageInvalidFileError):
            self.service.upload_file(Uploaded(content_type="text/plain"), tenant_id=TENANT_ID, category="logos")
        with self.assertRaises(StorageInvalidFileError):
            self.service.upload_file(Uploaded(content=b"not an image"), tenant_id=TENANT_ID, category="logos")
        fake_png = b"\x89PNG\r\n\x1a\n" + b"not a valid PNG body"
        with self.assertRaises(StorageInvalidFileError):
            self.service.upload_file(Uploaded(content=fake_png), tenant_id=TENANT_ID, category="logos")

    def test_file_size_limit_and_reported_size_mismatch(self):
        oversized = b"x" * (10 * 1024 * 1024 + 1)
        with self.assertRaises(StorageFileTooLargeError):
            self.service.upload_file(Uploaded(content=oversized), tenant_id=TENANT_ID, category="logos")
        with self.assertRaises(StorageInvalidFileError):
            self.service.upload_file(Uploaded(content=png_bytes(), size=1), tenant_id=TENANT_ID, category="logos")

    def test_valid_docx_and_xlsx_structure(self):
        self.assertTrue(_valid_ooxml(ooxml_bytes(".docx"), ".docx"))
        self.assertTrue(_valid_ooxml(ooxml_bytes(".xlsx", extra_files={"xl/worksheets/" : ""}), ".xlsx"))

    def test_malformed_truncated_disguised_and_bad_crc_ooxml_rejected(self):
        for extension in (".docx", ".xlsx"):
            valid = ooxml_bytes(extension)
            with self.subTest(extension=extension):
                self.assertFalse(_valid_ooxml(b"PK\x03\x04truncated", extension))
                self.assertFalse(_valid_ooxml(ooxml_bytes(extension, extra_files={"word/document.xml": "bad"}), extension) if extension == ".docx" else _valid_ooxml(ooxml_bytes(extension, extra_files={"xl/workbook.xml": "bad"}), extension))
                office_xml = "word/document.xml" if extension == ".docx" else "xl/workbook.xml"
                self.assertFalse(_valid_ooxml(corrupt_zip_member(valid, office_xml), extension))

    def test_ooxml_rejects_missing_relationships_and_invalid_xml(self):
        missing_rels = ooxml_bytes(".docx", extra_files={"_rels/.rels": ""})
        invalid_xml = ooxml_bytes(".xlsx", extra_files={"[Content_Types].xml": "<!DOCTYPE x [<!ENTITY e SYSTEM 'file:///etc/passwd'>]><Types/>"})
        self.assertFalse(_valid_ooxml(missing_rels, ".docx"))
        self.assertFalse(_valid_ooxml(invalid_xml, ".xlsx"))

    def test_ooxml_rejects_compression_ratio_and_uncompressed_size_limits(self):
        compressed = ooxml_bytes(
            ".docx", extra_files={"extra.txt": "A" * 500_000}, compression=zipfile.ZIP_DEFLATED
        )
        self.assertFalse(_valid_ooxml(compressed, ".docx"))
        stored = ooxml_bytes(".docx", extra_files={"extra.txt": "B" * 100})
        with patch("core.storage.service.MAX_ZIP_UNCOMPRESSED_SIZE", 200), patch("core.storage.service.MAX_ZIP_COMPRESSION_RATIO", 1000):
            self.assertFalse(_valid_ooxml(stored, ".docx"))

    def test_pdf_structural_validation(self):
        self.bucket.upload.side_effect = lambda path, *_args, **_kwargs: UploadResponse(path, f"protrack-uploads/{path}")
        self.assertEqual(self.service.upload_file(
            Uploaded("record.pdf", pdf_bytes(), "application/pdf"),
            tenant_id=TENANT_ID, category="supplier_documents", related_id=uuid.uuid4(),
        )["content_type"], "application/pdf")
        for content in (b"%PDF-1.7\nnot a pdf", b"not a PDF"):
            with self.assertRaises(StorageInvalidFileError):
                self.service.upload_file(Uploaded("record.pdf", content, "application/pdf"), tenant_id=TENANT_ID, category="logos")

    @patch("olefile.OleFileIO")
    @patch("olefile.isOleFile", return_value=True)
    @patch("xlrd.open_workbook")
    def test_legacy_office_structural_stream_validation(self, open_workbook, is_ole, ole_io):
        fake_ole = ole_io.return_value
        fake_ole.listdir.return_value = [["WordDocument"], ["0Table"], ["Workbook"]]
        fake_ole.get_size.return_value = 64
        fib = bytearray(32)
        fib[:4] = b"\xec\xa5\xc1\x00"
        fib[24:28] = (32).to_bytes(4, "little")
        fib[28:32] = (40).to_bytes(4, "little")
        fake_ole.openstream.return_value = io.BytesIO(fib)
        self.assertTrue(_valid_ole_office(b"OLE", ".doc"))
        open_workbook.return_value.nsheets = 1
        self.assertTrue(_valid_ole_office(b"OLE", ".xls"))
        open_workbook.assert_called_once_with(file_contents=b"OLE", on_demand=False)
        fake_ole.listdir.return_value = [["Workbook"]]
        self.assertFalse(_valid_ole_office(b"OLE", ".doc"))

    def test_pdf_header_only_and_non_ole_documents_are_rejected(self):
        with self.assertRaises(StorageInvalidFileError):
            self.service.upload_file(Uploaded("x.pdf", b"%PDF-1.7", "application/pdf"), tenant_id=TENANT_ID, category="logos")
        for name, mime in (("x.doc", "application/msword"), ("x.xls", "application/vnd.ms-excel")):
            with self.assertRaises(StorageInvalidFileError):
                self.service.upload_file(Uploaded(name, b"not an OLE document", mime), tenant_id=TENANT_ID, category="logos")

    def test_invalid_storage_paths_and_tenant_uuid(self):
        for path in (
            "../private/file.pdf",
            f"tenants/{TENANT_ID}/logos/../{uuid.uuid4()}.png",
            f"tenants/{TENANT_ID}/logos/%2e%2e.png",
            "other-bucket/path/file.png",
        ):
            with self.subTest(path=path), self.assertRaises(StorageInvalidPathError):
                self.service.validate_path(path)
        with self.assertRaises(StorageInvalidPathError):
            self.service.build_path(tenant_id="tenant/../other", category="logos", extension=".png")

    def test_service_role_secret_not_exposed_in_operation_errors_or_logs(self):
        secret = "service-role-secret-value"
        for operation in ("upload", "sign", "delete"):
            with self.subTest(operation=operation):
                if operation == "upload":
                    self.bucket.upload.side_effect = RuntimeError(secret)
                    call = lambda: self.service.upload_file(Uploaded(), tenant_id=TENANT_ID, category="logos")
                elif operation == "sign":
                    self.bucket.create_signed_url.side_effect = RuntimeError(secret)
                    call = lambda: self.service.create_signed_url(self.logo_path(), tenant_id=TENANT_ID)
                else:
                    self.bucket.remove.side_effect = RuntimeError(secret)
                    call = lambda: self.service.delete_file(self.logo_path(), tenant_id=TENANT_ID)
                error_type = {"upload": StorageUploadError, "sign": StorageSignedUrlError, "delete": StorageDeleteError}[operation]
                with self.assertLogs("core.storage.service", level="ERROR") as captured:
                    with self.assertRaises(error_type) as caught:
                        call()
                self.assertNotIn(secret, str(captured.output))
                self.assertNotIn(secret, str(caught.exception))

