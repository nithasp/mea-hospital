import { finalize } from "rxjs";

import { Component, OnInit } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { BreadcrumbV2Helper } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper";
import { ContactDetailsForm } from "@shared/models/forms/contact-details.form";
import { InsuranceManagementForm, InsuranceManagementFormModel } from "@shared/models/forms/insurance-management.form";
import { PayerInsuranceMgtItemPayload } from "@shared/models/payload/payer-insurance-mgmt.payload";
import { FormService } from "@shared/services/global-services/base/form.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { InsuranceManagementWrapperServices } from "@shared/services/local-services/wrapper/insurance-management-wrapper.services";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

import { GetCompanyNameService } from "../../shared/services/get-company-name.service";

@Component({
	selector: "app-insurance-management-create",
	templateUrl: "./insurance-management-create.component.html",
	styleUrls: ["./insurance-management-create.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "payerType" }]
})
export class InsuranceManagementCreateComponent extends BaseComponent implements OnInit {
	public insuranceItemFormGroup: FormGroup<InsuranceManagementForm>;
	public insuranceItemId: number;
	public updatedAt?: string;
	public updatedByName?: string;
	public disableHistory: boolean = false;
	public isLoading: boolean = false;
	public waitingTimeUnit: AutoCompleteOption<any>[];
	public quantityUnitEN: string;
	public quantityUnitLocal: string;
	public isEdit: boolean = false;

	constructor(
		private fb: FormBuilder,
		private translocoService: TranslocoService,
		private breadcrumbV2: BreadcrumbV2Helper,
		private activateRoute: ActivatedRoute,
		private utilityService: UtilityService,
		private insuranceManagementWrapperServices: InsuranceManagementWrapperServices,
		private formService: FormService,
		private router: Router,
		private getCompanyNameService: GetCompanyNameService
	) {
		super();
	}

	ngOnInit(): void {
		this.activateRoute.params.pipe(this.pickUntil()).subscribe((params: any) => {
			this.insuranceItemId = params.id;
		});
		this.initializeForm();
		this.setBreadcrumbV2();

		if (this.insuranceItemId) {
			this.isEdit = true;
		}
	}

	private initializeForm() {
		this.insuranceItemFormGroup = this.fb.group<InsuranceManagementForm>(new InsuranceManagementForm());
		if (this.insuranceItemId) {
			this.isLoading = true;
			this.insuranceManagementWrapperServices
				.getInsuranceItemById(Number(this.insuranceItemId))
				.pipe(
					this.pickFirstOrUntil(),
					finalize(() => (this.isLoading = false))
				)
				.subscribe({
					next: response => {
						this.updatedAt = response.updated_at;
						this.updatedByName = response.updated_by_name;
						const mappedData = InsuranceManagementFormModel.mapFromViewModel(response);
						this.insuranceItemFormGroup.patchValue(mappedData);
						this.getCompanyNameService.changeCompanyName(mappedData.company_name);
						this.formService.setInitialFormValue(this.insuranceItemFormGroup.getRawValue());
					},
					error: err => {
						this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
					}
				});
		} else {
			const newContactForm = this.fb.group(new ContactDetailsForm());

			this.insuranceItemFormGroup.controls.contact_details_list.controls.push(newContactForm);
		}
	}

	public onSubmitInsuranceItem() {
		this.insuranceItemFormGroup.markAllAsTouched();

		if (this.insuranceItemFormGroup.invalid) {
			this.utilityService.scrollToError();
			return;
		}
		const payload = PayerInsuranceMgtItemPayload.mapFromFormModel(
			this.insuranceItemFormGroup.getRawValue() as InsuranceManagementFormModel
		);
		this.isLoading = true;
		if (!this.isEdit) {
			this.addInsuranceItem(payload);
		} else {
			this.updateInsuranceItem(payload);
		}
	}

	private addInsuranceItem(payload: PayerInsuranceMgtItemPayload) {
		payload.is_active = payload.is_active ? 1 : 0;
		this.isLoading = false;
		this.insuranceManagementWrapperServices
			.postNewInsuranceList(payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: res => {
					const successMessage = this.translocoService.translate("insurance_created_successfully", {}, "payerType");
					this.utilityService.showSnackBarCloseLabel(successMessage);
					this.goBack();
				},
				error: err => {
					this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
				}
			});
	}

	private updateInsuranceItem(payload: PayerInsuranceMgtItemPayload) {
		this.isLoading = false;
		this.insuranceManagementWrapperServices
			.updateInsuranceListbyId(this.insuranceItemId, payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: res => {
					const successMessage = this.translocoService.translate("insurance_updated_successfully", {}, "payerType");
					this.utilityService.showSnackBarCloseLabel(successMessage);
					this.goBack();
				},
				error: err => {
					this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
				}
			});
	}

	private setBreadcrumbV2(): void {
		this.breadcrumbV2.setBreadcrumbV2({
			headerTitle: this.translocoService.selectTranslate("insurance_management", {}, "breadcrumb"),
			items: [
				{
					label: this.translocoService.selectTranslate("payer_type", {}, "breadcrumb"),
					url: "/payer-type/insurance-management"
				},
				{
					label: this.translocoService.selectTranslate("insurance-management", {}, "breadcrumb"),
					url: "/payer-type/insurance-management"
				}
			]
		});
	}
	private goBack() {
		this.router.navigate([`/payer-type/insurance-management`]);
	}
}
