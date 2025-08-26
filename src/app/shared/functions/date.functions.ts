import { Moment } from "moment";
import  moment from "moment-timezone";

import {
	DATE_PAYLOAD_FORMAT,
	DAYJS_DATE_FORMAT,
	TIME_PAYLOAD_FORMAT,
	TIME_RESPONSE_FORMAT,
	TIME_SLOT_FORMAT
} from "@shared/constants/date-time";
import { RFC_3339_DATE_FORMAT } from "@shared/constants/utility";

import "moment-timezone"; // For timezone handling
import "moment-duration-format"; // For duration formatting

moment.tz.setDefault("UTC");
type ManipulateType = "year" | "month" | "week" | "day" | "hour" | "minute" | "second" | "millisecond";
type OpUnitType = "y" | "M" | "w" | "d" | "h" | "m" | "s" | "ms" | "day" | "years";
type QUnitType = "Q";

export function getCurrentDateTime(format?: string): string {
	return format ? moment().format(format) : moment().format();
}

export function getCurrentLocalDateTime(format?: string): string {
	return format ? moment().local().format(format) : moment().local().format();
}

export function getCurrentLocalTime(format?: string): string {
	return format ? moment().local().format(format) : moment().local().format("hh:mm A");
}

export function addDuration(date: string, value: number, unit: ManipulateType) {
	return date ? moment(date).add(value, unit) : moment().add(value, unit);
}

export function addTimeDuration(time: string, value: number, unit: ManipulateType, input_format: string = TIME_PAYLOAD_FORMAT, output_format: string = TIME_PAYLOAD_FORMAT) {
	return moment(time, input_format).add(value, unit).format(output_format);
}

export function addDurationWIthFormat(date: string, value: number, unit: ManipulateType, format?: string) {
	const newDate = date ? moment(date).add(value, unit) : moment().add(value, unit);
	return format ? newDate.format(format) : newDate.format();
}

export function addDurationWithFormatLocal(date: string, value: number, unit: ManipulateType, format?: string) {
	const newDate = date ? moment(date).local().add(value, unit) : moment().local().add(value, unit);
	return format ? newDate.format(format) : newDate.format();
}

export function subtractDuration(date: string, value: number, unit: ManipulateType) {
	return date ? moment(date).subtract(value, unit) : moment().subtract(value, unit);
}

export function subtracturationWithFormat(date: string, value: number, unit: ManipulateType, format?: string) {
	const newDate = date ? moment(date).subtract(value, unit) : moment().subtract(value, unit);
	return format ? newDate.format(format) : newDate.format();
}

export function getDuration(time: string) {
	return time ? moment.duration(time) : "00:00";
}

export function isBefore(date: string, dateToCompare: string) {
	return moment(dateToCompare).isBefore(date);
}

export function isBeforeDay(date: string, dateToCompare: string) {
	return moment(dateToCompare).isBefore(date, "day");
}

export function isBeforeSameDay(date:string, dateToCompare:string) {
  return moment(date, 'DD-MM-YYYY').isBefore(moment(dateToCompare, 'DD-MM-YYYY'), 'day');
}
export function isBeforeDayLocal(date: string, dateToCompare: string) {
	return moment(dateToCompare).local().isBefore(date, "day");
}

export function isAfter(date: string, dateToCompare: string) {
	return moment(dateToCompare).isAfter(date);
}

export function isAfterSameDay(date: string, dateToCompare: string){
  return moment(date, 'DD-MM-YYYY').isAfter(moment(dateToCompare, 'DD-MM-YYYY'), 'day');
}

export function currentTimeZone(): string {
	let timezone = moment.tz.guess();
	if (timezone === "Asia/Calcutta") {
		timezone = "Asia/Kolkata";
	}
	return timezone;
}

export function convertToLocal(date: string, format?: string): string {
	return format ? moment(date).tz(currentTimeZone()).format(format) : moment(date).tz(currentTimeZone()).format();
}

export function getUTCDateTime(date?: string) {
	return date ? moment(date).utc().format(RFC_3339_DATE_FORMAT) : moment().utc().format(RFC_3339_DATE_FORMAT);
}

