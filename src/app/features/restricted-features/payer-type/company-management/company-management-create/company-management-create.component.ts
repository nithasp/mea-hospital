import { finalize } from "rxjs";

import { Component, OnInit, ViewChild } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { MatDialog } from "@angular/material/dialog";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { BreadcrumbV2Helper } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper";
import {
	PayerCompanyContractMgtFormModel,
	PayerCompanyContractMgtItemForm,
	PayerCorpContactPersonForm
} from "@shared/models/forms/payer-company-contract-mgmt.form";
import { PayerCompanyContractMgtItemPayload } from "@shared/models/payload/payer-company-contract-mgmt.payload";
import { FormService } from "@shared/services/global-services/base/form.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { PayerTypeWrapperService } from "@shared/services/local-services/wrapper/payer-type-wrapper.service";

import { GetCompanyNameService } from "../../shared/services/get-company-name.service";

import { BasicInfoFormComponent } from "./basic-info-form/basic-info-form.component";

@Component({
	selector: "app-company-management-create",
	templateUrl: "./company-management-create.component.html",
	styleUrls: ["./company-management-create.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "payerType" }]
})
export class CompanyManagementCreateComponent extends BaseComponent implements OnInit {
	@ViewChild(BasicInfoFormComponent) basicInfoComponent: BasicInfoFormComponent;

	public basicItemFormGroup: FormGroup<PayerCompanyContractMgtItemForm>;
	public companyItemId: any;
	public updatedAt: string = "";
	public updatedByName: string = "";
	public isLoading: any;
	public isEdit: boolean = false;
	constructor(
		private fb: FormBuilder,
		private translocoService: TranslocoService,
		private breadcrumbV2: BreadcrumbV2Helper,
		private activateRoute: ActivatedRoute,
		private utilityService: UtilityService,
		private formService: FormService,
		private payerService: PayerTypeWrapperService,
		private router: Router,
		private matDialog: MatDialog,
		private getCompanyNameService: GetCompanyNameService
	) {
		super();
	}

	ngOnInit(): void {
		this.setBreadcrumbV2();
		this.activateRoute.params.pipe(this.pickUntil()).subscribe((params: any) => {
			this.companyItemId = params.id;
		});
		this.initializeForm();
	}

	private initializeForm() {
		this.basicItemFormGroup = this.fb.group(new PayerCompanyContractMgtItemForm());
		if (this.companyItemId) {
			this.isEdit = true;
			this.isLoading = true;
			this.fetchAndPatchData();
		} else {
			const newContactForm = this.fb.group(new PayerCorpContactPersonForm());
			this.basicItemFormGroup.controls.contact_details_list.controls.push(newContactForm);
		}
	}

	private fetchAndPatchData() {
		this.isLoading = true;
		this.payerService
			.getCorpContractCompanyItemById(this.companyItemId)
			.pipe(finalize(() => (this.isLoading = false)))
			.subscribe({
				next: response => {
					const mappedData = PayerCompanyContractMgtFormModel.mapFromViewModel(response);
					this.getCompanyNameService.changeCompanyName(mappedData.company_name);
					this.basicItemFormGroup.patchValue(mappedData);
          this.updatedAt = response.updated_at ?? "";
          this.updatedByName = response.updated_by_name ?? "";
					// if (response.contactPersons && this.basicInfoComponent) {
					// 	this.basicInfoComponent.patchContactPersons(response.contactPersons);
					// }
				},
				error: err => {
					// handle error
				}
			});
	}

	// patchContactFormData(contactPersons: any[]) {
	// 	if (contactPersons && contactPersons.length > 0) {
	// 		this.basicInfoComponent?.patchContactPersons(contactPersons);
	// 	}
	// }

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
					url: "/payer-type/company-contract-management/company-contract-management"
				}
			]
		});
	}

	handleFormSubmit(formData: any) {
		this.basicItemFormGroup.patchValue(formData);
	}

	onSubmitCompanyItem() {
		this.basicItemFormGroup.markAllAsTouched();

		if (this.basicItemFormGroup.invalid) {
			this.utilityService.scrollToError();
			return;
		}
		const payload = PayerCompanyContractMgtItemPayload.mapFromFormModel(
			this.basicItemFormGroup.getRawValue() as PayerCompanyContractMgtFormModel
		);
		console.log("company payload", payload);
		this.isLoading = true;
		if (!this.companyItemId) {
			this.addCompanyItem(payload);
		} else {
			this.updateCompanyItem(payload);
		}
	}

	private addCompanyItem(payload: PayerCompanyContractMgtItemPayload) {
		if (this.basicItemFormGroup.valid) {
			this.isLoading = false;

			this.payerService
				.postCorporateNewCompanyList(payload)
				.pipe(
					this.pickFirstOrUntil(),
					finalize(() => (this.isLoading = false))
				)
				.subscribe({
					next: res => {
						const successMessage = this.translocoService.translate("company_created_successfully", {}, "payerType");
						this.utilityService.showSnackBarCloseLabel(successMessage);
						this.goBack();
					},
					error: err => {
						this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
					}
				});
		} else {
			this.utilityService.displayErrorSnackbarWithMessage("Form is invalid");
			this.basicItemFormGroup.markAllAsTouched();
		}
	}
	private updateCompanyItem(payload: PayerCompanyContractMgtItemPayload) {
		this.isLoading = false;
		this.payerService
			.updateCorpContractCompanyListById(this.companyItemId, payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: res => {
					const successMessage = this.translocoService.translate("company_updated_successfully", {}, "payerType");
					this.utilityService.showSnackBarCloseLabel(successMessage);
					this.goBack();
				},
				error: err => {
					this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
				}
			});
	}

	private goBack() {
		this.router.navigate([`/payer-type/company-contract-management`]);
	}
}
