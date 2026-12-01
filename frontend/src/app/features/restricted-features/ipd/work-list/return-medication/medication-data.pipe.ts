import { Pipe, PipeTransform } from "@angular/core";
import { IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import { IIpdWorkListReturnedMedicationView } from "@shared/models/view/ipd-work-list-returned-medication.view";

@Pipe({
	name: "medicationData",
	standalone: true
})
export class MedicationDataPipe implements PipeTransform {
	transform(value: IDataV2<IIpdWorkListReturnedMedicationView> | null): IDataV2<IIpdWorkListReturnedMedicationView> {
		return (
			value ??
			({
				content: [],
				total_elements: 0
			} as any as IDataV2<IIpdWorkListReturnedMedicationView>)
		);
	}
}