export function isSame(date: string, dateToCompare: string) {
	return moment(date).isSame(moment(dateToCompare));
}

export function isSameDay(date: string, dateToCompare: string) {
	return moment(date).isSame(dateToCompare, "day");
}

export function getUTCStartOfDay(date?: string) {
	return getUTCDateTime(getStartOfDay(date));
}

export function getUTCEndOfDay(date?: string) {
	return getUTCDateTime(getEndOfDay(date));
}

export function getStartOfDay(date?: string | Date): string {
	return date ? moment(date).startOf("day").format() : moment().startOf("day").format();
}
export function getLocalStartOfDay(date?: string | Date): string {
	return date ? moment(date).local().startOf("day").format() : moment().local().startOf("day").format();
}

export function getStartOfWeek(date?: string | Date, startOfWeek?: number): string {
	if (startOfWeek) {
		return date
			? moment(date).isoWeekday(startOfWeek).startOf("week").format()
			: moment().isoWeekday(startOfWeek).startOf("week").format();
	}
	return date ? moment(date).startOf("week").format() : moment().startOf("week").format();
}

export function getDayOfTheWeek(date: string | Date): number {
  return moment(date).isoWeekday();
}
export function getLocalStartOfWeek(date?: string | Date): string {
	return date ? moment(date).local().startOf("week").format() : moment().local().startOf("week").format();
}

export function getStartOfMonth(date?: string | Date, format?: string): string {
  if(format) {
    return date ? moment(date).startOf("month").format(format) : moment().startOf("month").format(format);
  }
	return date ? moment(date).startOf("month").format() : moment().startOf("month").format();
}

export function getStartOfYear(date?: string | Date): string {
	return date ? moment(date).startOf("year").format() : moment().startOf("year").format();
}

export function getStartOfPreviousMonth(): string {
	return moment().subtract(1, "months").startOf("month").format();
}

export function getEndOfDay(date?: string | Date): string {
	return date ? moment(date).endOf("day").format() : moment().endOf("day").format();
}
export function getLocalEndOfDay(date?: string | Date): string {
	return date ? moment(date).local().endOf("day").format() : moment().local().endOf("day").format();
}

export function getEndOfWeek(date?: string | Date): string {
	return date ? moment(date).endOf("week").format() : moment().endOf("week").format();
}
export function getLocalEndOfWeek(date?: string | Date): string {
	return date ? moment(date).local().endOf("week").format() : moment().local().endOf("week").format();
}

// ex. 12 min ago
export function getStartOfFromCurrent(date: string): string {
	return moment(date).local().fromNow();
}

export function getEndOfMonth(date?: string | Date, format?: string): string {
	return date ? moment(date).endOf("month").format() : moment().endOf("month").format();
}

export function getEndOfYear(date?: string | Date, format?: string): string {
	if (format) {
		return date ? moment(date).endOf("year").format(format) : moment().endOf("year").format(format);
	}
	return date ? moment(date).endOf("year").format() : moment().endOf("year").format();
}

export function getLocalEndOfMonthByFormat(date: string, inputFormat: string, outputFormat?: string) {
  if(outputFormat) {
    return moment(date, inputFormat).local().endOf("month").format(outputFormat);
  }
	return moment(date, inputFormat).local().endOf("month").format();
}

export function getEndOfPreviousMonth(): string {
	return moment().subtract(1, "months").endOf("month").format();
}

export function getStartOfPreviousYears(count?: number): string {
	return count
		? moment().subtract(count, "year").startOf("year").format()
		: moment().subtract(1, "year").startOf("year").format();
}

export function getTodayLastYears(date: string | Date): string {
	return moment(date).subtract(1, "year").format();
}

export function getTomorrowLastYears(date: string | Date): string {
	return moment(date).subtract(1, "year").add(1, "day").format();
}

export function formatDateTime(date: string | Date, format?: string): string {
  if(!date) return '';
	return !!format ? moment(date).format(format) : moment(date).format();
}
export function formatLocalDateTime(date: string | Date, format?: string): string {
  if(!date) return '';
	return !!format ? moment(date).local().format(format) : moment(date).local().format();
}

