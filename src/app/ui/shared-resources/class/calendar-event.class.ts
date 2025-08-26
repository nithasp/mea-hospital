import { EventAction, EventColor } from "calendar-utils";
import moment from "moment";

import { TIME_PAYLOAD_FORMAT } from "@shared/constants/date-time";
import {
	formatDate,
	formatDateTime,
	formatTime,
	getDateObject,
	getEndOfDay,
	getStartOfDay,
	isSame
} from "@shared/functions/date.functions";
import { DeepestPaths } from "@ui/shared-resources/computed-types/generic-entity";

export class CalendarEventData<T> {
	recordCount: number;
	items: Array<CalendarEventHelper<T>>;
}

export class CalendarEventHelper<T> {
	id?: string | number;
	start: Date;
	end?: Date;
	title: string;
	color?: EventColor;
	actions?: EventAction[];
	allDay?: boolean;
	cssClass?: string;
	resizable?: {
		beforeStart?: boolean;
		afterEnd?: boolean;
	};
	draggable?: boolean;
	meta?: T;

	static mapData<T>(
		data: T,
		idKey: DeepestPaths<T>,
		startKey: DeepestPaths<T>,
		endKey: DeepestPaths<T>,
		statusKey?: DeepestPaths<T>,
		editableStatus?: any[],
		titleKey?: DeepestPaths<T>,
		cssClassKey?: DeepestPaths<T>,
		allDayMapper?: (data: T) => boolean
	): CalendarEventHelper<T> {
		const getValue = (path: string[]) => {
			let value = "";
			path.forEach((key, i) => {
				if (i === 0) {
					// @ts-ignore
					value = data[key];
				} else {
					// @ts-ignore
					value = value && value[key];
				}
			});
			return value;
		};

		const idKeyPath = idKey ? (idKey as string[]) : [];
		const idValue = getValue(idKeyPath);

		const startKeyPath = startKey ? (startKey as string[]) : [];
		const startValue = getValue(startKeyPath);

		const endKeyPath = endKey ? (endKey as string[]) : [];
		const endValue = getValue(endKeyPath);

		const titleKeyPath = titleKey ? (titleKey as string[]) : [];
		const titleValue = getValue(titleKeyPath);

		const cssClassKeyPath = cssClassKey ? (cssClassKey as string[]) : [];
		const cssClassValue = getValue(cssClassKeyPath);

		const statusKeyPath = statusKey ? (statusKey as any[]) : [];
		const statusValue = getValue(statusKeyPath);

		const isEditable = editableStatus?.includes(statusValue) ?? false;

		const optionData = new CalendarEventHelper<T>();

		optionData.id = idValue;
		optionData.start = getDateObject(startValue);
		optionData.end = endValue ? getDateObject(endValue) : undefined;
		optionData.title = titleValue;
		optionData.cssClass = cssClassValue;
		optionData.allDay = false;
		optionData.resizable = {
			beforeStart: isEditable,
			afterEnd: isEditable
		};
		optionData.draggable = isEditable;
		optionData.meta = { ...data, status: statusValue };

		if (optionData.start && optionData.end) {
			const startDate = formatDate(startValue);
			const startTime = formatDateTime(startValue, TIME_PAYLOAD_FORMAT);
			const endDate = formatDate(endValue);
			const endTime = formatDateTime(endValue, TIME_PAYLOAD_FORMAT);

			const dayStartTime = formatTime(getStartOfDay(startDate));
			const dayEndTime = formatTime(getEndOfDay(endDate));

			if(!allDayMapper) {
				optionData.allDay = isSame(startDate, endDate) && startTime === dayStartTime && endTime === dayEndTime;
			} else {
				optionData.allDay = allDayMapper(data);
			}

		}

		return optionData;
	}
}
