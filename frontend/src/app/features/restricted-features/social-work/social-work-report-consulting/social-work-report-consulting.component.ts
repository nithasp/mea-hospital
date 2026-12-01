import { finalize } from "rxjs";

import { Component, OnInit } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

import { IDropdownItemDivision } from "../../setting/core/interfaces/http/IDropdownItem";
import { SocialWorkReportForm, SocialWorkReportFormModel } from "../core/models/forms/social-work-report.form";
import { SocialWorkReportPayload } from "../core/models/payloads/social-work-report.payload";
import { SocialWorkConsultingWrapperService } from "../core/services/wrapper/social-work-consulting-wrapper.service";

@Component({
	selector: "app-social-work-report-consulting",
	templateUrl: "./social-work-report-consulting.component.html",
	styleUrls: ["./social-work-report-consulting.component.scss"]
})
export class SocialWorkReportConsultingComponent extends BaseComponent implements OnInit {
	formGroup: FormGroup<SocialWorkReportForm>;
	isProcessing = false;
	disableTypeOptions = false;
	divisionOptions: AutoCompleteOption<IDropdownItemDivision>[] = [];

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
	suggestionTypesChip: Array<AutoCompleteOption<any>> = [];
	permissionTypesChip: Array<AutoCompleteOption<any>> = [];

	constructor(
		private authenticationService: AuthenticationService,
		private translocoService: TranslocoService,
		private fb: FormBuilder,
		private socialWorkConsultingWrapperService: SocialWorkConsultingWrapperService,
		private utilityService: UtilityService
	) {
		super();
	}

	ngOnInit() {
		this.initializeForm();
		this.getDivision();
	}

	initializeForm() {
		this.formGroup = this.fb.group<SocialWorkReportForm>(new SocialWorkReportForm());

		this.formGroup.controls.division.valueChanges.subscribe(divisionValue => {
			// if (divisionValue === 1) {
			// 	this.formGroup.controls.suggestionTypes.patchValue([1, 2, 3]);
			// 	this.suggestionTypesChip = this.suggestionTypeOptions;
			// 	this.formGroup.controls.permissionTypes.patchValue([1, 2, 3]);
			// 	this.permissionTypesChip = this.permissionTypeOptions;
			// 	this.disableTypeOptions = true;
			// } else {
			// 	this.disableTypeOptions = false;
			// }
		});
	}

	setChipSuggestionTypes(suggestionTypes: Array<AutoCompleteOption<any>> | AutoCompleteOption<any>) {
		this.suggestionTypesChip = suggestionTypes as Array<AutoCompleteOption<any>>;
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

		const payload = SocialWorkReportPayload.mapFromFormModel(this.formGroup.getRawValue() as SocialWorkReportFormModel);
		// payload.mapDateRange(this.formGroup.controls.dateRange.value as IDateRange);
		// if (this.formGroup.controls.division.value !== 1) {
		payload.mapTypesOption(
			this.formGroup.controls.suggestionTypes.value,
			this.formGroup.controls.permissionTypes.value
		);
		// }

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
					this.isProcessing = false;
					this.utilityService.displayErrorSnackbar(err);
				}
			});
	}

	cancelHandler() {
		this.formGroup.reset();
	}

	private getDivision() {
		this.socialWorkConsultingWrapperService.getDivision(true).subscribe({
			next: response => {
				this.divisionOptions = response;
			}
		});
	}
}
