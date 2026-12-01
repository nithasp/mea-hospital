import { Pipe, PipeTransform } from "@angular/core";
import { DATE_PAYLOAD_FORMAT, DAYJS_DATE_FORMAT } from "@shared/constants/date-time";
import { parseDate } from "@shared/functions";

@Pipe({
	name: "parseDateTime",
	standalone: true
})
export class ParseDateTimePipe implements PipeTransform {
	transform(value: any, currentFormat = DATE_PAYLOAD_FORMAT, conversionFormat = DAYJS_DATE_FORMAT): any {
		try {
      const formattedDate = parseDate(value, currentFormat, conversionFormat);
      if(formattedDate === 'Invalid date'){
        return value;
      }
      return formattedDate; 
		} catch (e) {
			console.log("date pipe error : ", e);
      return value;
		}
	}
}