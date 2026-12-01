import { Component, OnInit } from "@angular/core";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { BaseComponent } from "@shared/components/base/base.component";
import { FormBuilder, FormGroup } from "@angular/forms";
import { AppUserTimeoutConfig, AppUserTimeoutConfigModel } from "@shared/models/forms/app-user.form";
import { TimeoutDurationEnum } from "@shared/enums/timeout-duration.enum";
import { AppUserAutoTimeoutConfig } from "@shared/models/payload/app-user.payload";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { AppUserWrapperService } from "@shared/services/local-services/wrapper/app-user-wrapper.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AppUserAutoTimeoutConfigViewModel } from "@shared/models/view/app-user.view";
import { finalize } from "rxjs/operators";
import { TranslocoService } from "@jsverse/transloco";
import { IRecordedBy } from "@shared/models/interfaces/http/IRecordedBy";

@Component({
	selector: "app-time-out-configuration",
	templateUrl: "./time-out-configuration.component.html",
	styleUrls: ["./time-out-configuration.component.scss"]
})
export class TimeOutConfigurationComponent extends BaseComponent implements OnInit {
	configTime: Array<AutoCompleteOption<any>> = [
		{
			data: null,
			id: null,
			value: "Minutes"
		}
	];
	timeoutConfigForm: FormGroup<AppUserTimeoutConfig>;
	organizationId: string;
	isSaving = false;
	timeoutConfigDetails: AppUserAutoTimeoutConfigViewModel;
	recordedBy: IRecordedBy;
	recordedAt: string;
	isFetchingDetails = true;

	constructor(
		private fb: FormBuilder,
		private companyWrapperService: CompanyWrapperService,
		private appUserWrapperService: AppUserWrapperService,
		private utilityService: UtilityService,
		private translocoService: TranslocoService
	) {
		super();
	}

	ngOnInit() {
		this.getCompanyDetails();
		this.initiateComponent();
	}

	private getCompanyDetails() {
		this.companyWrapperService
			.getFirstCompanyDetails()
			.pipe(this.pickUntil())
			.subscribe({
				next: data => {
					if (!data?.idUlid) {
						return;
					}
					this.organizationId = data?.idUlid;
					this.getTimeoutConfigDetails();
				}
			});
	}

	initiateComponent() {
		this.timeoutConfigForm = this.fb.group(new AppUserTimeoutConfig());
	}

	getTimeoutConfigDetails() {
		this.isFetchingDetails = true;
		this.appUserWrapperService
			.getAutoTimeoutConfig(this.organizationId)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					this.isFetchingDetails = false;
				})
			)
			.subscribe({
				next: response => {
					this.timeoutConfigDetails = response;
					this.recordedBy = response.updatedBy;
					this.recordedAt = response.updatedAt;
					const formData = AppUserTimeoutConfigModel.mapFromModel(this.timeoutConfigDetails);
					this.timeoutConfigForm.patchValue(formData, { emitEvent: false });
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	onSave() {
		if (this.timeoutConfigForm.invalid || !this.organizationId) {
			return;
		}
		this.isSaving = true;
		const payload = AppUserAutoTimeoutConfig.mapForPayload(this.timeoutConfigForm.value as AppUserTimeoutConfigModel);
		payload.organizationIdUlid = this.organizationId;
		this.appUserWrapperService
			.setAutoTimeoutConfig(payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					this.isSaving = false;
				})
			)
			.subscribe({
				next: response => {
					const formData = AppUserTimeoutConfigModel.mapFromModel(response);
					this.timeoutConfigForm.patchValue(formData, { emitEvent: false });
					this.utilityService.showSnackBarCloseLabel(
						this.translocoService.translate("Timeout config updated successfully")
					);
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}
}
