import { Pipe, PipeTransform } from "@angular/core";
import { DATE_PAYLOAD_FORMAT } from "@shared/constants/date-time";
import { addDuration, formatDate, getCurrentDateTime, getDifferenceBetweenTwoDates, isNowBefore } from "@shared/functions";
import { IDateRange } from "@shared/models/interfaces/base/IBase";

@Pipe({
	name: "getOneYearMaxDate",
	standalone: true
})
export class GetOneYearMaxDatePipe implements PipeTransform {
	transform(value: IDateRange , allowFutureDt = false): string | null {
		if (value?.begin && value?.begin !== getCurrentDateTime(DATE_PAYLOAD_FORMAT)) {
			const maxDate = formatDate(addDuration(addDuration(value?.begin, 1, "year") as any, -1, 'day') as any);
      const isNowBeforeMaxDate = isNowBefore(maxDate, DATE_PAYLOAD_FORMAT)

			return isNowBeforeMaxDate && !allowFutureDt ? getCurrentDateTime() : maxDate;
		} else if(!allowFutureDt){
			return getCurrentDateTime();
		} else {
			return null;
		}
	}
}
