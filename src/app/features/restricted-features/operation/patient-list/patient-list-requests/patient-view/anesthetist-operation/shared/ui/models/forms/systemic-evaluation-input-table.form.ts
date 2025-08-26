import { FormControl, FormGroup } from "@angular/forms";
import { ISystemicEvaluationInputTableInput } from "../common";

export interface ISystemicEvaluationInputTableForm {
	respiratoryStatus: FormControl<boolean | null>;
	respiratoryAbnormalDescription: FormControl<string | null>;
	cardiovascularStatus: FormControl<boolean | null>;
	cardiovascularDescriptionAbnormalDescription: FormControl<string | null>;
	neurologicStatus: FormControl<boolean | null>;
	neurologicAbnormalDescription: FormControl<string | null>;
	eyeEntStatus: FormControl<boolean | null>;
	eyeEntAbnormalDescription: FormControl<string | null>;
	giStatus: FormControl<boolean | null>;
	giAbnormalDescription: FormControl<string | null>;
	genitourinaryStatus: FormControl<boolean | null>;
	genitourinaryAbnormalDescription: FormControl<string | null>;
	endocrineAndMedtabolicStatus: FormControl<boolean | null>;
	endocrineAndMedtabolicAbnormalDescription: FormControl<string | null>;
	skinAndBreastStatus: FormControl<boolean | null>;
	skinAndBreastAbnormalDescription: FormControl<string | null>;
	immunologyAndHematologyStatus: FormControl<boolean | null>;
	immunologyAndHematologyAbnormalDescription: FormControl<string | null>;
}

export class SystemicEvaluationInputTableForm implements ISystemicEvaluationInputTableForm {
	respiratoryStatus: FormControl<boolean | null> = new FormControl(null);
	respiratoryAbnormalDescription: FormControl<string | null> = new FormControl(null);
	cardiovascularStatus: FormControl<boolean | null> = new FormControl(null);
	cardiovascularDescriptionAbnormalDescription: FormControl<string | null> = new FormControl(null);
	neurologicStatus: FormControl<boolean | null> = new FormControl(null);
	neurologicAbnormalDescription: FormControl<string | null> = new FormControl(null);
	eyeEntStatus: FormControl<boolean | null> = new FormControl(null);
	eyeEntAbnormalDescription: FormControl<string | null> = new FormControl(null);
	giStatus: FormControl<boolean | null> = new FormControl(null);
	giAbnormalDescription: FormControl<string | null> = new FormControl(null);
	genitourinaryStatus: FormControl<boolean | null> = new FormControl(null);
	genitourinaryAbnormalDescription: FormControl<string | null> = new FormControl(null);
	endocrineAndMedtabolicStatus: FormControl<boolean | null> = new FormControl(null);
	endocrineAndMedtabolicAbnormalDescription: FormControl<string | null> = new FormControl(null);
	skinAndBreastStatus: FormControl<boolean | null> = new FormControl(null);
	skinAndBreastAbnormalDescription: FormControl<string | null> = new FormControl(null);
	immunologyAndHematologyStatus: FormControl<boolean | null> = new FormControl(null);
	immunologyAndHematologyAbnormalDescription: FormControl<string | null> = new FormControl(null);

	static mapFromInput(
		value: ISystemicEvaluationInputTableInput
	): FormGroup<ISystemicEvaluationInputTableForm>["value"] {
		const formValue: FormGroup<ISystemicEvaluationInputTableForm>["value"] = {
			respiratoryStatus: value.respiratoryStatus,
			respiratoryAbnormalDescription: value.respiratoryAbnormalDescription,
			cardiovascularStatus: value.cardiovascularStatus,
			cardiovascularDescriptionAbnormalDescription: value.cardiovascularDescriptionAbnormalDescription,
			neurologicStatus: value.neurologicStatus,
			neurologicAbnormalDescription: value.neurologicAbnormalDescription,
			eyeEntStatus: value.eyeEntStatus,
			eyeEntAbnormalDescription: value.eyeEntAbnormalDescription,
			giStatus: value.giStatus,
			giAbnormalDescription: value.giAbnormalDescription,
			genitourinaryStatus: value.genitourinaryStatus,
			genitourinaryAbnormalDescription: value.genitourinaryAbnormalDescription,
			endocrineAndMedtabolicStatus: value.endocrineAndMedtabolicStatus,
			endocrineAndMedtabolicAbnormalDescription: value.endocrineAndMedtabolicAbnormalDescription,
			skinAndBreastStatus: value.skinAndBreastStatus,
			skinAndBreastAbnormalDescription: value.skinAndBreastAbnormalDescription,
			immunologyAndHematologyStatus: value.immunologyAndHematologyStatus,
			immunologyAndHematologyAbnormalDescription: value.immunologyAndHematologyAbnormalDescription
		};

		return formValue;
	}
}
