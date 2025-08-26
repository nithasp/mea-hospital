import { finalize } from "rxjs";

import { Component, OnInit } from "@angular/core";
import { FormBuilder, FormGroup, Validators } from "@angular/forms";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { ReportEnum } from "@shared/enums/report.enum";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

import { IDropdownItemDivision } from "../../setting/core/interfaces/http/IDropdownItem";
import { MasterDataWrapperService } from "../../setting/core/services/wrapper/master-data-wrapper.service";
import { ReferralReportForm, ReferralReportFormModel } from "../core/models/forms/referral-report.form";
import { ReferralReportPayload } from "../core/models/payloads/referral-report.payload";
import { PatientReferralWrapperService } from "../core/services/wrapper/patient-referral-wrapper.service";

@Component({
	selector: "app-referral-report",
	templateUrl: "./referral-report.component.html",
	styleUrls: ["./referral-report.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "patientReferral" }]
})
export class ReferralReportComponent extends BaseComponent implements OnInit {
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

	formGroup: FormGroup<ReferralReportForm>;
	isProcessing = false;
	disableTypeOptions = false;
	divisionOptions: AutoCompleteOption<IDropdownItemDivision>[] = [];
	reportEnum = ReportEnum;
	reportFormatOptions: AutoCompleteOption<any>[] = [
		{
			id: ReportEnum.REFERRAL_HOSPITAL_TYPE,
			value: "รายงานการไปรักษา ร.พ.ภายนอก",
			data: null
		},
		{
			id: ReportEnum.REFERRAL,
			value: "รายงานสรุปตามสาเหตุการไปรักษา",
			data: null
		}
	];

	constructor(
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

		this.formGroup.controls.referralTypes.setValidators([Validators.required]);
		this.formGroup.controls.referralTypes.updateValueAndValidity();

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

		this.formGroup.controls.format.valueChanges.subscribe(formatValue => {
			if (formatValue === ReportEnum.REFERRAL_HOSPITAL_TYPE) {
				this.formGroup.controls.referralTypes.patchValue([1, 2, 3]);
			} else {
				this.formGroup.controls.referralTypes.patchValue(null);
				this.referralTypesChip = [];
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

	submitHandler() {
		// TODO: make form validate required for date-range input
		this.formGroup.markAllAsTouched();

		if (this.formGroup.invalid) {
			return;
		}
		this.isProcessing = true;

		const payload = ReferralReportPayload.mapFromFormModel(this.formGroup.getRawValue() as ReferralReportFormModel);

		payload.mapTypesOption(this.formGroup.controls.referralTypes.value, this.formGroup.controls.permissionTypes.value);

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
		// this.masterDataWrapperService.getDivision(true).subscribe({ // NOTE: not use isAll to get only division
		this.masterDataWrapperService.getDivision().subscribe({
			next: response => {
				this.divisionOptions = response;
			}
		});
	}
}
