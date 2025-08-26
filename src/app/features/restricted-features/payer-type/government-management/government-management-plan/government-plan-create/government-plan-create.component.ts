import { finalize, Subscription } from "rxjs";
import moment from "moment";

import { Component, OnDestroy, OnInit } from "@angular/core";
import { FormArray, FormBuilder, FormGroup } from "@angular/forms";
import { MatDialog } from "@angular/material/dialog";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { BreadcrumbV2Helper } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper";
import { MODAL_WIDTH_SM } from "@shared/constants/utility";
import {
	PayerGovernmentPlanIncomeForm,
	PayerGovernmentPlanItemForm,
	PayerGovernmentPlanItemFormModel
} from "@shared/models/forms/payer-government-plan.form";
import { PayerGovernmentPlanItemPayload } from "@shared/models/payload/payer-government-plan.payload";
import { FormService } from "@shared/services/global-services/base/form.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { GovernmentManagementWrapperServices } from "@shared/services/local-services/wrapper/government-management-wrapper.services";

import { FormDuplicationServiceService } from "../../../shared/services/form-duplication-service.service";
import { GetCompanyNameService } from "../../../shared/services/get-company-name.service";

import { GovernmentDuplicateFormPlanComponent } from "./government-duplicate-form-plan/government-duplicate-form-plan.component";

