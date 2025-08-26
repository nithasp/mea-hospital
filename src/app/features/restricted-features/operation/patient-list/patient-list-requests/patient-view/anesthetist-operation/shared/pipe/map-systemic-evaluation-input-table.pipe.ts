import { Pipe, PipeTransform } from "@angular/core";
import { IAnesthetistNotePreOperationSystemicEvaluationForm } from "@shared/models/forms/anesthetist-note-pre-operation.form";
import { ISystemicEvaluationInputTableInput } from "../ui/models/common";
import { FormGroup } from "@angular/forms";

@Pipe({
	name: "mapSystemicEvaluationInputTable",
	standalone: true
})
export class MapSystemicEvaluationInputTablePipe implements PipeTransform {
	transform(
		value: Partial<FormGroup<IAnesthetistNotePreOperationSystemicEvaluationForm>["value"]>,
		args?: any
	): ISystemicEvaluationInputTableInput | null {
    if (Object.values(value).every(element => !element)) {
      return null
    }

		const res: ISystemicEvaluationInputTableInput = {
			respiratoryStatus: value.respiratory ?? null,
			respiratoryAbnormalDescription: value.respiratoryDescription ?? null,
			cardiovascularStatus: value.cardiovascular ?? null,
			cardiovascularDescriptionAbnormalDescription: value.cardiovascularDescription ?? null,
			neurologicStatus: value.neurologic ?? null,
			neurologicAbnormalDescription: value.neurologicDescription ?? null,
			eyeEntStatus: value.eyeEnt ?? null,
			eyeEntAbnormalDescription: value.eyeEntDescription ?? null,
			giStatus: value.gi ?? null,
			giAbnormalDescription: value.giDescription ?? null,
			genitourinaryStatus: value.genitourinary ?? null,
			genitourinaryAbnormalDescription: value.genitourinaryDescription ?? null,
			endocrineAndMedtabolicStatus: value.endocrineAndMedtabolic ?? null,
			endocrineAndMedtabolicAbnormalDescription: value.endocrineAndMedtabolicDescription ?? null,
			skinAndBreastStatus: value.skinAndBreast ?? null,
			skinAndBreastAbnormalDescription: value.skinAndBreastDescription ?? null,
			immunologyAndHematologyStatus: value.immunologyAndHematology ?? null,
			immunologyAndHematologyAbnormalDescription: value.immunologyAndHematologyDescription ?? null
		};

		return res;
	}
}