export function formatDate(date: string | Date, format = DATE_PAYLOAD_FORMAT): string {
  if(!date) return '';
	return !!format ? moment(date).format(format) : moment(date).format();
}
export function formatLocalDate(date: string | Date, format: string = DATE_PAYLOAD_FORMAT): string {
  if(!date) return '';
	return !!format ? moment(date).local().format(format) : moment(date).local().format();
}

export function formatToThaiDate(date: string | Date): string {
	// NOTE: as "DD/MM/YYYY" "th-TH"
	const dateToFormat = new Date(date);
	const result = dateToFormat.toLocaleDateString("th-TH", {
		year: "numeric",
		month: "numeric",
		day: "numeric"
	});
	return result;
}

export function parseDate(date: string | null, format: string | string[], conversionFormat?: string) {
  if(!date) return '';
	return  conversionFormat ? moment(date, format).format(conversionFormat) : moment(date, format).format();
}

export function getUTCDate(date: string) {
	const selectedDate = !!date ? moment(date).format(DATE_PAYLOAD_FORMAT) : moment().format(DATE_PAYLOAD_FORMAT);
	const dayStartTime = formatDateTime(getStartOfDay(), "HH:mm:ss");
	return selectedDate + "T" + dayStartTime + "Z";
}

export function formatTime(time: string, format: string = TIME_SLOT_FORMAT) {
	const t = moment(time, format);
	return t.format(TIME_PAYLOAD_FORMAT);
}

export function formatTimeSecond(time: string) {
	const t = moment(time, TIME_RESPONSE_FORMAT);
	return t.format(TIME_RESPONSE_FORMAT);
}

export function convertTo24Hour(time12h: string): string {
	const [time, modifier] = time12h.split(" ");
	let [hours, minutes] = time.split(":");

	if (hours === "12") {
		hours = "00";
	}

	if (modifier === "PM" && hours !== "12") {
		hours = (parseInt(hours, 10) + 12).toString();
	}

	return `${hours.padStart(2, "0")}:${minutes}`;
}

export function getLocalUTCStartDateTime(date?: string) {
	return date ? concatLocalDateTime(date, "00:00") : concatLocalDateTime(getCurrentLocalDateTime(DATE_PAYLOAD_FORMAT), "00:00");
}

export function getLocalUTCEndDateTime(date?: string) {
	return date ? concatLocalDateTime(date, "23:59") : concatLocalDateTime(getCurrentLocalDateTime(DATE_PAYLOAD_FORMAT), "23:59");
}

export function concatDateTime(date: string, time: string, keepLocal = false) {
  if(!date) return '';
	let d = moment(date);
	const t = moment(time, [TIME_RESPONSE_FORMAT, TIME_PAYLOAD_FORMAT]);
	d = d.hour(t.hour());
	d = d.minute(t.minute());
	return d.utc(keepLocal).format();
}

export function concatLocalDateTime(date: string, time: string) {
  if(!date) return '';
	let d = moment(date).local();
	const t = moment(time, [TIME_RESPONSE_FORMAT, TIME_PAYLOAD_FORMAT]);
	d = d.hour(t.hour());
	d = d.minute(t.minute());
	return d.format();
}
export function getDifferenceBetweenTwoDates(
	date1: string,
	date2: string,
	differenceInType: QUnitType | OpUnitType,
	getAbsoluteValue = true
) {
	const momentDate1 = moment(date1, 'DD-MM-YYYY');
	const momentDate2 = moment(date2, 'DD-MM-YYYY');
	const difference = momentDate1.diff(momentDate2, differenceInType);
	return getAbsoluteValue ? Math.abs(difference) : difference;
}
export function convertDateFormat(dateString: string): string {
  return moment(dateString, 'YYYY-MM-DD').format('DD-MM-YYYY');
}
export function getDifferenceBetweenTwoDateTime(
	date1: string,
	date2: string,
	differenceInType: QUnitType | OpUnitType,
	getAbsoluteValue = true
) {
	const momentDate1 = moment(date1);
	const momentDate2 = moment(date2);
	const difference = momentDate1.diff(momentDate2, differenceInType);
	return getAbsoluteValue ? Math.abs(difference) : difference;
}

