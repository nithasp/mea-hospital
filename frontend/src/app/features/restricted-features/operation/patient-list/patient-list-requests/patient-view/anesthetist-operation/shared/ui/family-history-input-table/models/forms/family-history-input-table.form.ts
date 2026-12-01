import { FormArray, FormControl } from "@angular/forms";

export interface IFamilyHistoryInputTableForm {
	diseaseList: FormArray<FormControl<string>>;
}

export class FamilyHistoryInputTableForm implements IFamilyHistoryInputTableForm {
	diseaseList: FormArray<FormControl<string>> = new FormArray<FormControl<string>>([]);
}
