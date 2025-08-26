import { Pipe, PipeTransform } from "@angular/core";
import { isNullOrUndefined } from "@shared/functions/utility.functions";
import { Person } from "@shared/models/view/person.view";

@Pipe({
	name: "concealPatientInfo",
	standalone: true
})
export class ConcealPatientPipe implements PipeTransform {
	transform(
		value: boolean | string | number | undefined | null | Person,
		patient: Person | Record<string, any> | undefined
	): any {
		if (isNullOrUndefined(value)) return "";

		if (patient && patient.hasOwnProperty("isConcealPatient")) {
			return patient && !patient.isConcealPatient ? value : "********";
		}
		return value;
	}
}
