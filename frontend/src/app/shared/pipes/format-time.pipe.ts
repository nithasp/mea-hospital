import { Pipe, PipeTransform } from "@angular/core";
import moment from "moment";

@Pipe({
	name: "formatTime",
	standalone: true
})
export class FormatTimePipe implements PipeTransform {
	transform(value: string | null): string {
		if (!value) {
			return "";
		}

		const convertedTime = moment(value, "HH:mm").format("H[h]mm[m]");
		return convertedTime;
	}
}