@Component({
	selector: "app-government-plan-create",
	templateUrl: "./government-plan-create.component.html",
	styleUrls: ["./government-plan-create.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "payerType" }]
})
export class GovernmentPlanCreateComponent extends BaseComponent implements OnInit, OnDestroy {
	public planItemFormGroup: FormGroup<PayerGovernmentPlanItemForm>;
	public planId: number;
	public infoId: number;
	public companyId: string;
	public updatedAt?: string;
	public updatedByName?: string;
	public isLoading: boolean = false;
	public duplicatePage: any;
	public governmentName: string;
	private subscription: Subscription = new Subscription();

	constructor(
		private fb: FormBuilder,
		private translocoService: TranslocoService,
		private breadcrumbV2: BreadcrumbV2Helper,
		private activateRoute: ActivatedRoute,
		private utilityService: UtilityService,
		private formService: FormService,
		private payerService: GovernmentManagementWrapperServices,
		private router: Router,
		private matDialog: MatDialog,
		private formDuplicationService: FormDuplicationServiceService,
		private companyNameService: GetCompanyNameService
	) {
		super();
	}

	ngOnInit(): void {
		this.activateRoute.params.pipe(this.pickUntil()).subscribe((params: any) => {
			this.infoId = Number(params.id);
			this.companyId = decodeURIComponent(params.company_id);
			this.planId = Number(params.planId);
		});
		this.duplicatePage = this.router.url.includes("/duplicate-create");
		this.initializeForm();
		this.setBreadcrumbV2();
	}

	private initializeForm() {
		this.planItemFormGroup = this.fb.group<PayerGovernmentPlanItemForm>(new PayerGovernmentPlanItemForm());
		this.planItemFormGroup.controls.company_id.setValue(this.companyId);
		if (this.planId) {
			this.isLoading = true;
			this.payerService
				.getGovenmentPlanItemById(this.planId)
				.pipe(
					this.pickFirstOrUntil(),
					finalize(() => (this.isLoading = false))
				)
				.subscribe({
					next: response => {
						this.updatedAt = response.updated_at;
						this.updatedByName = response.updated_by_name;
						const mappedData = PayerGovernmentPlanItemFormModel.mapFromViewModel(response);
						this.planItemFormGroup.patchValue(mappedData);
						mappedData?.income_type_details?.map(row => {
							const formGroup = this.fb.group(new PayerGovernmentPlanIncomeForm());
							formGroup.patchValue(row);
							this.planItemFormGroup.controls.income_type_details.push(formGroup);
						});
						this.governmentName = mappedData.company_name;

						this.formService.setInitialFormValue(this.planItemFormGroup.getRawValue());
					},
					error: err => {
						this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
					}
				});
		} else if (this.duplicatePage) {
			this.formDuplicationService.currentFormData.pipe(this.pickUntil()).subscribe(formData => {
				if (formData) {
					const formattedStartDate = this.formatDuplicateDate(formData.start_date);
					const formattedEndDate = this.formatDuplicateDate(formData.end_date);
					this.planItemFormGroup.patchValue({
						plan_name: formData.plan_name?.toString() ?? "",
						plan_code: formData.plan_code?.toString() ?? "",
						plan_name_local: formData.plan_name_local?.toString() ?? "",
						note: formData.note?.toString() ?? "",
						is_expiry: formData.is_expiry?.toString() ?? "",
						start_date: formattedStartDate,
						end_date: formattedEndDate,
						information_id: this.infoId,
            account_code: formData.account_code ? Number(formData.account_code) : null
					});

					if (formData.income_type_details && Array.isArray(formData.income_type_details)) {
						this.patchIncomeTypeDetails(formData.income_type_details);
					}

					this.companyNameService.currentNameSource.pipe(this.pickUntil()).subscribe(name => {
						this.governmentName = name;
					});
				}
			});
		} else {
			this.planItemFormGroup = this.fb.group<PayerGovernmentPlanItemForm>(new PayerGovernmentPlanItemForm());
			this.companyNameService.currentNameSource.pipe(this.pickUntil()).subscribe(name => {
				this.governmentName = name;
			});
		}
	}

	formatDuplicateDate(dateString: any): any {
		const parsedDate = moment(dateString, ["DD-MM-YYYY", "YYYY-MM-DD"], true);
		if (parsedDate.isValid()) {
			return parsedDate.format("YYYY-MM-DD");
		} else {
			console.error("Invalid date format:", dateString);
			return null;
		}
	}

	private patchIncomeTypeDetails(details: any): void {
		const incomeTypeDetailsArray = this.planItemFormGroup.get("income_type_details") as FormArray;
		incomeTypeDetailsArray.clear();

		details.forEach((detail: any) => {
			const transformedDetail = {
				income_type_id: typeof detail.income_type_id === "object" ? detail.income_type_id.id : detail.income_type_id,
				opd_discount: detail.opd_discount,
				ipd_discount: detail.ipd_discount
			};
			incomeTypeDetailsArray.push(this.fb.group(transformedDetail));
		});
	}

	public onSubmitCorporatePlan() {
		this.planItemFormGroup.markAllAsTouched();
		if (this.planItemFormGroup.invalid) {
			this.utilityService.scrollToError();
			return;
		}
		const payload = PayerGovernmentPlanItemPayload.mapFromFormModel(
			this.planItemFormGroup.getRawValue() as PayerGovernmentPlanItemFormModel
		);

		this.isLoading = true;

		payload.company_id = this.companyId;
		payload.company_name = this.governmentName;
		payload.information_id = this.infoId;

		if (!this.planId) {
			this.addPlan(payload);
		} else {
			this.updatePlan(payload);
		}
	}

	private addPlan(payload: PayerGovernmentPlanItemPayload) {
		this.isLoading = false;
		this.payerService
			.postInsurePlanItem(payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: res => {
					const successMessage = this.translocoService.translate("plan_created_successfully", {}, "payerType");

					this.utilityService.showSnackBarCloseLabel(successMessage);

					this.routeToBack();
				},
				error: err => {
					this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
				}
			});
	}

	private updatePlan(payload: PayerGovernmentPlanItemPayload) {
		this.isLoading = false;

		if (this.formService.compareValues(this.planItemFormGroup.getRawValue())) {
			return;
		}

		this.payerService
			.updateInsurePlanItem(this.planId, payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: res => {
					const successMessage = this.translocoService.translate("plan_updated_successfully", {}, "payerType");

					this.utilityService.showSnackBarCloseLabel(successMessage);

					this.routeToBack();
				},
				error: err => {
					this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
				}
			});
	}

	public routeToBack() {
		this.router.navigate([`/payer-type/government-management/${this.infoId}/${this.companyId}/plan`]);
	}

	private setBreadcrumbV2() {
		this.breadcrumbV2.setBreadcrumbV2({
			headerTitle: this.translocoService.selectTranslate("government_management", {}, "breadcrumb"),
			items: [
				{
					label: this.translocoService.selectTranslate("payer_type", {}, "breadcrumb"),
					url: "/payer-type/government-management"
				},
				{
					label: this.translocoService.selectTranslate("government_management", {}, "breadcrumb"),
					url: "/payer-type/government-management"
				}
			]
		});
	}

	public openDuplicateItemModal() {
		const formData = this.planItemFormGroup.getRawValue();
		this.formDuplicationService.updateFormData(formData);
		this.matDialog
			.open(GovernmentDuplicateFormPlanComponent, {
				width: MODAL_WIDTH_SM,
				autoFocus: false,
				panelClass: "discount-plane-item-duplicate-panel",
				data: {
					company_id: this.companyId
				}
			})
			.afterClosed()
      .pipe(this.pickFirstOrUntil())
			.subscribe((result: any) => {});
	}

	override ngOnDestroy(): void {
		super.ngOnDestroy();
	}
}
