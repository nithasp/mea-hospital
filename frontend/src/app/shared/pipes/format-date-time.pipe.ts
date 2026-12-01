import { Pipe, PipeTransform } from "@angular/core";
import { DAYJS_DATE_FORMAT } from "@shared/constants/date-time";
import { formatDateTime, formatLocalDateTime } from "@shared/functions";

@Pipe({
	name: "formatDateTime",
	standalone: true
})
export class FormatDateTimePipe implements PipeTransform {
	transform(value: any, format = DAYJS_DATE_FORMAT, isLocal: boolean = true): any {
		if(!value) return value;
		try {
			if(isLocal) {
        const formattedDate = formatLocalDateTime(value, format);
        if(formattedDate === 'Invalid date'){
          return value;
        }
        return formattedDate;
      } else {
        const formattedDate = formatDateTime(value, format);
        if(formattedDate === 'Invalid date'){
          return value;
        }
        return formattedDate;
      }
		} catch (e) {
			console.log("date pipe error : ", e);
      return value;
		}
	}
}
