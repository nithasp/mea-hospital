import { Pipe, PipeTransform } from "@angular/core";
import { DAYJS_DATE_FORMAT, TIME_PAYLOAD_FORMAT } from "@shared/constants/date-time";
import { formatDate, getCurrentDateTime, getDifferenceBetweenTwoDateTime, parseDate } from "@shared/functions";

@Pipe({
	name: "lengthOfStay",
	standalone: true
})
export class LengthOfStayPipe implements PipeTransform {
	transform(admissionDate: string, dischargeDate?: string): string {
		const momentAdmissionDate = parseDate(admissionDate, `${DAYJS_DATE_FORMAT} ${TIME_PAYLOAD_FORMAT}`);
		const momentDischargeDate = dischargeDate
			? dischargeDate
			: formatDate(getCurrentDateTime());

		return (getDifferenceBetweenTwoDateTime(momentAdmissionDate, momentDischargeDate, "day") + 1).toString();
	}
}
