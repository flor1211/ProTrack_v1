from contextlib import AbstractContextManager, ExitStack
from io import StringIO
import os
from types import SimpleNamespace
from unittest.mock import Mock, patch
from uuid import uuid4

from django.core.management.base import CommandError
from django.test import SimpleTestCase
from google.api_core.exceptions import DeadlineExceeded

from config.settings import _positive_int_from_env
from planning.management.commands import analyze_department_ppmps as command_module


class _Rows(list):
    def first(self):
        return self[0] if self else None

    def prefetch_related(self, *args):
        return self

    def order_by(self, *args):
        return self


class _AnalysisRows:
    def __init__(self, ppmp_ids):
        self.ppmp_ids = ppmp_ids

    def values_list(self, *args, **kwargs):
        return _DistinctIDs(self.ppmp_ids)


class _DistinctIDs(list):
    def distinct(self):
        return self


class _ItemRows:
    def order_by(self, *args):
        return self


class _Atomic(AbstractContextManager):
    def __init__(self, events):
        self.events = events

    def __enter__(self):
        self.events.append(("atomic_begin",))
        return self

    def __exit__(self, exc_type, exc_value, traceback):
        self.events.append(("atomic_end", exc_type))
        return False


class _PPMP:
    def __init__(
        self,
        ppmp_id,
        parent_id="existing-parent",
        child_id="existing-child",
        tenant_id="tenant-1",
        department_id="department-1",
    ):
        self.pk = ppmp_id
        self.status = "DRAFT"
        self.tenant_id = tenant_id
        self.department_id = department_id
        self.selected_uacs_object_code_id = parent_id
        self.selected_uacs_sub_object_code_id = child_id
        self._selected_parent = None
        self._selected_child = None
        self._state = SimpleNamespace(fields_cache={})
        self.save = Mock()

    @property
    def selected_uacs_object_code(self):
        return self._selected_parent

    @selected_uacs_object_code.setter
    def selected_uacs_object_code(self, value):
        self._selected_parent = value
        self.selected_uacs_object_code_id = value.pk

    @property
    def selected_uacs_sub_object_code(self):
        return self._selected_child

    @selected_uacs_sub_object_code.setter
    def selected_uacs_sub_object_code(self, value):
        self._selected_child = value
        self.selected_uacs_sub_object_code_id = value.pk