export function getDateDiff(
	date: Moment | string,
	format: string = DAYJS_DATE_FORMAT
): {
	year: number;
	month: number;
	days: number;
} {
	const currentDate = moment();
	let calculationDate = moment(date, format); // Replace with your calculation date

	const yearDiff = currentDate.diff(calculationDate, "years");
	calculationDate.add(yearDiff, "years");

	const monthDiff = currentDate.diff(calculationDate, "months");
	calculationDate.add(monthDiff, "months");

	let daysDiff = currentDate.diff(calculationDate, "days");

	// Assuming `date` is already a Moment.js object or a valid date string
	if (moment(date).daysInMonth() === 31 && calculationDate.month() !== currentDate.month()) {
		daysDiff += 1;
	}
	return {
		year: Math.abs(yearDiff),
		month: Math.abs(monthDiff),
		days: Math.abs(daysDiff)
	};
}

export function getRelativeTimeFromNow(UTCDate: string): string {
	return moment(UTCDate).fromNow();
}

export function getMonthFromNumber(number: number): string {
	return moment()
		.set("month", number - 1)
		.set("date", 1)
		.format();
}

export function getMonthNumberFromDate(date: string): number {
	return moment(date).month() + 1;
}

export function getYearNumberFromDate(date: string): number {
	return moment(date).year();
}

export function getDateNumberFromDate(date: string): number {
	return moment(date).date();
}

export function getWeekdayFromDate(date: string): number {
	// NOTE: 0=Mon 1=Tue 2=Wen 3=Thu 4=Fri 5=Sat 6=Sun
	return moment(date).weekday();
}

export function isTimeBetween(time: string, start: string, end: string, format: string = "HH:mm"): boolean {
	return format
		? moment(time, format).isBetween(moment(start, format), moment(end, format))
		: moment(time).isBetween(moment(start), moment(end));
}

export function isNowAfter(time: string, format: string = "") {
	return moment().isAfter(moment(time, format));
}

export function isNowBefore(time: string, format: string = "") {
	return moment().isBefore(moment(time, format));
}

export function getYearMonthDayFromDate(date: string): {
	year: number;
	month: number;
	days: number;
} {
	const year = getYearNumberFromDate(date);
	const month = getMonthNumberFromDate(date);
	const days = getDateNumberFromDate(date);

	return { year, month, days };
}

export function getDateFromYear(year: string): string {
	return formatDateTime(moment().year(+year).toDate());
}

