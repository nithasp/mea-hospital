import { parsePhoneNumberFromString, PhoneNumber } from "libphonenumber-js";
import { Moment } from "moment";

import { HttpParams } from "@angular/common/http";
import { FormControl, FormGroup } from "@angular/forms";
import { TranslocoService } from "@jsverse/transloco";
import { getDateDiff } from "@shared/functions/date.functions";
import { concatString } from "@shared/functions/utility.functions";
import { ICustomFilters } from "@shared/models/interfaces/base/IFilters";
import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import { IPhoneNumberParserConfig } from "@shared/models/interfaces/computed/ITelInput";
import { IInputAgeConfig } from "@ui/controls/input-formatted/input-age/input-age.interfaces";
import { IRadio } from "@ui/controls/input-radio/input-radio.interfaces";
import { DAYJS_DATE_FORMAT } from "@shared/constants/date-time";

export function mapPayloadToFormData(obj: Object, form = null, namespace = null) {
	const formData: FormData = form || new FormData();
	let formKey: string;

	for (const property in obj) {
		if (obj.hasOwnProperty(property)) {
			if (namespace) {
				formKey = namespace + "[" + property + "]";
			} else {
				formKey = property;
			}

			// if the property is an object, but not a File,
			// use recursivity.
			// @ts-ignore
			if (typeof obj[property] === "object" && !(obj[property] instanceof File)) {
				// @ts-ignore
				toFormData(obj[property], formData, property);
			} else {
				// if it's a string or a File object
				// @ts-ignore
				formData.append(formKey, obj[property]);
			}
		}
	}

	return formData;
}

export function mapMutiPayloadToFormData(dataList: any, form = null, namespace = null) {
	const formData: FormData = form || new FormData();
	let formKey: string;

	for (let index = 0; index < dataList.length; index++) {
		const obj = dataList[index];
		for (const property in obj) {
			if (obj.hasOwnProperty(property)) {
				if (namespace) {
					formKey = namespace + "[" + property + "]";
				} else {
					formKey = property;
				}

				// if the property is an object, but not a File,
				// use recursivity.
				// @ts-ignore
				if (typeof obj[property] === "object" && !(obj[property] instanceof File)) {
					// @ts-ignore
					toFormData(obj[property], formData, property);
				} else {
					// if it's a string or a File object
					// @ts-ignore
					formData.append(formKey, obj[property]);
				}
			}
		}
	}

	return formData;
}

export function setFilter(filterOptions: ICustomFilters) {
	let params = new HttpParams();
	if (Object.keys(filterOptions).length) {
		Object.keys(filterOptions).forEach(keys => {
			if (keys) {
				const key = keys === "q" ? JSON.stringify(filterOptions[keys]) : filterOptions[keys]?.toString();
				params = params.append(keys, key);
			}
		});
	}
	return params;
}

export function getAddress(
	addressLine1: string,
	addressLine2: string | null,
	addressLine3: string | null,
	subDistrict: string | null,
	district: string | null,
	province: string | null,
	country: string | null,
	postalCode: string | null
) {
	return concatString(
		", ",
		addressLine1 || "",
		addressLine2 || "",
		addressLine3 || "",
		subDistrict || "",
		district || "",
		province || "",
		country || "",
		postalCode || ""
	);
}

export function getRadioButtonInfoFromMasterData(data: IMasterData): IRadio {
	const info = {} as IRadio;
	if (data) {
		return { value: data.idInt, label: data.label, thaiLabel: data.thaiLabel } as IRadio;
	}
	return info;
}

export function checkImageValidation(fileList: FileList | null): string | null {
	if (fileList !== null && fileList[0]) {
		const validFileType = typeof fileList[0] === "object" && /\.(jpg|jpeg|png|)$/i.test((fileList[0] as File).name);
		if (!validFileType) {
			return "Please upload JPG or PNG";
		}
		const size = (fileList[0] as File).size / 1024 / 1024;
		if (size > 2) {
			return "Maximum file size is 2MB";
		}
	}
	return null;
}

export function getAgeFromDate(control: FormControl, date: Moment | string, format: string = DAYJS_DATE_FORMAT) {
	if (!date) {
		return;
	}
	const { year, month, days } = getDateDiff(date, format);
	control.patchValue(
		{
			year,
			month,
			days
		},
		{ emitEvent: false }
	);
	control.disable();
	control.updateValueAndValidity();
}

export function parsePhoneNumber(phoneNumber: string, options: IPhoneNumberParserConfig = {}): PhoneNumber | undefined {
	if (options && options.defaultCallingCode) {
		options = {
			...options,
			defaultCallingCode: options.defaultCallingCode && options.defaultCallingCode.replace(/^\++/, "")
		};
	}

	return parsePhoneNumberFromString(phoneNumber, options);
}

export function getDefaultAgeConfig(translocoService: TranslocoService): IInputAgeConfig {
	return {
		year: {
			Placeholder$: translocoService.selectTranslate("y"),
			AriaLabel$: translocoService.selectTranslate("Years")
		},
		month: {
			Placeholder$: translocoService.selectTranslate("m"),
			AriaLabel$: translocoService.selectTranslate("Months")
		},
		days: {
			Placeholder$: translocoService.selectTranslate("d"),
			AriaLabel$: translocoService.selectTranslate("Days")
		}
	};
}

export function isFilterFormEmpty(obj: any, excludedKeys: string[]): boolean {
	let isEmpty = true;
	for (let key in obj) {
		/* Skip the mentioned keys in array */
		if (excludedKeys.includes(key)) {
			continue;
		}
		/* Nested empty check */
		if (typeof obj[key] === "object") {
			isEmpty = isFilterFormEmpty(obj[key], excludedKeys);
		} else if (obj[key] != null && obj[key] != "") {
			isEmpty = false;
		}
		if (!isEmpty) {
			break;
		}
	}
	return isEmpty;
}

export function isValidForm<T extends FormGroup>(formGroup: FormGroup<any>, controlNames?: Array<string>) {
	const controls = controlNames ? controlNames : [];
	let isValid = false;
	for (const controlName of controls) {
		const control = formGroup.get(controlName);
		if (control?.value) {
			isValid = true;
		}
	}

	return isValid && formGroup.valid;
}

export function disableFormControls(formGroup: FormGroup<any>, controlNames?: Array<string>) {
	const controls = controlNames ? controlNames : [];
	for (const controlName of controls) {
		formGroup.get(controlName)?.disable();
	}
}

export function enableFormControls(formGroup: FormGroup<any>, controlNames?: Array<string>) {
	const controls = controlNames ? controlNames : [];
	for (const controlName of controls) {
		formGroup.get(controlName)?.enable();
	}
}

export function extractActualValue(maskedValue: string, maskPattern: string): string {
	if (!maskPattern || !maskedValue || maskedValue.length !== maskPattern.length) {
		return maskedValue; // Return as is if the value is not masked or has a different length
	}
	let actualValue = "";

	for (let i = 0; i < maskedValue.length; i++) {
		if (!isNaN(parseInt(maskPattern.charAt(i)))) {
			actualValue += maskedValue[i];
		}
	}

	return actualValue;
}
