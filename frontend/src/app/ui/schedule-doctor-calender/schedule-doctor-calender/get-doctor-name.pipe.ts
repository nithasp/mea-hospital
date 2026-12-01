import { Pipe, PipeTransform } from "@angular/core";

@Pipe({
	name: "getDoctorName",
	standalone: true
})
export class GetDoctorNamePipe implements PipeTransform {
	transform(value: string): string {
		const doctorName: string = value.split("-")[1];

		return doctorName ? doctorName : "-";
	}
}
