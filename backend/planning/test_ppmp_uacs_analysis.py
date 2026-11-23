import json
from datetime import date
from decimal import Decimal
from types import SimpleNamespace
from uuid import uuid4
from unittest.mock import Mock, patch

from django.test import TestCase, override_settings
import grpc
import google.generativeai as genai
from google.api_core.exceptions import (
    DeadlineExceeded,
    GatewayTimeout,
    PermissionDenied,
)
from rest_framework.test import APIRequestFactory, force_authenticate

from compliance.models import ItemCategorization, UACSObjectCode
from compliance.uacs_service import eligible_uacs_object_codes
from departments.models import Department
from planning.models import DepartmentBudget, FiscalYear, PPMP, PPMPItem, PPMPUACSAnalysis
from planning.uacs_analysis_service import (
    InvalidAIRecommendation,
    MissingPPMPContext,
    NoEligibleUACSCandidates,
    build_ppmp_uacs_context,
    rank_uacs_candidates,
    recommend_uacs_object_code,
    retrieve_ranked_uacs_candidates,
)
from planning.views import analyze_ppmp_uacs, ppmp_uacs_analysis
from tenants.models import Tenant
from users.models import User


class PPMPUACSAnalysisTests(TestCase):
    def setUp(self):
        self.tenant = Tenant.objects.create(
            organization_name="UACS analysis tenant",
            subdomain="uacs-analysis-tenant",
        )
        self.department = Department.objects.create(
            tenant=self.tenant,
            name="Planning",
            code="PLAN",
        )
        self.user = self.make_user("analysis-head", self.tenant, self.department, "DEPARTMENT_HEAD")
        fiscal_year = FiscalYear.objects.create(
            tenant=self.tenant,
            year=2026,
            start_date=date(2026, 1, 1),
            end_date=date(2026, 12, 31),
            is_active=True,
        )
        self.budget = DepartmentBudget.objects.create(
            tenant=self.tenant,
            department=self.department,
            fiscal_year=fiscal_year,
            source_of_funds="General Fund",
        )
        self.ppmp = PPMP.objects.create(
            tenant=self.tenant,
            department=self.department,
            department_budget=self.budget,
            created_by=self.user,
            fiscal_year=2026,
            project_description="Acquire office computers and monitors",
            remarks="Equip staff workstations",
        )
        self.item = PPMPItem.objects.create(
            ppmp=self.ppmp,
            requested_product_name="Desktop computer",
            specification="Business desktop with monitor",
            reason="Staff workstations",
            quantity=5,
            unit="set",
            estimated_unit_cost=Decimal("50000.00"),
        )
        self.second_item = PPMPItem.objects.create(
            ppmp=self.ppmp,
            requested_product_name="Monitor",
            specification="Large display for workstation",
            reason="Staff workstation equipment",
            quantity=5,
            unit="unit",
            estimated_unit_cost=Decimal("12000.00"),
        )
        self.code_one = self.make_code(1, "Computers and Peripherals", "Equipment")
        self.code_two = self.make_code(2, "Office Supplies", "Office Supplies")
        self.sub_code_one = self.make_sub_object_code(
            self.code_one, 1, "Computer Equipment"
        )
        self.sub_code_two = self.make_sub_object_code(
            self.code_two, 2, "Office Supply Items"
        )
        self.factory = APIRequestFactory()

    def make_user(self, username, tenant, department, role):
        return User.objects.create_user(
            username=username,
            password="test-password",
            tenant=tenant,
            department=department,
            role=role,
        )

    def make_code(
        self,
        row,
        description,
        group_name,
        status=None,
        current=True,
        selectable=True,
        level=UACSObjectCode.LEVEL_OBJECT_CODE,
    ):
        row_base = row * 10
        group = UACSObjectCode.objects.create(
            level=UACSObjectCode.LEVEL_GROUP,
            classification="Expenses",
            sub_class="Capital Outlays",
            group=group_name,
            uacs_code=f"506{row:03d}0000",
            source_file="reference.xlsx",
            source_version="analysis-test",
            source_row_number=row_base,
            source_sha256="c" * 64,
        )
        return UACSObjectCode.objects.create(
            level=level,
            parent=group,
            classification="Expenses",
            sub_class="Capital Outlays",
            group=group_name,
            object_code=description,
            sub_object_code="Child record" if level == UACSObjectCode.LEVEL_SUB_OBJECT_CODE else "",
            uacs_code=f"506{row:03d}0100",
            status=status,
            is_current=current,
            is_selectable=selectable,
            source_file="reference.xlsx",
            source_version="analysis-test",
            source_row_number=row_base + 1,
            source_sha256="c" * 64,
        )

    def make_sub_object_code(
        self,
        parent,
        row,
        description,
        status=UACSObjectCode.STATUS_ACTIVE,
        current=True,
    ):
        return UACSObjectCode.objects.create(
            level=UACSObjectCode.LEVEL_SUB_OBJECT_CODE,
            parent=parent,
            classification=parent.classification,
            sub_class=parent.sub_class,
            group=parent.group,
            object_code=parent.object_code,
            sub_object_code=description,
            uacs_code=f"506{row:03d}0101",
            status=status,
            is_current=current,
            is_selectable=False,
            source_file="reference.xlsx",
            source_version="analysis-test",
            source_row_number=100 + row,
            source_sha256="d" * 64,
        )

    def call_post(self, user=None, ppmp=None):
        target = ppmp or self.ppmp
        request = self.factory.post(f"/api/planning/{target.pk}/analyze-uacs/", {}, format="json")
        force_authenticate(request, user=user or self.user)
        return analyze_ppmp_uacs(request, target.pk)

    def test_context_collects_whole_ppmp_and_all_item_details(self):
        self.ppmp.proposed_procurement_classification = "GOODS"
        self.ppmp.final_procurement_classification = "CONSULTING_SERVICES"
        self.ppmp.save(update_fields=[
            "proposed_procurement_classification",
            "final_procurement_classification",
        ])
        context = build_ppmp_uacs_context(self.ppmp)

        self.assertEqual(context["project_description"], "Acquire office computers and monitors")
        self.assertEqual(context["purpose_or_justification"], "Equip staff workstations")
        self.assertEqual(len(context["items"]), 2)
        item_context = {entry["name"]: entry for entry in context["items"]}
        self.assertEqual(item_context["Desktop computer"]["specification"], "Business desktop with monitor")
        self.assertEqual(item_context["Desktop computer"]["quantity"], 5)
        self.assertEqual(item_context["Desktop computer"]["estimated_total_cost"], "250000.00")
        self.assertIn("Monitor", item_context)
        self.assertNotIn("procurement_classification_context", context)

    def test_context_and_api_reject_ppmp_without_items(self):
        self.ppmp.items.all().delete()
        with self.assertRaises(MissingPPMPContext):
            build_ppmp_uacs_context(self.ppmp)

        with patch("planning.views.retrieve_ranked_uacs_candidates") as retrieve:
            response = self.call_post()
        self.assertEqual(response.status_code, 400)
        self.assertEqual(response.data["error_code"], "MISSING_PPMP_CONTEXT")
        retrieve.assert_not_called()

    def test_candidate_retrieval_filters_using_shared_eligibility_and_ranks(self):
        inactive = self.make_code(
            3,
            "Desktop Computer",
            "Computers",
            status=UACSObjectCode.STATUS_INACTIVE,
        )
        context = build_ppmp_uacs_context(self.ppmp)
        ranked = retrieve_ranked_uacs_candidates(context, limit=1)

        self.assertEqual(eligible_uacs_object_codes().count(), 2)
        self.assertEqual(len(ranked), 1)
        self.assertEqual(ranked[0], self.code_one)
        self.assertNotIn(inactive, ranked)

    def test_candidate_rank_prefers_description_and_group_overlap(self):
        context = {
            "project_description": "Acquire desktop computers",
            "purpose_or_justification": "Equip computer lab",
            "items": [{"name": "Desktop computer"}],
        }

        ranked = rank_uacs_candidates(context, [self.code_two, self.code_one])

        self.assertEqual(ranked[0], self.code_one)

    @override_settings(GEMINI_UACS_TIMEOUT_SECONDS=73)
    @patch("planning.uacs_analysis_service.genai.GenerativeModel")
    @patch("planning.uacs_analysis_service.genai.configure")
    def test_gemini_accepts_valid_pair_and_uses_configured_timeout(self, configure, model_class):
        model_class.return_value.generate_content.return_value.text = json.dumps({
            "object_code_candidate_id": str(self.code_one.pk),
            "sub_object_code_candidate_id": str(self.sub_code_one.pk),
            "reasoning": "The plan is for computer equipment.",
            "recommendation_status": "RECOMMENDED",
        })

        result = recommend_uacs_object_code(
            {"project_description": "Computers"}, [self.code_one]
        )

        self.assertEqual(result["recommended_uacs_object_code"], self.code_one)
        self.assertEqual(result["recommended_uacs_sub_object_code"], self.sub_code_one)
        self.assertEqual(result["recommendation_status"], "RECOMMENDED")
        configure.assert_called_once()
        model_class.return_value.generate_content.assert_called_once()
        kwargs = model_class.return_value.generate_content.call_args.kwargs
        self.assertEqual(kwargs["request_options"]["timeout"], 73)

        generation_config = model_class.call_args.kwargs["generation_config"]
        self.assertEqual(generation_config["response_mime_type"], "application/json")
        self.assertEqual(generation_config["max_output_tokens"], 512)
        self.assertEqual(
            set(generation_config["response_schema"]["required"]),
            {
                "object_code_candidate_id",
                "sub_object_code_candidate_id",
                "reasoning",
                "recommendation_status",
            },
        )

    def _recommend_mock_response(self, text, *, candidates=None):
        model = SimpleNamespace(generate_content=Mock(return_value=SimpleNamespace(
            text=text,
            candidates=candidates or [],
        )))
        with patch("planning.uacs_analysis_service.genai.configure"), patch(
            "planning.uacs_analysis_service.genai.GenerativeModel", return_value=model
        ):
            result = recommend_uacs_object_code(
                {"project_description": "Computers"}, [self.code_one]
            )
        return result, model

    def _valid_response_json(self):
        return json.dumps({
            "object_code_candidate_id": str(self.code_one.pk),
            "sub_object_code_candidate_id": str(self.sub_code_one.pk),
            "reasoning": "The plan is for computer equipment.",
            "recommendation_status": "RECOMMENDED",
        })

    def test_gemini_accepts_markdown_fenced_and_whitespace_json(self):
        for text in (
            f"```json\n{self._valid_response_json()}\n```",
            f" \r\n  {self._valid_response_json()} \t\n",
            f"```\n{self._valid_response_json()}\n```",
        ):
            with self.subTest(text=text[:12]):
                result, _model = self._recommend_mock_response(text)
                self.assertEqual(result["recommended_uacs_object_code"], self.code_one)

    def test_gemini_rejects_explanatory_text_and_unclosed_fences(self):
        valid = self._valid_response_json()
        for text in (
            f"Here is the answer:\n{valid}",
            f"{valid}\nI hope this helps.",
            f"```json\n{valid}",
        ):
            with self.subTest(text=text[:20]):
                with self.assertRaises(InvalidAIRecommendation):
                    self._recommend_mock_response(text)

    def test_gemini_distinguishes_truncated_json_and_rejects_non_object(self):
        with self.assertRaisesRegex(InvalidAIRecommendation, "incomplete or truncated"):
            self._recommend_mock_response('{"object_code_candidate_id":')
        with self.assertRaisesRegex(InvalidAIRecommendation, "JSON object"):
            self._recommend_mock_response("[1, 2]")

    def test_gemini_rejects_missing_fields_unexpected_fields_and_invalid_types(self):
        base = json.loads(self._valid_response_json())
        missing = dict(base)
        del missing["reasoning"]
        unexpected = {**base, "extra": "value"}
        invalid_type = {**base, "reasoning": ["not", "text"]}
        invalid_id_type = {**base, "object_code_candidate_id": 17}
        for payload, error in (
            (missing, "missing required fields"),
            (unexpected, "unexpected fields"),
            (invalid_type, "reasoning"),
            (invalid_id_type, "candidate IDs must be strings"),
        ):
            with self.subTest(payload=payload):
                with self.assertRaisesRegex(InvalidAIRecommendation, error):
                    self._recommend_mock_response(json.dumps(payload))

    def test_gemini_rejects_response_marked_truncated_by_finish_reason(self):
        finish_reason = genai.protos.Candidate.FinishReason.MAX_TOKENS
        response_candidate = SimpleNamespace(finish_reason=finish_reason)
        with patch("planning.uacs_analysis_service.genai.configure"), patch(
            "planning.uacs_analysis_service.genai.GenerativeModel"
        ) as model_class:
            model_class.return_value.generate_content.return_value = SimpleNamespace(
                text=self._valid_response_json(), candidates=[response_candidate]
            )
            with self.assertRaisesRegex(InvalidAIRecommendation, "truncated at the output token limit"):
                recommend_uacs_object_code(
                    {"project_description": "Computers"}, [self.code_one]
                )
            model_class.return_value.generate_content.assert_called_once()

    @patch("planning.uacs_analysis_service.genai.GenerativeModel")
    @patch("planning.uacs_analysis_service.genai.configure")
    def test_gemini_may_return_no_recommendation(self, configure, model_class):
        model_class.return_value.generate_content.return_value.text = json.dumps({
            "object_code_candidate_id": None,
            "sub_object_code_candidate_id": None,
            "reasoning": "No supplied Object Code fits the plan.",
            "recommendation_status": "NO_RECOMMENDATION",
        })

        result = recommend_uacs_object_code(
            {"project_description": "Unusual request"}, [self.code_one]
        )

        self.assertIsNone(result["recommended_uacs_object_code"])
        self.assertIsNone(result["recommended_uacs_sub_object_code"])
        self.assertEqual(result["recommendation_status"], "NO_RECOMMENDATION")

    def test_gemini_timeout_then_success_retries_once(self):
        model_patcher = patch("planning.uacs_analysis_service.genai.GenerativeModel")
        configure_patcher = patch("planning.uacs_analysis_service.genai.configure")
        sleep_patcher = patch("planning.uacs_analysis_service.time.sleep")
        model = model_patcher.start()
        configure = configure_patcher.start()
        sleeps = sleep_patcher.start()
        self.addCleanup(model_patcher.stop)
        self.addCleanup(configure_patcher.stop)
        self.addCleanup(sleep_patcher.stop)
        deadline = DeadlineExceeded("deadline expired")
        model.return_value.generate_content.side_effect = [
            deadline,
            SimpleNamespace(text=json.dumps({
                "object_code_candidate_id": str(self.code_one.pk),
                "sub_object_code_candidate_id": str(self.sub_code_one.pk),
                "reasoning": "The PPMP concerns computer equipment.",
                "recommendation_status": "RECOMMENDED",
            })),
        ]
        retries = []

        result = recommend_uacs_object_code(
            {"project_description": "Computers"},
            [self.code_one],
            retry_callback=lambda *args: retries.append(args),
        )

        self.assertEqual(result["recommended_uacs_object_code"], self.code_one)
        self.assertEqual(result["recommended_uacs_sub_object_code"], self.sub_code_one)
        self.assertEqual(model.return_value.generate_content.call_count, 2)
        sleeps.assert_called_once_with(2)
        self.assertEqual(retries, [(1, 3, 2, deadline)])
        configure.assert_called_once()

    def test_two_timeouts_then_success_use_exponential_backoff(self):
        model_patcher = patch("planning.uacs_analysis_service.genai.GenerativeModel")
        configure_patcher = patch("planning.uacs_analysis_service.genai.configure")
        sleep_patcher = patch("planning.uacs_analysis_service.time.sleep")
        model = model_patcher.start()
        configure_patcher.start()
        sleeps = sleep_patcher.start()
        self.addCleanup(model_patcher.stop)
        self.addCleanup(configure_patcher.stop)
        self.addCleanup(sleep_patcher.stop)
        model.return_value.generate_content.side_effect = [
            DeadlineExceeded("first deadline"),
            DeadlineExceeded("second deadline"),
            SimpleNamespace(text=json.dumps({
                "object_code_candidate_id": str(self.code_one.pk),
                "sub_object_code_candidate_id": str(self.sub_code_one.pk),
                "reasoning": "The PPMP concerns computer equipment.",
                "recommendation_status": "RECOMMENDED",
            })),
        ]

        result = recommend_uacs_object_code(
            {"project_description": "Computers"}, [self.code_one]
        )

        self.assertEqual(result["recommended_uacs_sub_object_code"], self.sub_code_one)
        self.assertEqual(model.return_value.generate_content.call_count, 3)
        self.assertEqual([entry.args[0] for entry in sleeps.call_args_list], [2, 4])

    def test_three_timeouts_propagate_after_final_attempt(self):
        model_patcher = patch("planning.uacs_analysis_service.genai.GenerativeModel")
        configure_patcher = patch("planning.uacs_analysis_service.genai.configure")
        sleep_patcher = patch("planning.uacs_analysis_service.time.sleep")
        model = model_patcher.start()
        configure_patcher.start()
        sleeps = sleep_patcher.start()
        self.addCleanup(model_patcher.stop)
        self.addCleanup(configure_patcher.stop)
        self.addCleanup(sleep_patcher.stop)
        model.return_value.generate_content.side_effect = [
            DeadlineExceeded("first deadline"),
            DeadlineExceeded("second deadline"),
            DeadlineExceeded("third deadline"),
        ]

        with self.assertRaises(DeadlineExceeded):
            recommend_uacs_object_code(
                {"project_description": "Computers"}, [self.code_one]
            )

        self.assertEqual(model.return_value.generate_content.call_count, 3)
        self.assertEqual([entry.args[0] for entry in sleeps.call_args_list], [2, 4])

    def test_http_504_and_raw_grpc_deadline_are_retryable(self):
        model_patcher = patch("planning.uacs_analysis_service.genai.GenerativeModel")
        configure_patcher = patch("planning.uacs_analysis_service.genai.configure")
        sleep_patcher = patch("planning.uacs_analysis_service.time.sleep")
        model = model_patcher.start()
        configure_patcher.start()
        sleeps = sleep_patcher.start()
        self.addCleanup(model_patcher.stop)
        self.addCleanup(configure_patcher.stop)
        self.addCleanup(sleep_patcher.stop)
        valid_response = SimpleNamespace(text=json.dumps({
            "object_code_candidate_id": str(self.code_one.pk),
            "sub_object_code_candidate_id": str(self.sub_code_one.pk),
            "reasoning": "The PPMP concerns computer equipment.",
            "recommendation_status": "RECOMMENDED",
        }))

        model.return_value.generate_content.side_effect = [
            GatewayTimeout("HTTP 504"),
            valid_response,
        ]
        result = recommend_uacs_object_code(
            {"project_description": "Computers"}, [self.code_one]
        )
        self.assertEqual(result["recommended_uacs_sub_object_code"], self.sub_code_one)
        self.assertEqual(model.return_value.generate_content.call_count, 2)
        sleeps.assert_called_once_with(2)

        class RawGRPCDeadline(grpc.RpcError):
            def code(self):
                return grpc.StatusCode.DEADLINE_EXCEEDED

        model.return_value.generate_content.reset_mock()
        sleeps.reset_mock()
        model.return_value.generate_content.side_effect = [
            RawGRPCDeadline("gRPC deadline"),
            valid_response,
        ]
        result = recommend_uacs_object_code(
            {"project_description": "Computers"}, [self.code_one]
        )
        self.assertEqual(result["recommended_uacs_sub_object_code"], self.sub_code_one)
        self.assertEqual(model.return_value.generate_content.call_count, 2)
        sleeps.assert_called_once_with(2)

    def test_permanent_and_malformed_responses_are_not_retried(self):
        model_patcher = patch("planning.uacs_analysis_service.genai.GenerativeModel")
        configure_patcher = patch("planning.uacs_analysis_service.genai.configure")
        sleep_patcher = patch("planning.uacs_analysis_service.time.sleep")
        model = model_patcher.start()
        configure_patcher.start()
        sleeps = sleep_patcher.start()
        self.addCleanup(model_patcher.stop)
        self.addCleanup(configure_patcher.stop)
        self.addCleanup(sleep_patcher.stop)
        model.return_value.generate_content.side_effect = PermissionDenied("denied")

        with self.assertRaises(PermissionDenied):
            recommend_uacs_object_code(
                {"project_description": "Computers"}, [self.code_one]
            )
        self.assertEqual(model.return_value.generate_content.call_count, 1)

        model.return_value.generate_content.side_effect = None
        model.return_value.generate_content.return_value.text = "not-json"
        with self.assertRaises(InvalidAIRecommendation):
            recommend_uacs_object_code(
                {"project_description": "Computers"}, [self.code_one]
            )
        self.assertEqual(model.return_value.generate_content.call_count, 2)
        sleeps.assert_not_called()

    @patch("planning.uacs_analysis_service.genai.GenerativeModel")
    @patch("planning.uacs_analysis_service.genai.configure")
    def test_gemini_cannot_return_unknown_id_or_multiple_codes(self, configure, model_class):
        model_class.return_value.generate_content.return_value.text = json.dumps({
            "object_code_candidate_id": str(uuid4()),
            "sub_object_code_candidate_id": str(uuid4()),
            "reasoning": "Invented candidate.",
            "recommendation_status": "RECOMMENDED",
        })
        with self.assertRaises(InvalidAIRecommendation):
            recommend_uacs_object_code({"project_description": "Computers"}, [self.code_one])

        model_class.return_value.generate_content.return_value.text = json.dumps({
            "object_code_candidate_id": str(self.code_one.pk),
            "sub_object_code_candidate_id": str(self.sub_code_two.pk),
            "reasoning": "Mismatched parent and child.",
            "recommendation_status": "RECOMMENDED",
        })
        with self.assertRaises(InvalidAIRecommendation):
            recommend_uacs_object_code({"project_description": "Computers"}, [self.code_one, self.code_two])

    @patch("planning.uacs_analysis_service.genai.GenerativeModel")
    @patch("planning.uacs_analysis_service.genai.configure")
    def test_gemini_noncurrent_candidate_is_rejected(self, configure, model_class):
        stale = self.make_code(
            3,
            "Archived Equipment",
            "Equipment",
            current=False,
            selectable=False,
        )
        model_class.return_value.generate_content.return_value.text = json.dumps({
            "object_code_candidate_id": str(stale.pk),
            "sub_object_code_candidate_id": str(self.sub_code_one.pk),
            "reasoning": "Stale recommendation.",
            "recommendation_status": "RECOMMENDED",
        })

        with self.assertRaises(InvalidAIRecommendation):
            recommend_uacs_object_code({"project_description": "equipment"}, [self.code_one])

    @patch("planning.views.recommend_uacs_object_code")
    @patch("planning.views.retrieve_ranked_uacs_candidates")
    def test_post_creates_history_without_changing_final_selection(self, retrieve, recommend):
        self.ppmp.selected_uacs_object_code = self.code_two
        self.ppmp.save(update_fields=["selected_uacs_object_code"])
        retrieve.return_value = [self.code_one]
        recommend.return_value = {
            "recommended_uacs_object_code": self.code_one,
            "recommended_uacs_sub_object_code": self.sub_code_one,
            "reasoning": "The full plan is for computer equipment.",
            "recommendation_status": "RECOMMENDED",
        }

        response = self.call_post()

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["data"]["recommended_uacs_object_code"]["id"], str(self.code_one.pk))
        self.assertEqual(PPMPUACSAnalysis.objects.filter(ppmp=self.ppmp).count(), 1)
        self.ppmp.refresh_from_db()
        self.assertEqual(self.ppmp.selected_uacs_object_code, self.code_two)
        self.assertFalse(ItemCategorization.objects.filter(ppmp_item=self.item).exists())

    @patch("planning.views.recommend_uacs_object_code")
    @patch("planning.views.retrieve_ranked_uacs_candidates")
    def test_no_recommendation_is_successful_history(self, retrieve, recommend):
        retrieve.return_value = [self.code_one]
        recommend.return_value = {
            "recommended_uacs_object_code": None,
            "recommended_uacs_sub_object_code": None,
            "reasoning": "No candidate is suitable.",
            "recommendation_status": "NO_RECOMMENDATION",
        }

        response = self.call_post()

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["data"]["recommendation_status"], "NO_RECOMMENDATION")
        analysis = PPMPUACSAnalysis.objects.get(ppmp=self.ppmp)
        self.assertIsNone(analysis.recommended_uacs_object_code)

    @patch("planning.views.recommend_uacs_object_code")
    @patch("planning.views.retrieve_ranked_uacs_candidates")
    def test_invalid_recommendation_is_not_saved(self, retrieve, recommend):
        inactive = self.make_code(
            3,
            "Inactive Computer Equipment",
            "Computers",
            status=UACSObjectCode.STATUS_INACTIVE,
            selectable=False,
        )
        inactive_child = self.make_sub_object_code(
            inactive,
            3,
            "Inactive computer equipment",
        )
        retrieve.return_value = [self.code_one]
        recommend.return_value = {
            "recommended_uacs_object_code": inactive,
            "recommended_uacs_sub_object_code": inactive_child,
            "reasoning": "Invalid stale recommendation.",
            "recommendation_status": "RECOMMENDED",
        }

        response = self.call_post()

        self.assertEqual(response.status_code, 409)
        self.assertEqual(PPMPUACSAnalysis.objects.filter(ppmp=self.ppmp).count(), 0)

    @patch("planning.views.recommend_uacs_object_code")
    @patch("planning.views.retrieve_ranked_uacs_candidates")
    def test_ppmp_changed_during_ai_call_is_not_saved(self, retrieve, recommend):
        retrieve.return_value = [self.code_one]

        def change_context_then_recommend(_context, _candidates):
            PPMPItem.objects.filter(pk=self.item.pk).update(
                specification="Updated specification during analysis"
            )
            return {
                "recommended_uacs_object_code": self.code_one,
                "recommended_uacs_sub_object_code": self.sub_code_one,
                "reasoning": "Stale context result.",
                "recommendation_status": "RECOMMENDED",
            }

        recommend.side_effect = change_context_then_recommend
        response = self.call_post()

        self.assertEqual(response.status_code, 409)
        self.assertEqual(PPMPUACSAnalysis.objects.filter(ppmp=self.ppmp).count(), 0)

    @patch("planning.views.recommend_uacs_object_code", side_effect=TimeoutError("timeout"))
    @patch("planning.views.retrieve_ranked_uacs_candidates")
    def test_gemini_failure_preserves_previous_history(self, retrieve, recommend):
        previous = PPMPUACSAnalysis.objects.create(
            ppmp=self.ppmp,
            recommended_uacs_object_code=self.code_two,
            reasoning="Earlier successful run.",
            analyzed_by=self.user,
        )
        retrieve.return_value = [self.code_one]

        response = self.call_post()

        self.assertEqual(response.status_code, 502)
        self.assertEqual(PPMPUACSAnalysis.objects.filter(ppmp=self.ppmp).count(), 1)
        self.assertTrue(PPMPUACSAnalysis.objects.filter(pk=previous.pk).exists())

    @patch("planning.views.retrieve_ranked_uacs_candidates", side_effect=NoEligibleUACSCandidates())
    def test_no_candidates_returns_error_without_saving_history(self, retrieve):
        response = self.call_post()

        self.assertEqual(response.status_code, 503)
        self.assertEqual(PPMPUACSAnalysis.objects.filter(ppmp=self.ppmp).count(), 0)

    @patch("planning.views.recommend_uacs_object_code")
    @patch("planning.views.retrieve_ranked_uacs_candidates")
    def test_reanalysis_preserves_final_selection_and_prior_history(self, retrieve, recommend):
        self.ppmp.selected_uacs_object_code = self.code_two
        self.ppmp.save(update_fields=["selected_uacs_object_code"])
        retrieve.return_value = [self.code_one]
        recommend.side_effect = [
            {
                "recommended_uacs_object_code": self.code_one,
                "recommended_uacs_sub_object_code": self.sub_code_one,
                "reasoning": "First analysis.",
                "recommendation_status": "RECOMMENDED",
            },
            {
                "recommended_uacs_object_code": None,
                "recommended_uacs_sub_object_code": None,
                "reasoning": "No suitable candidate on reanalysis.",
                "recommendation_status": "NO_RECOMMENDATION",
            },
        ]

        self.assertEqual(self.call_post().status_code, 200)
        self.assertEqual(self.call_post().status_code, 200)
        self.ppmp.refresh_from_db()

        self.assertEqual(self.ppmp.selected_uacs_object_code, self.code_two)
        self.assertEqual(PPMPUACSAnalysis.objects.filter(ppmp=self.ppmp).count(), 2)

    def test_department_head_ownership_tenant_and_department_are_enforced(self):
        other_user = self.make_user("other-head", self.tenant, self.department, "DEPARTMENT_HEAD")
        self.assertEqual(self.call_post(user=other_user).status_code, 404)

        other_department = Department.objects.create(
            tenant=self.tenant,
            name="Operations",
            code="OPS",
        )
        wrong_department_ppmp = PPMP.objects.create(
            tenant=self.tenant,
            department=other_department,
            department_budget=self.budget,
            created_by=self.user,
            fiscal_year=2026,
            project_description="Wrong department",
        )
        self.assertEqual(self.call_post(ppmp=wrong_department_ppmp).status_code, 404)

        other_tenant = Tenant.objects.create(
            organization_name="Other analysis tenant",
            subdomain="other-analysis-tenant",
        )
        other_department = Department.objects.create(
            tenant=other_tenant,
            name="Planning",
            code="PLAN",
        )
        other_user = self.make_user(
            "other-tenant-head", other_tenant, other_department, "DEPARTMENT_HEAD"
        )
        other_year = FiscalYear.objects.create(
            tenant=other_tenant,
            year=2027,
            start_date=date(2027, 1, 1),
            end_date=date(2027, 12, 31),
        )
        other_budget = DepartmentBudget.objects.create(
            tenant=other_tenant,
            department=other_department,
            fiscal_year=other_year,
            source_of_funds="General Fund",
        )
        other_ppmp = PPMP.objects.create(
            tenant=other_tenant,
            department=other_department,
            department_budget=other_budget,
            created_by=other_user,
            fiscal_year=2027,
            project_description="Another tenant plan",
        )
        self.assertEqual(self.call_post(ppmp=other_ppmp).status_code, 404)

    def test_non_department_head_and_non_draft_ppmp_are_rejected(self):
        staff = self.make_user("analysis-staff", self.tenant, self.department, "PROCUREMENT_STAFF")
        self.assertEqual(self.call_post(user=staff).status_code, 403)

        self.ppmp.status = "SUBMITTED"
        self.ppmp.save(update_fields=["status"])
        self.assertEqual(self.call_post().status_code, 400)

    @patch("planning.views.recommend_uacs_object_code")
    @patch("planning.views.retrieve_ranked_uacs_candidates")
    def test_get_returns_latest_and_history(self, retrieve, recommend):
        retrieve.return_value = [self.code_one]
        recommend.return_value = {
            "recommended_uacs_object_code": self.code_one,
            "recommended_uacs_sub_object_code": self.sub_code_one,
            "reasoning": "First recommendation.",
            "recommendation_status": "RECOMMENDED",
        }
        self.call_post()
        recommend.return_value = {
            "recommended_uacs_object_code": self.code_two,
            "recommended_uacs_sub_object_code": self.sub_code_two,
            "reasoning": "Second recommendation.",
            "recommendation_status": "RECOMMENDED",
        }
        self.call_post()

        request = self.factory.get(f"/api/planning/{self.ppmp.pk}/uacs-analysis/")
        force_authenticate(request, user=self.user)
        response = ppmp_uacs_analysis(request, self.ppmp.pk)

        self.assertEqual(response.status_code, 200)
        self.assertTrue(response.data["analyzed"])
        self.assertEqual(len(response.data["data"]["history"]), 2)
        self.assertEqual(
            response.data["data"]["latest"]["recommended_uacs_object_code"]["id"],
            str(self.code_two.pk),
        )

    def test_get_returns_empty_state_when_no_analysis_exists(self):
        request = self.factory.get(f"/api/planning/{self.ppmp.pk}/uacs-analysis/")
        force_authenticate(request, user=self.user)

        response = ppmp_uacs_analysis(request, self.ppmp.pk)

        self.assertEqual(response.status_code, 200)
        self.assertFalse(response.data["analyzed"])
        self.assertIsNone(response.data["data"]["latest"])
        self.assertEqual(response.data["data"]["history"], [])
