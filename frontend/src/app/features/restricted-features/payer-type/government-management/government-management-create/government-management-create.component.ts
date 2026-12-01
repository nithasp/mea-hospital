import { finalize } from "rxjs";

import { Component, OnInit } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { ActivatedRoute, Router } from "@angular/router";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { BreadcrumbV2Helper } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper";
import { ContactDetailsForm } from "@shared/models/forms/contact-details.form";
import {
	GovernmentManagementForm,
	GovernmentManagementFormModel
} from "@shared/models/forms/government-management.form";
import { PayerGovernmentManagementInfoPayload } from "@shared/models/payload/payer-government-management-info.payload";
import { FormService } from "@shared/services/global-services/base/form.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { GovernmentManagementWrapperServices } from "@shared/services/local-services/wrapper/government-management-wrapper.services";

import { GetCompanyNameService } from "../../shared/services/get-company-name.service";

@Component({
	selector: "app-government-management-create",
	templateUrl: "./government-management-create.component.html",
	styleUrls: ["./government-management-create.component.scss"]
})
export class GovernmentManagementCreateComponent extends BaseComponent implements OnInit {
	public governmentInfoFormGroup: FormGroup<GovernmentManagementForm>;
	public governmentInfoItemId: number;
	public isLoading: boolean = false;
	public isEdit: boolean = false;
	public updatedAt: string = "";
	public updatedBy: string = "";

	constructor(
		private fb: FormBuilder,
		private translocoService: TranslocoService,
		private breadcrumbV2: BreadcrumbV2Helper,
		private activateRoute: ActivatedRoute,
		private utilityService: UtilityService,
		private governmentManagementWrapperServices: GovernmentManagementWrapperServices,
		private formService: FormService,
		private router: Router,
		private getCompanyNameService: GetCompanyNameService
	) {
		super();
	}

	ngOnInit(): void {
		this.activateRoute.params.pipe(this.pickUntil()).subscribe((params: any) => {
			if (params?.id) {
				this.governmentInfoItemId = Number(params.id);
				this.isEdit = true;
			}
		});
		this.initializeForm();
		this.setBreadcrumbV2();
	}

	private initializeForm() {
		this.governmentInfoFormGroup = this.fb.group<GovernmentManagementForm>(new GovernmentManagementForm());
		if (this.governmentInfoItemId) {
			this.isLoading = true;
			this.governmentManagementWrapperServices
				.getGovernmentInformationItemById(this.governmentInfoItemId)
				.pipe(
					this.pickFirstOrUntil(),
					finalize(() => (this.isLoading = false))
				)
				.subscribe({
					next: response => {
						this.updatedAt = response.updated_at ?? "";
						this.updatedBy = response.updated_by_name ?? "";
						const mappedData = GovernmentManagementFormModel.mapFromViewModel(response);
						this.governmentInfoFormGroup.patchValue(mappedData);
						this.formService.setInitialFormValue(this.governmentInfoFormGroup.getRawValue());
						this.getCompanyNameService.changeCompanyName(mappedData.government_name);
					},
					error: err => {
						this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
					}
				});
		} else {
			const newContactForm = this.fb.group(new ContactDetailsForm());
			this.governmentInfoFormGroup.controls.contact_details_list.controls.push(newContactForm);
		}
	}

	public onSubmitGovernmentInfo() {
		this.governmentInfoFormGroup.markAllAsTouched();

		if (this.governmentInfoFormGroup.invalid) {
			this.utilityService.scrollToError();
			return;
		}
		const payload = PayerGovernmentManagementInfoPayload.mapFromFormModel(
			this.governmentInfoFormGroup.getRawValue() as GovernmentManagementFormModel
		);
		this.isLoading = true;
		this.isEdit ? this.updateGovernmentMgmentInfo(payload) : this.createGovernmentMgmentInfo(payload);
	}

	private createGovernmentMgmentInfo(payload: PayerGovernmentManagementInfoPayload) {
		this.isLoading = false;
		this.governmentManagementWrapperServices
			.createGovernmentManagementInformation(payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					const successMessage = this.translocoService.translate(
						"government_information_created_successfully",
						{},
						"payerGovernmentManagement"
					);
					this.utilityService.showSnackBarCloseLabel(successMessage);
					this.routeToBack();
				},
				error: err => {
					this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
				}
			});
	}

	private updateGovernmentMgmentInfo(payload: PayerGovernmentManagementInfoPayload) {
		this.isLoading = false;
		this.governmentManagementWrapperServices
			.updateGovernmentManagementInformation(this.governmentInfoItemId, payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					const successMessage = this.translocoService.translate(
						"government_information_updated_successfully",
						{},
						"payerGovernmentManagement"
					);
					this.utilityService.showSnackBarCloseLabel(successMessage);
					this.routeToBack();
				},
				error: err => {
					this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
				}
			});
	}

	private setBreadcrumbV2(): void {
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

	public routeToBack() {
		this.router.navigate([`/payer-type/government-management`]);
	}
}
