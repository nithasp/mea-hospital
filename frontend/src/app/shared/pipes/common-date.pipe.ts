import { DatePipe } from "@angular/common";
import { Pipe, PipeTransform } from "@angular/core";
import { DATE_FORMAT } from "@shared/constants/date-time";

@Pipe({
	name: "commonDate",
	standalone: true
})
export class CommonDatePipe extends DatePipe implements PipeTransform {
	override transform(value: any, format = DATE_FORMAT): any {
		try {
			return super.transform(value, format);
		} catch (e) {
			console.log("date pipe error : ", e);
		}
	}
}
