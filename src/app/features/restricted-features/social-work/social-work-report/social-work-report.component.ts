import { finalize } from "rxjs";

import { Component, OnInit } from "@angular/core";
import { FormBuilder, FormGroup, Validators } from "@angular/forms";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { ReportEnum } from "@shared/enums/report.enum";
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
import { SocialWorkReportFormModel } from "../core/models/forms/social-work-report.form";
import { SocialWorkReportPayload } from "../core/models/payloads/social-work-report.payload";
import { SocialWorkConsultingWrapperService } from "../core/services/wrapper/social-work-consulting-wrapper.service";

@Component({
	selector: "app-social-work-report",
	templateUrl: "./social-work-report.component.html",
	styleUrls: ["./social-work-report.component.scss"]
})
export class SocialWorkReportComponent extends BaseComponent implements OnInit {
	formGroup: FormGroup<ReferralReportForm>;
	isProcessing = false;
	disableTypeOptions = false;
	divisionOptions: AutoCompleteOption<IDropdownItemDivision>[] = [];
	ReportEnum = ReportEnum;

	referralTypeOptions: Array<AutoCompleteOption<any>> = [
		// {
		// 	id: 1,
		// 	value: "ใบส่งตัว",
		// 	data: null
		// },
		{
			id: 2,
			value: "ใบส่งตัวอุบัติเหตุ",
			data: null
		}
		// {
		// 	id: 3,
		// 	value: "งานล้างไต",
		// 	data: null
		// }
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

	suggestionTypeOptions: Array<AutoCompleteOption<any>> = [
		{
			id: 1,
			value: "ให้คำปรึกษาภายใน",
			data: null
		},
		{
			id: 2,
			value: "ให้คำปรึกษาและพาไปข้างนอก",
			data: null
		}
	];
	reportFormatOptions: AutoCompleteOption<any>[] = [
		{
			id: ReportEnum.ACCIDENT_REFERRAL,
			value: "รายงานสรุปรายการใบส่งตัว",
			data: null
		},
		{
			id: ReportEnum.CONSULTING,
			value: "รายงานสรุปบริการให้คำปรึกษางานสังคมสงเคราะห์",
			data: null
		}
	];
	referralTypesChip: Array<AutoCompleteOption<any>> = [];
	permissionTypesChip: Array<AutoCompleteOption<any>> = [];
	suggestionTypesChip: Array<AutoCompleteOption<any>> = [];

	constructor(
		private authenticationService: AuthenticationService,
		private translocoService: TranslocoService,
		private fb: FormBuilder,
		private patientReferralWrapperService: PatientReferralWrapperService,
		private masterDataWrapperService: MasterDataWrapperService,
		private utilityService: UtilityService,

		private socialWorkConsultingWrapperService: SocialWorkConsultingWrapperService // for SocialWork-report Type
	) {
		super();
	}

	ngOnInit() {
		this.initializeForm();
		this.getDivision();
	}

	initializeForm() {
		this.formGroup = this.fb.group<ReferralReportForm>(new ReferralReportForm());

		this.formGroup.controls.format.valueChanges.subscribe(formatValue => {
			if (formatValue === ReportEnum.ACCIDENT_REFERRAL) {
				this.formGroup.controls.referralTypes.setValidators([Validators.required]);
				this.formGroup.controls.referralTypes.updateValueAndValidity();
				this.formGroup.controls.suggestionTypes.removeValidators([Validators.required]);
			}
			if (formatValue === ReportEnum.CONSULTING) {
				this.formGroup.controls.suggestionTypes.setValidators([Validators.required]);
				this.formGroup.controls.suggestionTypes.updateValueAndValidity();
				this.formGroup.controls.referralTypes.removeValidators([Validators.required]);
			}
		});

		this.formGroup.controls.division.valueChanges.subscribe(divisionValue => {
			if (this.divisionOptions?.length === divisionValue?.length) {
				this.formGroup.controls.all_division.patchValue(true);
			} else {
				this.formGroup.controls.all_division.patchValue(false);
			}

			if (divisionValue?.length) {
				const newDivisionChips: AutoCompleteOption<IDropdownItemDivision>[] = [];
				divisionValue.map(item => {
					const findDivisionOption = this.divisionOptions.find(i => i.id === item);
					if (findDivisionOption) newDivisionChips.push(findDivisionOption);
				});
				this.formGroup.controls.divisionChips.patchValue(newDivisionChips);
			} else {
				this.formGroup.controls.divisionChips.patchValue([]);
			}
		});
	}
	updateAllDivisionValue(value: boolean) {
		if (value && this.divisionOptions) {
			const newMapAllDivision: number[] = [];
			this.divisionOptions.forEach(item => {
				newMapAllDivision.push(item.id);
			});
			this.formGroup.controls.division.patchValue(newMapAllDivision);
		} else {
			this.formGroup.controls.division.patchValue([]);
		}
	}

	setChipDivision(division: Array<AutoCompleteOption<any>> | AutoCompleteOption<any>) {
		this.formGroup.controls.divisionChips.patchValue(division as Array<AutoCompleteOption<any>>);
	}

	setChipReferralTypes(referralTypes: Array<AutoCompleteOption<any>> | AutoCompleteOption<any>) {
		this.referralTypesChip = referralTypes as Array<AutoCompleteOption<any>>;
	}

	setChipPermissionTypes(permissionTypes: Array<AutoCompleteOption<any>> | AutoCompleteOption<any>) {
		this.permissionTypesChip = permissionTypes as Array<AutoCompleteOption<any>>;
	}

	setChipSuggestionTypes(suggestionTypes: Array<AutoCompleteOption<any>> | AutoCompleteOption<any>) {
		this.suggestionTypesChip = suggestionTypes as Array<AutoCompleteOption<any>>;
	}

	submitHandler() {
		this.formGroup.markAllAsTouched();

		if (this.formGroup.invalid) {
			return;
		}
		this.isProcessing = true;

		if (this.formGroup.controls.format.value === ReportEnum.ACCIDENT_REFERRAL) {
			const payload = ReferralReportPayload.mapFromFormModel(this.formGroup.getRawValue() as ReferralReportFormModel);
			payload.mapTypesOption(
				this.formGroup.controls.referralTypes.value,
				this.formGroup.controls.permissionTypes.value
			);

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
		} else if (this.formGroup.controls.format.value === ReportEnum.CONSULTING) {
			const payload = SocialWorkReportPayload.mapFromFormModel(
				this.formGroup.getRawValue() as SocialWorkReportFormModel
			);
			payload.mapTypesOption(
				this.formGroup.controls.suggestionTypes.value,
				this.formGroup.controls.permissionTypes.value
			);

			this.socialWorkConsultingWrapperService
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
	}

	cancelHandler() {
		console.log("Default Cancel clicked");
		this.formGroup.reset();
	}

	private getDivision() {
		this.masterDataWrapperService.getDivision().subscribe({
			next: response => {
				this.divisionOptions = response;
			}
		});
	}
}
