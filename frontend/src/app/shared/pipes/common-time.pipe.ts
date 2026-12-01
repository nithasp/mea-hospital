import moment from "moment";

import { Pipe, PipeTransform } from "@angular/core";
import { COMMON_TIME_FORMAT } from "@shared/constants/date-time";
import {
	concatDateTime,
	formatDateTime,
	formatLocalDateTime,
	getCurrentDateTime
} from "@shared/functions/date.functions";

@Pipe({
	name: "commonTime",
	standalone: true
})
export class CommonTimePipe implements PipeTransform {
	transform(value: any, format = COMMON_TIME_FORMAT, isLocal = false, valueFormat?: string): any {
		if (!value) {
			return "";
		}
		const isValidFormat = moment(value, valueFormat).isValid();
		if (!isValidFormat) {
			return formatDateTime(concatDateTime(getCurrentDateTime(), value), format);
		}
    const date = moment(value, valueFormat).toDate();
		return !isLocal ? formatDateTime(date, format) : formatLocalDateTime(date, format);
	}
}
