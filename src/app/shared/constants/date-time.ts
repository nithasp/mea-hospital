import { MatDateFormats } from "@angular/material/core";

export const DATE_FORMAT = "dd-MM-yyyy";
export const DAYJS_DATE_FORMAT = "DD-MM-YYYY";
export const DATE_PAYLOAD_FORMAT = "YYYY-MM-DD";
export const DATETIME_PAYLOAD_FORMAT = "YYYY-MM-DDTHH:mm:ss";
export const DATETIME_DISPLAY_FORMAT = "DD-MM-YYYY, HH:mm";
export const SHORT_TIME_FORMAT = "shortTime";
export const YEAR_FORMAT = "YYYY";
export const TIME_PAYLOAD_FORMAT = "HH:mm";
export const COMMON_TIME_FORMAT = "hh:mm A";
export const TIME_SLOT_FORMAT = "h:mm A";
export const TIME_RESPONSE_FORMAT = "HH:mm:ss";
export const DAYJS_DATE_FORMAT_SLASH = "DD/MM/YYYY";

export const MY_DATE_FORMATS: MatDateFormats = {
	parse: {
		dateInput: DAYJS_DATE_FORMAT
	},
	display: {
		dateInput: DAYJS_DATE_FORMAT,
		monthYearLabel: "MMM YYYY",
		dateA11yLabel: "LL",
		monthYearA11yLabel: "MMMM YYYY"
	}
};

export const MY_YEAR_FORMATS: MatDateFormats = {
	parse: {
		dateInput: "YYYY"
	},
	display: {
		dateInput: "YYYY",
		monthYearLabel: "YYYY",
		dateA11yLabel: "LL",
		monthYearA11yLabel: "YYYY"
	}
};

export const MY_MONTH_FORMATS: MatDateFormats = {
	parse: {
		dateInput: "MM/YYYY"
	},
	display: {
		dateInput: "MMM",
		monthYearLabel: "MMM YYYY",
		dateA11yLabel: "LL",
		monthYearA11yLabel: "MMMM YYYY"
	}
};

export const MAT_DAYJS_DATE_FORMATS: MatDateFormats = {
	parse: {
		dateInput: "MM/DD/YYYY"
	},
	display: {
		dateInput: "MM/DD/YYYY",
		monthYearLabel: "MMM YYYY",
		dateA11yLabel: "LL",
		monthYearA11yLabel: "MMMM YYYY"
	}
};