function isLeapYear(year: number): boolean {
	return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

export function convertBuddhistDateStringToGregorian(buddhistDate: string) {
	const { year, month, days } = getYearMonthDayFromDate(buddhistDate);
	const adjustedGregorianYear = year - 543;
	const gregorianDate = moment({
		year: adjustedGregorianYear,
		month: month - 1,
		days
	}).format(DATE_PAYLOAD_FORMAT);
	return gregorianDate;
}

export function getDayLastYear(format?: string): string {
	const lastDayOfYear = moment().endOf("year");

	return format ? lastDayOfYear.format(format) : lastDayOfYear.format();
}

export function convertTime24to12(time24: string): string {
	if (!time24) return "";

	const date = new Date(`2021-01-01T${time24}Z`);

	const time12 = date.toLocaleTimeString("en-US", {
		hour: "2-digit",
		minute: "2-digit",
		hour12: true
	});

	return time12;
}

export function extractMinutesAndSeconds(time: string): [string, string] {
	const parts = time.split(":"); // Splits "00:04:05" into ["00", "04", "05"]
	return [parts[1], parts[2]]; // Returns ["04", "05"]
}

export function convertBuddhistDateTimeToUTCFormat(date: string | null | undefined): string {
	return moment.utc(date!.toLocaleString()).format(DATE_PAYLOAD_FORMAT);
}

export function getUTCSecondsMillisecondsFormat(time: string | null | undefined): string {
	return moment.utc(time, "HH:mm:ss.SSS").format("HH:mm:ss.SSS");
}

export function convertDateTimeToBuddhistFormat(date: Date | string | null, format: string): string | null {
	return date ? moment(date).locale('th').add(543, "year").format(format) : null;
}

export function convertDateFormatToStringFormat(date: Date | string, format: string): Date {
	return moment(date, format).toDate();
}

export function convertStringDateTimeFormat(
	date: string | null,
	currentFormat: string,
	wantedFormat: string
): string | null {
	return date ? moment(date, currentFormat).format(wantedFormat) : null;
}

export function getDifferenceBetweenTwoTimes(
	startTime: string,
	endTime: string
): { hours: number; minutes: number } | null {
	const startParts = startTime.split(":").map(part => parseInt(part, 10));
	const endParts = endTime.split(":").map(part => parseInt(part, 10));
	let hoursDiff = endParts[0] - startParts[0];
	let minutesDiff = endParts[1] - startParts[1];

	if (minutesDiff < 0) {
		hoursDiff -= 1;
		minutesDiff += 60;
	}

	return { hours: hoursDiff, minutes: minutesDiff };
}

export function isValidDateFormat(date: string, format: string): boolean {
	const parsedDate = moment(date, format, true);
	return parsedDate.isValid();
}

export function getDateObject(date: string | Date, currentFormat?: string): Date {
	return currentFormat ? moment(date, currentFormat).toDate() : moment(date).toDate();
}

export function getMinMaxDates(dates: string[], inputFormat: string = DAYJS_DATE_FORMAT, outputFormat: string = DAYJS_DATE_FORMAT): string[] {
  const formattedDates = dates.map(dateStr => moment(dateStr, inputFormat));

  const lowestDate = moment.min(formattedDates);

  const highestDate = moment.max(formattedDates);

  return [lowestDate.format(outputFormat), highestDate.format(outputFormat)];
}

export function sortListOfDates(dates: string[], inputFormat: string = "DD-MM-YYYY", outputFormat: string = "DD-MM-YYYY") : string[] {
    const formattedDates = dates.map(dateStr => moment(dateStr, inputFormat));
    formattedDates.sort((a, b) => a.diff(b));
    return formattedDates.map(date => date.format(outputFormat));
}

export function getNumberOfSlots(start_time: string, end_time: string, slot_duration: number) {
  const startTime = moment(start_time, "YYYY-MM-DD HH:mm:ss");

  const endTime = moment(end_time, "YYYY-MM-DD HH:mm:ss");

  const totalMinutes = endTime.diff(startTime, 'm');

  return totalMinutes / slot_duration;
}
export function parseAndFormatOrderDate(orderDate: string, format: string = "DD-MM-YYYY, hh:mm a", isLocal: boolean = true): string {
  const parsedDate = isLocal ? moment(orderDate, "DD-MM-YYYY HH:mm:ss", true).local() : moment(orderDate, "DD-MM-YYYY HH:mm:ss", true);

  if (parsedDate.isValid()) {
      return parsedDate.format(format);
  } else {
      return "";
  }
}

export function parseDateTime(dateTimeString: string): string {
  const [date, timeWithZone] = dateTimeString.split('T');
  const time = timeWithZone.split('+')[0];
  return `${date} ${time}`;
}

export function formatLocalDateAndTimeToUTC(localDate: string | null, localTime: string | null): string[] {
	if(!localDate) return ["", ""];

	localTime = localTime || "00:00";

	const concatenatedTime = concatLocalDateTime(localDate, localTime);

	return [
		formatDate(concatenatedTime, DAYJS_DATE_FORMAT),
		formatDate(concatenatedTime, TIME_PAYLOAD_FORMAT)
	];
}

export function formatUTCDateAndTimeToLocal(localDate: string | null, localTime: string | null): string[] {
	if(!localDate) return ["", ""];

	localTime = localTime || "00:00";

	const concatenatedTime = concatDateTime(localDate, localTime);

	return [
		formatLocalDate(concatenatedTime, DAYJS_DATE_FORMAT),
		formatLocalDate(concatenatedTime, TIME_PAYLOAD_FORMAT)
	];
}
