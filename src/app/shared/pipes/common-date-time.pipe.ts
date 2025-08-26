import { DatePipe } from "@angular/common";
import { Pipe, PipeTransform } from "@angular/core";
import { DATE_FORMAT, TIME_PAYLOAD_FORMAT } from "@shared/constants/date-time";

@Pipe({
	name: "commonDateTime",
	standalone: true
})
export class CommonDateTimePipe extends DatePipe implements PipeTransform {
	override transform(value: any, separator: string = " "): any {
		if (value) {
			return super.transform(value, DATE_FORMAT) + separator + super.transform(value, TIME_PAYLOAD_FORMAT);
		}

		return "";
	}

	static changeDate(value: any): any {
		if (value) {
			const datePipe = new DatePipe("en-US");
			return datePipe.transform(value, DATE_FORMAT) + " " + datePipe.transform(value, TIME_PAYLOAD_FORMAT);
		}

		return "";
	}
}
