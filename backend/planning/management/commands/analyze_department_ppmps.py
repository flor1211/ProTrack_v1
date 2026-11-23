from django.core.exceptions import ValidationError
from django.core.management.base import BaseCommand, CommandError
from django.db import transaction
from django.db.models import Prefetch
from uuid import UUID

from compliance.uacs_service import (
    eligible_uacs_object_codes,
    validate_uacs_object_code_selection,
    validate_uacs_sub_object_code_selection,
)
from departments.models import Department
from planning.models import PPMP, PPMPItem, PPMPUACSAnalysis
from planning.uacs_analysis_service import (
    MissingPPMPContext,
    NoEligibleUACSCandidates,
    build_ppmp_uacs_context,
    rank_uacs_candidates,
    recommend_uacs_object_code,
)
from tenants.models import Tenant


class Command(BaseCommand):
    help = "Run PPMP-level UACS AI analysis for one tenant department."

    def add_arguments(self, parser):
        parser.add_argument("--tenant", required=True, help="Tenant UUID")
        parser.add_argument("--department", required=True, help="Department UUID")
        parser.add_argument(
            "--ppmp-ids",
            nargs="+",
            metavar="UUID",
            help="Analyze only these PPMP UUIDs.",
        )
        parser.add_argument(
            "--dry-run",
            action="store_true",
            help="Preview eligible PPMPs without calling Gemini or saving analyses.",
        )
        parser.add_argument(
            "--force",
            action="store_true",
            help="Analyze PPMPs that already have UACS analysis history.",
        )

    @staticmethod
    def _get_tenant(tenant_id):
        try:
            return Tenant.objects.filter(pk=tenant_id).first()
        except (TypeError, ValueError, ValidationError) as exc:
            raise CommandError("--tenant must be a valid tenant UUID.") from exc

    @staticmethod
    def _get_department(department_id):
        try:
            return Department.objects.select_related("tenant").filter(
                pk=department_id
            ).first()
        except (TypeError, ValueError, ValidationError) as exc:
            raise CommandError("--department must be a valid department UUID.") from exc

    @staticmethod
    def _parse_ppmp_ids(ppmp_ids):
        if ppmp_ids is None:
            return None
        parsed_ids = []
        for ppmp_id in ppmp_ids:
            try:
                parsed_ids.append(UUID(str(ppmp_id)))
            except (TypeError, ValueError, AttributeError) as exc:
                raise CommandError(f"Invalid PPMP UUID: {ppmp_id}") from exc
        return list(dict.fromkeys(parsed_ids))

    def handle(self, *args, **options):
        tenant_id = options["tenant"]
        department_id = options["department"]
        dry_run = options["dry_run"]
        force = options["force"]
        selected_ppmp_ids = self._parse_ppmp_ids(options.get("ppmp_ids"))

        tenant = self._get_tenant(tenant_id)
        if tenant is None:
            raise CommandError(f"Tenant {tenant_id} does not exist.")

        department = self._get_department(department_id)
        if department is None:
            raise CommandError(f"Department {department_id} does not exist.")
        if department.tenant_id != tenant.pk:
            raise CommandError(
                f"Department {department_id} does not belong to tenant {tenant_id}."
            )

        ppmp_filters = {
            "tenant_id": tenant.pk,
            "department_id": department.pk,
        }
        if selected_ppmp_ids is not None:
            ppmp_filters["pk__in"] = selected_ppmp_ids
        ppmp_queryset = PPMP.objects.filter(**ppmp_filters).prefetch_related(
            Prefetch(
                "items",
                queryset=PPMPItem.objects.select_related("product").order_by("id"),
            )
        ).order_by("id")
        ppmps = list(ppmp_queryset)
        if selected_ppmp_ids is not None:
            found_ppmp_ids = {ppmp.pk for ppmp in ppmps}
            missing_ppmp_ids = set(selected_ppmp_ids).difference(found_ppmp_ids)
            if missing_ppmp_ids:
                ids = ", ".join(str(ppmp_id) for ppmp_id in sorted(missing_ppmp_ids, key=str))
                raise CommandError(
                    "PPMP ID(s) do not exist in the specified tenant and department: "
                    f"{ids}."
                )
        ppmp_ids = [ppmp.pk for ppmp in ppmps]

        existing_analysis_ids = set()
        if not force and ppmp_ids:
            existing_analysis_ids = set(
                PPMPUACSAnalysis.objects.filter(
                    ppmp_id__in=ppmp_ids
                ).values_list("ppmp_id", flat=True).distinct()
            )

        self.stdout.write(
            self.style.NOTICE(
                f"Tenant: {tenant.organization_name} ({tenant.pk})\n"
                f"Department: {department.name} ({department.pk})\n"
                f"Matching PPMPs: {len(ppmps)}"
            )
        )

        work = []
        skipped = 0
        for ppmp in ppmps:
            if not force and ppmp.pk in existing_analysis_ids:
                skipped += 1
                self.stdout.write(f"SKIP {ppmp.pk}: UACS analysis history already exists.")
                continue
            if ppmp.status != "DRAFT":
                skipped += 1
                self.stdout.write(f"SKIP {ppmp.pk}: PPMP is not in DRAFT status.")
                continue
            try:
                context = build_ppmp_uacs_context(ppmp)
            except MissingPPMPContext as exc:
                skipped += 1
                self.stdout.write(f"SKIP {ppmp.pk}: {exc}")
                continue
            except Exception as exc:
                skipped += 1
                self.stdout.write(f"SKIP {ppmp.pk}: unable to build PPMP context ({exc}).")
                continue
            work.append((ppmp, context))

        if dry_run:
            self.stdout.write(
                self.style.SUCCESS(
                    f"DRY RUN: {len(work)} PPMP(s) would be processed; "
                    f"{skipped} would be skipped. No Gemini calls or analysis records were created."
                )
            )
            self._write_summary(
                total=len(ppmps),
                successful=0,
                no_recommendation=0,
                skipped=skipped,
                failed=0,
                auto_applied=0,
                dry_run=True,
                would_process=len(work),
            )
            return

        counts = {
            "total": len(ppmps),
            "successful": 0,
            "no_recommendation": 0,
            "skipped": skipped,
            "failed": 0,
            "auto_applied": 0,
        }

        # Load the eligible parent catalogue once, then rank it against each PPMP.
        eligible_candidates = []
        candidate_error = None
        if work:
            try:
                eligible_candidates = list(eligible_uacs_object_codes())
            except Exception as exc:
                candidate_error = exc

        for index, (ppmp, context) in enumerate(work, start=1):
            self.stdout.write(f"[{index}/{len(work)}] Analyzing PPMP {ppmp.pk}...")
            gemini_request_started = False
            gemini_attempts = 0
            try:
                if candidate_error is not None:
                    raise candidate_error
                if not eligible_candidates:
                    raise NoEligibleUACSCandidates(
                        "No eligible UACS Object Codes are available."
                    )

                ranked_candidates = rank_uacs_candidates(context, eligible_candidates)

                def report_retry(failed_attempt, max_attempts, delay, error):
                    nonlocal gemini_attempts
                    gemini_attempts = failed_attempt + 1
                    self.stderr.write(
                        self.style.WARNING(
                            f"PPMP {ppmp.pk}: transient Gemini deadline on attempt "
                            f"{failed_attempt}/{max_attempts}; retrying attempt "
                            f"{failed_attempt + 1}/{max_attempts} in {delay}s ({error})."
                        )
                    )

                gemini_request_started = True
                gemini_attempts = 1
                recommendation = recommend_uacs_object_code(
                    context,
                    ranked_candidates,
                    retry_callback=report_retry,
                )
                recommended_object_code = recommendation.get(
                    "recommended_uacs_object_code"
                )
                recommended_sub_object_code = recommendation.get(
                    "recommended_uacs_sub_object_code"
                )

                if (recommended_object_code is None) != (recommended_sub_object_code is None):
                    raise ValueError(
                        "The UACS analysis service returned an incomplete parent-child pair."
                    )

                if recommended_object_code is not None:
                    recommended_object_code = validate_uacs_object_code_selection(
                        recommended_object_code.pk
                    )
                    recommended_sub_object_code = validate_uacs_sub_object_code_selection(
                        recommended_sub_object_code.pk,
                        recommended_object_code,
                    )
                    if recommended_sub_object_code.parent_id != recommended_object_code.pk:
                        raise ValidationError(
                            "Recommended Sub-Object Code does not belong to the recommended Object Code."
                        )

                reasoning = recommendation.get("reasoning", "")
                if not isinstance(reasoning, str):
                    raise ValueError("The UACS analysis service returned invalid reasoning.")
                expected_status = (
                    "RECOMMENDED" if recommended_object_code is not None
                    else "NO_RECOMMENDATION"
                )
                if recommendation.get("recommendation_status") != expected_status:
                    raise ValueError(
                        "The UACS analysis service returned an inconsistent recommendation status."
                    )

                previous_object_code_id = ppmp.selected_uacs_object_code_id
                previous_sub_object_code_id = ppmp.selected_uacs_sub_object_code_id
                try:
                    with transaction.atomic():
                        if recommended_object_code is not None:
                            ppmp.selected_uacs_object_code = recommended_object_code
                            ppmp.selected_uacs_sub_object_code = recommended_sub_object_code
                            ppmp.save(update_fields=[
                                "selected_uacs_object_code",
                                "selected_uacs_sub_object_code",
                            ])

                        PPMPUACSAnalysis.objects.create(
                            ppmp=ppmp,
                            recommended_uacs_object_code=recommended_object_code,
                            recommended_uacs_sub_object_code=recommended_sub_object_code,
                            reasoning=reasoning,
                            analyzed_by=None,
                        )
                except Exception:
                    # Keep the in-memory model aligned if the transaction rolls back.
                    ppmp.selected_uacs_object_code_id = previous_object_code_id
                    ppmp.selected_uacs_sub_object_code_id = previous_sub_object_code_id
                    ppmp._state.fields_cache.pop("selected_uacs_object_code", None)
                    ppmp._state.fields_cache.pop("selected_uacs_sub_object_code", None)
                    raise

                if recommended_object_code is None:
                    counts["no_recommendation"] += 1
                    self.stdout.write(
                        self.style.WARNING(
                            f"ANALYSIS SUCCESSFUL; NO RECOMMENDATION {ppmp.pk}: "
                            f"{reasoning.strip()} Existing final selections were preserved "
                            f"({gemini_attempts} Gemini request attempt(s))."
                        )
                    )
                else:
                    counts["successful"] += 1
                    counts["auto_applied"] += 1
                    self.stdout.write(
                        self.style.SUCCESS(
                            f"ANALYSIS SUCCESSFUL; FINAL SELECTION AUTOMATICALLY SAVED "
                            f"{ppmp.pk}: {recommended_object_code.uacs_code} / "
                            f"{recommended_sub_object_code.uacs_code} "
                            f"({gemini_attempts} Gemini request attempt(s))."
                        )
                    )
            except Exception as exc:
                counts["failed"] += 1
                attempt_detail = (
                    f" after {gemini_attempts} Gemini request attempt(s)"
                    if gemini_request_started
                    else " before the Gemini request"
                )
                self.stderr.write(
                    self.style.ERROR(f"FAILED {ppmp.pk}{attempt_detail}: {exc}")
                )

        self._write_summary(**counts)

    def _write_summary(
        self,
        *,
        total,
        successful,
        no_recommendation,
        auto_applied,
        skipped,
        failed,
        dry_run=False,
        would_process=0,
    ):
        summary = (
            "UACS department analysis summary: "
            f"total={total}, successful={successful}, "
            f"no_recommendation={no_recommendation}, auto_applied={auto_applied}, "
            f"skipped={skipped}, failed={failed}"
        )
        if dry_run:
            summary += f", would_process={would_process}"
        self.stdout.write(self.style.NOTICE(summary))