class AnalyzeDepartmentPPMPsCommandTests(SimpleTestCase):
    def setUp(self):
        self.tenant = SimpleNamespace(pk="tenant-1", organization_name="Tenant One")
        self.department = SimpleNamespace(
            pk="department-1",
            name="Planning",
            tenant_id="tenant-1",
        )
        self.parent = SimpleNamespace(pk="object-1", uacs_code="5001000001")
        self.child = SimpleNamespace(
            pk="subobject-1",
            parent_id="object-1",
            uacs_code="5001000002",
        )
        self.candidate = SimpleNamespace(pk="object-1")

    def test_timeout_setting_environment_value_is_safely_parsed(self):
        with patch.dict(os.environ, {"TEST_GEMINI_TIMEOUT": "125"}):
            self.assertEqual(_positive_int_from_env("TEST_GEMINI_TIMEOUT", 90), 125)
        with patch.dict(os.environ, {"TEST_GEMINI_TIMEOUT": "invalid"}):
            self.assertEqual(_positive_int_from_env("TEST_GEMINI_TIMEOUT", 90), 90)
        with patch.dict(os.environ, {"TEST_GEMINI_TIMEOUT": "0"}):
            self.assertEqual(_positive_int_from_env("TEST_GEMINI_TIMEOUT", 90), 90)

    def _run_command(
        self,
        *,
        ppmps=None,
        existing_analysis_ids=(),
        force=False,
        dry_run=False,
        recommend_side_effect=None,
        department=None,
        create_side_effect=None,
        ppmp_ids=None,
    ):
        ppmps = ppmps if ppmps is not None else [_PPMP("ppmp-1")]
        department = department or self.department
        command = command_module.Command()
        stdout = StringIO()
        stderr = StringIO()
        command.stdout = stdout
        command.stderr = stderr
        events = []
        saved_analyses = []

        def create_analysis(**kwargs):
            events.append(("analysis_create", kwargs))
            if create_side_effect:
                return create_side_effect(**kwargs)
            saved_analyses.append(kwargs)

        with ExitStack() as stack:
            stack.enter_context(patch.object(
                command_module.Tenant.objects,
                "filter",
                return_value=_Rows([self.tenant]),
            ))
            stack.enter_context(patch.object(
                command_module.Department.objects,
                "select_related",
                return_value=SimpleNamespace(
                    filter=Mock(return_value=_Rows([department]))
                ),
            ))
            def matching_ppmps(**filters):
                selected_ids = filters.get("pk__in")
                return _Rows([
                    ppmp for ppmp in ppmps
                    if ppmp.tenant_id == filters["tenant_id"]
                    and ppmp.department_id == filters["department_id"]
                    and (selected_ids is None or ppmp.pk in selected_ids)
                ])

            ppmp_filter = stack.enter_context(patch.object(
                command_module.PPMP.objects,
                "filter",
                side_effect=matching_ppmps,
            ))
            stack.enter_context(patch.object(
                command_module.PPMPItem.objects,
                "select_related",
                return_value=_ItemRows(),
            ))
            stack.enter_context(patch.object(
                command_module.PPMPUACSAnalysis.objects,
                "filter",
                return_value=_AnalysisRows(existing_analysis_ids),
            ))
            stack.enter_context(patch.object(
                command_module,
                "build_ppmp_uacs_context",
                side_effect=lambda ppmp: {"ppmp": str(ppmp.pk)},
            ))
            stack.enter_context(patch.object(
                command_module,
                "eligible_uacs_object_codes",
                return_value=[self.candidate],
            ))
            stack.enter_context(patch.object(
                command_module,
                "rank_uacs_candidates",
                side_effect=lambda context, candidates: candidates,
            ))
            recommend = stack.enter_context(patch.object(
                command_module,
                "recommend_uacs_object_code",
                side_effect=recommend_side_effect,
            ))
            stack.enter_context(patch.object(
                command_module,
                "validate_uacs_object_code_selection",
                return_value=self.parent,
            ))
            stack.enter_context(patch.object(
                command_module,
                "validate_uacs_sub_object_code_selection",
                return_value=self.child,
            ))
            stack.enter_context(patch.object(
                command_module.PPMPUACSAnalysis.objects,
                "create",
                side_effect=create_analysis,
            ))

            def save_ppmp(ppmp, **kwargs):
                events.append(("ppmp_save", kwargs))

            for ppmp in ppmps:
                ppmp.save.side_effect = lambda target=ppmp, **kwargs: save_ppmp(target, **kwargs)
            stack.enter_context(patch.object(
                command_module.transaction,
                "atomic",
                side_effect=lambda: _Atomic(events),
            ))

            command.handle(
                tenant="tenant-1",
                department="department-1",
                dry_run=dry_run,
                force=force,
                ppmp_ids=ppmp_ids,
            )

        return stdout.getvalue(), stderr.getvalue(), saved_analyses, events, recommend, ppmp_filter

    def _valid_recommendation(self, context, candidates, retry_callback=None):
        return {
            "recommended_uacs_object_code": self.parent,
            "recommended_uacs_sub_object_code": self.child,
            "reasoning": "The PPMP matches the catalogue pair.",
            "recommendation_status": "RECOMMENDED",
        }

    def test_successful_retry_saves_both_selections_and_one_history(self):
        ppmp = _PPMP("ppmp-1")

        def retry_then_recommend(context, candidates, retry_callback=None):
            retry_callback(1, 3, 2, DeadlineExceeded("temporary deadline"))
            return self._valid_recommendation(context, candidates)

        output, error, histories, events, recommend, _ = self._run_command(
            ppmps=[ppmp],
            recommend_side_effect=retry_then_recommend,
        )

        self.assertEqual(recommend.call_count, 1)
        self.assertEqual(len(histories), 1)
        self.assertIs(histories[0]["recommended_uacs_object_code"], self.parent)
        self.assertIs(histories[0]["recommended_uacs_sub_object_code"], self.child)
        self.assertEqual(ppmp.selected_uacs_object_code_id, self.parent.pk)
        self.assertEqual(ppmp.selected_uacs_sub_object_code_id, self.child.pk)
        self.assertIn("retrying attempt 2/3 in 2s", error)
        self.assertIn("FINAL SELECTION AUTOMATICALLY SAVED", output)
        event_names = [event[0] for event in events]
        self.assertLess(event_names.index("atomic_begin"), event_names.index("ppmp_save"))
        self.assertLess(event_names.index("ppmp_save"), event_names.index("analysis_create"))
        self.assertLess(event_names.index("analysis_create"), event_names.index("atomic_end"))

    def test_all_attempts_failed_preserve_selection_and_continue(self):
        first = _PPMP("ppmp-1")
        second = _PPMP("ppmp-2", "old-parent-2", "old-child-2")
        calls = []

        def fail_then_succeed(context, candidates, retry_callback=None):
            calls.append(context["ppmp"])
            if context["ppmp"] == "ppmp-1":
                retry_callback(1, 3, 2, DeadlineExceeded("first"))
                retry_callback(2, 3, 4, DeadlineExceeded("second"))
                raise DeadlineExceeded("third")
            return self._valid_recommendation(context, candidates)

        output, error, histories, _, recommend, _ = self._run_command(
            ppmps=[first, second],
            recommend_side_effect=fail_then_succeed,
        )

        self.assertEqual(calls, ["ppmp-1", "ppmp-2"])
        self.assertEqual(recommend.call_count, 2)
        self.assertFalse(first.save.called)
        self.assertEqual((first.selected_uacs_object_code_id, first.selected_uacs_sub_object_code_id),
                         ("existing-parent", "existing-child"))
        self.assertEqual(len(histories), 1)
        self.assertEqual((second.selected_uacs_object_code_id, second.selected_uacs_sub_object_code_id),
                         (self.parent.pk, self.child.pk))
        self.assertIn("after 3 Gemini request attempt(s)", error)
        self.assertIn("failed=1", output)
        self.assertIn("auto_applied=1", output)

    def test_dry_run_and_existing_analysis_skip_do_not_call_service(self):
        ppmp = _PPMP("ppmp-1")
        output, error, histories, events, recommend, _ = self._run_command(
            ppmps=[ppmp],
            dry_run=True,
        )
        self.assertFalse(histories)
        self.assertFalse(events)
        recommend.assert_not_called()
        self.assertIn("would_process=1", output)
        self.assertEqual(error, "")

        _, _, histories, _, recommend, _ = self._run_command(
            ppmps=[ppmp],
            existing_analysis_ids=[ppmp.pk],
        )
        self.assertFalse(histories)
        recommend.assert_not_called()

    def test_selected_ppmp_ids_process_only_the_requested_records(self):
        first_id, second_id = uuid4(), uuid4()
        first, second = _PPMP(first_id), _PPMP(second_id)
        output, _error, histories, _events, recommend, ppmp_filter = self._run_command(
            ppmps=[first, second],
            ppmp_ids=[str(first_id)],
            recommend_side_effect=self._valid_recommendation,
        )

        self.assertEqual(len(histories), 1)
        self.assertEqual(histories[0]["ppmp"], first)
        recommend.assert_called_once()
        self.assertEqual(ppmp_filter.call_args.kwargs["pk__in"], [first_id])
        self.assertIn("Matching PPMPs: 1", output)

    def test_selected_ids_reject_ppmps_from_other_tenant_or_department(self):
        cases = (
            _PPMP(uuid4(), tenant_id="other-tenant"),
            _PPMP(uuid4(), department_id="other-department"),
        )
        for ppmp in cases:
            with self.subTest(tenant=ppmp.tenant_id, department=ppmp.department_id):
                with self.assertRaisesRegex(CommandError, "specified tenant and department"):
                    self._run_command(ppmps=[ppmp], ppmp_ids=[str(ppmp.pk)])

    def test_selected_ids_reject_nonexistent_or_invalid_uuids(self):
        missing_id = uuid4()
        with self.assertRaisesRegex(CommandError, "specified tenant and department"):
            self._run_command(ppmps=[], ppmp_ids=[str(missing_id)])
        with self.assertRaisesRegex(CommandError, "Invalid PPMP UUID"):
            self._run_command(ppmp_ids=["not-a-uuid"])

    def test_selected_non_draft_ppmps_are_still_skipped(self):
        ppmp = _PPMP(uuid4())
        ppmp.status = "SUBMITTED"
        output, _error, histories, _events, recommend, _ = self._run_command(
            ppmps=[ppmp],
            ppmp_ids=[str(ppmp.pk)],
        )
        self.assertFalse(histories)
        recommend.assert_not_called()
        self.assertIn("not in DRAFT status", output)

    def test_dry_run_supports_selected_ppmp_ids(self):
        selected_id, other_id = uuid4(), uuid4()
        output, error, histories, events, recommend, _ = self._run_command(
            ppmps=[_PPMP(selected_id), _PPMP(other_id)],
            ppmp_ids=[str(selected_id)],
            dry_run=True,
        )
        self.assertFalse(histories)
        self.assertFalse(events)
        recommend.assert_not_called()
        self.assertIn("Matching PPMPs: 1", output)
        self.assertIn("would_process=1", output)
        self.assertEqual(error, "")

    def test_force_reanalysis_and_department_tenant_isolation(self):
        ppmp = _PPMP("ppmp-1")
        _, _, histories, _, recommend, _ = self._run_command(
            ppmps=[ppmp],
            existing_analysis_ids=[ppmp.pk],
            force=True,
            recommend_side_effect=self._valid_recommendation,
        )
        self.assertEqual(len(histories), 1)
        recommend.assert_called_once()

        wrong_department = SimpleNamespace(
            pk="wrong-department",
            name="Wrong",
            tenant_id="another-tenant",
        )
        command = command_module.Command()
        with patch.object(command_module.Tenant.objects, "filter", return_value=_Rows([self.tenant])), \
             patch.object(command_module.Department.objects, "select_related", return_value=SimpleNamespace(
                 filter=Mock(return_value=_Rows([wrong_department]))
             )), \
             patch.object(command_module.PPMP.objects, "filter") as ppmp_filter:
            with self.assertRaises(CommandError):
                command.handle(
                    tenant="tenant-1",
                    department="wrong-department",
                    dry_run=False,
                    force=False,
                )
            ppmp_filter.assert_not_called()
