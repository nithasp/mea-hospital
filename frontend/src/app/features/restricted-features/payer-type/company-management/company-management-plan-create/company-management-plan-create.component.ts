import { finalize } from "rxjs";
import moment from "moment";

import { Component, OnDestroy, OnInit } from "@angular/core";
import { FormArray, FormBuilder, FormGroup } from "@angular/forms";
import { MatDialog } from "@angular/material/dialog";
import { ActivatedRoute, Router } from "@angular/router";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { BreadcrumbV2Helper } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper";
import { MODAL_WIDTH_SM } from "@shared/constants/utility";
import {
	PayerCorporatePlanItemForm,
	PayerCorporatePlanItemFormModel,
	PayerCorpPlanIncomeForm
} from "@shared/models/forms/payer-corporate-plan.form";
import { PayerCorpPlanItemPayload } from "@shared/models/payload/payer-corporate-plan.payload";
import { FormService } from "@shared/services/global-services/base/form.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { PayerTypeWrapperService } from "@shared/services/local-services/wrapper/payer-type-wrapper.service";

import { FormDuplicationServiceService } from "../../shared/services/form-duplication-service.service";
import { GetCompanyNameService } from "../../shared/services/get-company-name.service";

import { DuplicateFormCorporatePlanComponent } from "./duplicate-form-corporate-plan/duplicate-form-corporate-plan.component";

@Component({
	selector: "app-company-management-plan-create",
	templateUrl: "./company-management-plan-create.component.html",
	styleUrls: ["./company-management-plan-create.component.scss"]
})
export class CompanyManagementPlanCreateComponent extends BaseComponent implements OnInit, OnDestroy {
	public payerCorpPlanItemFormGroup: FormGroup<PayerCorporatePlanItemForm>;
	public corporatePlanId: number;
	public updatedAt?: string;
	public updatedByName?: string;
	public isLoading: boolean = false;
	public isSaved: boolean = false;
	public companyId: string;
	public infoId: number;
	public duplicatePage: any;
	public CorpName: string = "";

	constructor(
		private fb: FormBuilder,
		private translocoService: TranslocoService,
		private activateRoute: ActivatedRoute,
		private utilityService: UtilityService,
		private formService: FormService,
		private payerService: PayerTypeWrapperService,
		private router: Router,
		private matDialog: MatDialog,
		private formDuplicationService: FormDuplicationServiceService,
		private breadcrumbV2: BreadcrumbV2Helper,
		private companyNameService: GetCompanyNameService
	) {
		super();
	}

	ngOnInit(): void {
		this.activateRoute.params.pipe(this.pickUntil()).subscribe((params: any) => {
			this.infoId = Number(params.id);
			this.companyId = decodeURIComponent(params.company_id);
			this.corporatePlanId = Number(params.planId);
		});
		this.duplicatePage = this.router.url.includes("/duplicate-create");
		this.initializeForm();
		this.setBreadcrumbV2();
	}

