import { AbstractControl, FormControl, FormGroup, ValidationErrors, ValidatorFn } from "@angular/forms";
import { formatDateTime, getUTCDateTime } from "@shared/functions";
import { IRecordedBy } from "@shared/models/interfaces/http/IRecordedBy";
import { PatientPregnancyViewModel } from "@shared/models/view/patient-pregnancy.view";
import {
	GroupSelectSearchForm,
	GroupSelectSearchFormModel
} from "@ui/controls/group-select-search/group-select-search.form";

interface IPatientPregnancyForm {
	idInt: FormControl<number | null> | number | null;
	isPregnant: FormControl<boolean | null> | boolean | null;
	isBreastfeeding: FormControl<boolean | null> | boolean | null;
	gestationalAgeAt: FormControl<string | null> | string | null;
	gestationalAgeInWeeks: FormControl<number | null> | number | null;
	youngestChildAge: FormGroup<GroupSelectSearchForm> | GroupSelectSearchFormModel;
	recordVersion?: FormControl<number | null> | number;
	updatedAt: FormControl<string | null> | string | null;
	updatedBy: FormControl<IRecordedBy | null> | IRecordedBy | null;
  isActive: FormControl<number | null> | number | null;
}

export class PatientPregnancyForm implements IPatientPregnancyForm {
	idInt = new FormControl<number | null>(null);
	gestationalAgeAt = new FormControl<string | null>(null);
	isPregnant = new FormControl<boolean | null>(false);
	isBreastfeeding = new FormControl<boolean | null>(false);
	gestationalAgeInWeeks = new FormControl<number | null>(null);
	youngestChildAge = new FormGroup<GroupSelectSearchForm>(new GroupSelectSearchForm());
	recordVersion = new FormControl<number | null>(null);
	updatedAt = new FormControl<string | null>(null);
  isActive = new FormControl<number | null>(1); 
	updatedBy = new FormControl<IRecordedBy | null>(null);
  
}

export class PatientPregnancyFormModel implements IPatientPregnancyForm {
	idInt: number | null;
	gestationalAgeAt: string | null;
	isPregnant: boolean | null;
	isBreastfeeding: boolean | null;
	gestationalAgeInWeeks: number | null;
	youngestChildAge: GroupSelectSearchFormModel;
	recordVersion?: number;
	updatedAt: string | null;
  updatedAtFormatted : string | null;
	updatedBy: IRecordedBy | null;
  isActive: number | null;
  youngestChildAgeUnit: number | null;
  youngestChildAgeUnitLabel : string;


	static mapFromViewModel(viewData: PatientPregnancyViewModel): PatientPregnancyFormModel {
		const formData = new PatientPregnancyFormModel();

		formData.idInt = viewData.idInt;
		formData.isPregnant = viewData.isPregnant;
		formData.isBreastfeeding = viewData.isBreastfeeding;
		formData.gestationalAgeAt = viewData.gestationalAgeAt;
		formData.gestationalAgeInWeeks = viewData.gestationalAgeInWeeks;
		formData.youngestChildAge = {
			searchText: viewData.youngestChildAge as number,
			selectedItemId: viewData.youngestChildAgeUnit as number,
			selectedItemIds: null
		} as GroupSelectSearchFormModel;
		formData.updatedAt = viewData.updatedAt;
    formData.updatedAtFormatted = formatDateTime(viewData.updatedAt!, "DD-MM-YYYY");
		formData.updatedBy = viewData.updatedBy;
		formData.recordVersion = viewData.recordVersion;
    formData.isActive = viewData.isActive;
    formData.youngestChildAgeUnit = viewData.youngestChildAgeUnit;
    formData.youngestChildAgeUnitLabel = viewData.youngestChildAgeUnitLabel;
		return formData;
	}
}

export const atLeastOneValidator: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  const isPregnant = control.get('isPregnant')?.value;
  const isBreastfeeding = control.get('isBreastfeeding')?.value;
  const selectedItemId = control.get('youngestChildAge')?.get('selectedItemId')?.value;
  return (isPregnant || isBreastfeeding) && selectedItemId ? null : { atLeastOneRequired: true };
};
