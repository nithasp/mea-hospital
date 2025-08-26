import { Component, Input, OnInit } from "@angular/core";
import { FormGroup, Validators } from "@angular/forms";
import { MatSlideToggleChange } from "@angular/material/slide-toggle";
import { BaseComponent } from "@shared/components/base/base.component";
import { TEXT_AREA_MAX_CHARS } from "@shared/constants/utility";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { CorpPharmacyItemForm } from "@shared/models/forms/corp-pharmacy-item.form";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { IRadio } from "@ui/controls/input-radio/input-radio.interfaces";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { finalize } from "rxjs";
import { NUMBER_WITHOUT_DECIMAL_REGEXP } from "@shared/constants/regexp";

@Component({
	selector: "app-medical-condition",
	templateUrl: "./medical-condition.component.html",
	styleUrls: ["./medical-condition.component.scss"]
})
export class MedicalConditionComponent extends BaseComponent implements OnInit {
	@Input() medicalConditionFormControl: FormGroup<CorpPharmacyItemForm>;
	@Input() disableChild: boolean;
	@Input() disablePregnancyAlertMessage: boolean;
	@Input() disableSexRadio: boolean;
	@Input() sexRadioData: IRadio[] = [];
	@Input() isEdit: boolean = false;


	public waitingAgeUnit: AutoCompleteOption<any>[] = [];
	public isLoading = false;
	public descMaxChar = TEXT_AREA_MAX_CHARS;

	constructor(private utilityService: UtilityService, private sharedWrapperService: SharedWrapperService) {
		super();
	}

	ngOnInit(): void {
		this.getEnumData(EnumTypesApiEnum.AGE_UNIT);
		this.toggleChild(Boolean(this.medicalConditionFormControl.controls.child_status.value));
		this.togglePregnancy(Boolean(this.medicalConditionFormControl.controls.pregnancy_and_lactation_status.value));
		this.toggleSex(Boolean(this.medicalConditionFormControl.controls.sex_status.value));
	}

	getEnumData(enum_type: string) {
		let filters: any = {
			enum_type: enum_type
		};

		this.sharedWrapperService
			.getEnumType(filters)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					if (enum_type === EnumTypesApiEnum.AGE_UNIT) this.waitingAgeUnit = response;
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	toggleChild(data: boolean) {
		if (data) {
			this.medicalConditionFormControl.controls["child_min_age"].setValidators([
        Validators.required,
				Validators.pattern(NUMBER_WITHOUT_DECIMAL_REGEXP)
			]);
			this.medicalConditionFormControl.controls["child_minimum_age_unit"].setValidators([
				Validators.pattern(NUMBER_WITHOUT_DECIMAL_REGEXP)
			]);
			this.medicalConditionFormControl.controls["child_max_age"].setValidators([
        Validators.required,
				Validators.pattern(NUMBER_WITHOUT_DECIMAL_REGEXP)
			]);
			this.medicalConditionFormControl.controls["child_maximum_age_unit"].setValidators([
				Validators.pattern(NUMBER_WITHOUT_DECIMAL_REGEXP)
			]);
		} else {
			if (!this.isEdit) {
				this.medicalConditionFormControl.controls["child_min_age"].reset();
				this.medicalConditionFormControl.controls["child_max_age"].reset();
			}
			this.medicalConditionFormControl.controls["child_min_age"].clearValidators();
			this.medicalConditionFormControl.controls["child_minimum_age_unit"].clearValidators();
			this.medicalConditionFormControl.controls["child_max_age"].clearValidators();
			this.medicalConditionFormControl.controls["child_maximum_age_unit"].clearValidators();
		}
		this.disableChild = !data;
		this.medicalConditionFormControl.updateValueAndValidity();
	}

	togglePregnancy(data: boolean) {
		if (data) {
			this.medicalConditionFormControl.controls["alert_message"].setValidators([Validators.required]);
		} else {
			this.medicalConditionFormControl.controls["alert_message"].clearValidators();
			this.medicalConditionFormControl.controls["alert_message"].reset();
		}
		this.disablePregnancyAlertMessage = !data;
		this.medicalConditionFormControl.updateValueAndValidity();
	}

	toggleSex(data: boolean) {
		if (data) {
			this.medicalConditionFormControl.controls["sex"].enable();
		} else {
			if (!this.isEdit) {
				this.medicalConditionFormControl.controls["sex"].reset();
			}
			this.medicalConditionFormControl.controls["sex"].clearValidators();
		}
		this.disableSexRadio = !data;
		this.medicalConditionFormControl.updateValueAndValidity();
	}
}