	private initializeForm() {
		this.payerCorpPlanItemFormGroup = this.fb.group<PayerCorporatePlanItemForm>(new PayerCorporatePlanItemForm());
		this.payerCorpPlanItemFormGroup.controls.company_id.setValue(this.companyId);
		this.payerCorpPlanItemFormGroup.controls.id.setValue(this.corporatePlanId);
		if (this.corporatePlanId) {
			this.isLoading = true;
			this.payerService
				.getCorporatePlanListById(this.corporatePlanId)
				.pipe(
					this.pickFirstOrUntil(),
					finalize(() => (this.isLoading = false))
				)
				.subscribe({
					next: response => {
						this.updatedAt = response.updated_at;
						this.updatedByName = response.updated_by_name;

						const mappedData = PayerCorporatePlanItemFormModel.mapFromViewModel(response);
						this.payerCorpPlanItemFormGroup.patchValue(mappedData);

						mappedData?.income_type_details?.map(row => {
							const formGroup = this.fb.group(new PayerCorpPlanIncomeForm());
							formGroup.patchValue(row);
							this.payerCorpPlanItemFormGroup.controls.income_type_details.push(formGroup);
						});
						this.CorpName = mappedData.company_name;
						this.formService.setInitialFormValue(this.payerCorpPlanItemFormGroup.getRawValue());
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
					this.payerCorpPlanItemFormGroup.patchValue({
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

					if (formData.income_type_details) {
						this.patchIncomeTypeDetails(formData.income_type_details);
					}

					this.companyNameService.currentNameSource.pipe(this.pickUntil()).subscribe(name => {
						this.CorpName = name;
					});
				}
			});
		} else {
			this.payerCorpPlanItemFormGroup = this.fb.group<PayerCorporatePlanItemForm>(new PayerCorporatePlanItemForm());
			this.companyNameService.currentNameSource.pipe(this.pickUntil()).subscribe(name => {
				this.CorpName = name;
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
		const incomeTypeDetailsArray = this.payerCorpPlanItemFormGroup.get("income_type_details") as FormArray;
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
		this.payerCorpPlanItemFormGroup.markAllAsTouched();

		if (this.payerCorpPlanItemFormGroup.invalid) {
			this.utilityService.scrollToError();
			return;
		}

		const payload = PayerCorpPlanItemPayload.mapFromFormModel(
			this.payerCorpPlanItemFormGroup.getRawValue() as PayerCorporatePlanItemFormModel
		);

		this.isLoading = true;
		this.isSaved = false;
		payload.company_id = this.companyId;
		payload.information_id = this.infoId;

		if (!this.corporatePlanId) {
			this.addCorporatePlan(payload);
		} else {
			this.updateCorporatePlan(payload);
		}
	}

	private addCorporatePlan(payload: PayerCorpPlanItemPayload) {
		this.payerService
			.postCorporatePlanList(payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: res => {
					const successMessage = this.translocoService.translate("plan_created_successfully", {}, "payerType");

					this.utilityService.showSnackBarCloseLabel(successMessage);
					this.isSaved = true;
					this.routeToBack();
				},
				error: err => {
					this.isSaved = false;
					this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
				}
			});
	}

	private updateCorporatePlan(payload: PayerCorpPlanItemPayload) {
		if (this.formService.compareValues(this.payerCorpPlanItemFormGroup.getRawValue())) {
			return;
		}

		this.payerService
			.updateCorporatePlanList(this.corporatePlanId, payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: res => {
					const successMessage = this.translocoService.translate("plan_updated_successfully", {}, "payerType");

					this.utilityService.showSnackBarCloseLabel(successMessage);

					this.isSaved = true;

					this.routeToBack();
				},
				error: err => {
					this.isSaved = false;
					this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
				}
			});
	}

	private setBreadcrumbV2() {
		this.breadcrumbV2.setBreadcrumbV2({
			headerTitle: this.translocoService.selectTranslate("company_contract_management", {}, "breadcrumb"),
			items: [
				{
					label: this.translocoService.selectTranslate("payer_type", {}, "breadcrumb"),
					url: "/payer-type/company-contract-management"
				},
				{
					label: this.translocoService.selectTranslate("company_contract_management", {}, "breadcrumb"),
					url: "/payer-type/company-contract-management"
				}
			]
		});
	}

	public openDuplicateItemModal() {
		const formData = this.payerCorpPlanItemFormGroup.getRawValue();
		this.formDuplicationService.updateFormData(formData);
		this.matDialog
			.open(DuplicateFormCorporatePlanComponent, {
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

	// public hasChanges() {
	// 	this.discountFactorFormComponent?.handleSave();
	// 	return this.formService.justCompareValues(this.payerCorpPlanItemFormGroup.getRawValue());
	// }

	public saveChanges() {
		this.onSubmitCorporatePlan();
	}

	public routeToBack() {
		this.router.navigate([`/payer-type/company-contract-management/${this.infoId}/${this.companyId}/plan`]);
	}

	override ngOnDestroy(): void {
		super.ngOnDestroy();
	}
}
