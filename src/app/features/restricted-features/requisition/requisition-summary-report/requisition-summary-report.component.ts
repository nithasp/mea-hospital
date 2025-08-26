import { finalize } from "rxjs";

import { Component, OnInit } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

import {
	ReferralReportForm,
	ReferralReportFormModel
} from "../../patient-referral/core/models/forms/referral-report.form";
import { ReferralReportPayload } from "../../patient-referral/core/models/payloads/referral-report.payload";
import { PatientReferralWrapperService } from "../../patient-referral/core/services/wrapper/patient-referral-wrapper.service";
import { IDropdownItemDivision } from "../../setting/core/interfaces/http/IDropdownItem";
import { MasterDataWrapperService } from "../../setting/core/services/wrapper/master-data-wrapper.service";

@Component({
	selector: "app-requisition-summary-report",
	templateUrl: "./requisition-summary-report.component.html",
	styleUrls: ["./requisition-summary-report.component.scss"]
})
export class RequisitionSummaryReportComponent extends BaseComponent implements OnInit {
	formGroup: FormGroup<ReferralReportForm>;
	isProcessing = false;
	disableTypeOptions = false;
	divisionOptions: AutoCompleteOption<IDropdownItemDivision>[] = [];

	referralTypeOptions: Array<AutoCompleteOption<any>> = [
		{
			id: 1,
			value: "ใบส่งตัว",
			data: null
		},
		{
			id: 2,
			value: "ใบส่งตัวอุบัติเหตุ",
			data: null
		},
		{
			id: 3,
			value: "งานล้างไต",
			data: null
		}
	];

	permissionTypeOptions: Array<AutoCompleteOption<any>> = [
		{
			id: 1,
			value: "พนักงาน",
			data: null
		},
		{
			id: 2,
			value: "ครอบครัว",
			data: null
		},
		{
			id: 3,
			value: "บุคคลภายนอก",
			data: null
		}
	];
	referralTypesChip: Array<AutoCompleteOption<any>> = [];
	permissionTypesChip: Array<AutoCompleteOption<any>> = [];

	constructor(
		private authenticationService: AuthenticationService,
		private translocoService: TranslocoService,
		private fb: FormBuilder,
		private patientReferralWrapperService: PatientReferralWrapperService,
		private masterDataWrapperService: MasterDataWrapperService,
		private utilityService: UtilityService
	) {
		super();
	}

	ngOnInit() {
		this.initializeForm();
		this.getDivision();
	}

	initializeForm() {
		this.formGroup = this.fb.group<ReferralReportForm>(new ReferralReportForm());

		this.formGroup.controls.division.valueChanges.subscribe(divisionValue => {
			// if (divisionValue === 1) {
			// 	this.formGroup.controls.referralTypes.patchValue([1, 2, 3]);
			// 	this.referralTypesChip = this.referralTypeOptions;
			// 	this.formGroup.controls.permissionTypes.patchValue([1, 2, 3]);
			// 	this.permissionTypesChip = this.permissionTypeOptions;
			// 	this.disableTypeOptions = true;
			// } else {
			// 	this.disableTypeOptions = false;
			// }
		});
	}

	setChipReferralTypes(referralTypes: Array<AutoCompleteOption<any>> | AutoCompleteOption<any>) {
		this.referralTypesChip = referralTypes as Array<AutoCompleteOption<any>>;
	}

	setChipPermissionTypes(permissionTypes: Array<AutoCompleteOption<any>> | AutoCompleteOption<any>) {
		this.permissionTypesChip = permissionTypes as Array<AutoCompleteOption<any>>;
	}

	submitHandler() {
		this.formGroup.markAllAsTouched();

		if (this.formGroup.invalid) {
			return;
		}
		this.isProcessing = true;

		const payload = ReferralReportPayload.mapFromFormModel(this.formGroup.getRawValue() as ReferralReportFormModel);
		// payload.mapDateRange(this.formGroup.controls.dateRange.value as IDateRange);
		// if (this.formGroup.controls.division.value !== 1) {
		// 	payload.mapTypesOption(
		// 		this.formGroup.controls.referralTypes.value,
		// 		this.formGroup.controls.permissionTypes.value
		// 	);
		// }

		this.patientReferralWrapperService
			.getReportPdfByFilter(payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isProcessing = false))
			)
			.subscribe({
				next: response => {
					this.isProcessing = false;

					const fileURL = URL.createObjectURL(response);
					window.open(fileURL, "_blank");
				},
				error: err => {
					console.error("An error occurred while fetching PDF:", err);
					this.isProcessing = false;
					this.utilityService.displayErrorSnackbar(err);
				}
			});
	}

	cancelHandler() {
		console.log("Default Cancel clicked");
		this.formGroup.reset();
	}

	private getDivision() {
		this.masterDataWrapperService.getDivision(true).subscribe({
			next: response => {
				this.divisionOptions = response;
			}
		});
	}
}
