import { Injectable } from "@angular/core";

@Injectable({
	providedIn: "root"
})
export class FormatdateService {
	formatDateString(dateString: string): string {
		const [date, time] = dateString.split("T");
		const [hours, minutes] = time.split(":");
		return `${date} ${hours}:${minutes}`;
	}
}
