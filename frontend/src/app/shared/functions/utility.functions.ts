import _, { PropertyPath, set } from "lodash";
import moment from "moment-timezone";

import { FormControl, Validators } from "@angular/forms";
import { TIME_PAYLOAD_FORMAT } from "@shared/constants/date-time";
import { STORAGE_KEY_USER_PREFERENCES } from "@shared/constants/storage-keys";
import { getLocalStorageItem } from "@shared/functions/storage.functions";
import { ConcurrencyRequest } from "@shared/models/computed-classes/concurrency";
import { IErrorHandlerConfig } from "@shared/models/interfaces/base/IErrorHandlerConfig";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { IChipSet } from "@ui/chips/chips.interfaces";

export function isArray(value: Array<unknown>): boolean {
	return value && Array.isArray(value);
}

export function getCurrentInstitution(): string {
	return getLocalStorageItem(STORAGE_KEY_USER_PREFERENCES)
		? JSON.parse(getLocalStorageItem(STORAGE_KEY_USER_PREFERENCES) as string)?.msoIdUlid
		: "";
}

export function getCurrentNursingStation(): string {
	return getLocalStorageItem(STORAGE_KEY_USER_PREFERENCES)
		? JSON.parse(getLocalStorageItem(STORAGE_KEY_USER_PREFERENCES) as string)?.msoNurseStationIdUlid
		: "";
}

export function getCurrentDepartment(): string {
	return getLocalStorageItem(STORAGE_KEY_USER_PREFERENCES)
		? JSON.parse(getLocalStorageItem(STORAGE_KEY_USER_PREFERENCES) as string)?.msoDeptIdUlid
		: "";
}

export function getCurrentUserId(): string {
	return getLocalStorageItem(STORAGE_KEY_USER_PREFERENCES)
		? JSON.parse(getLocalStorageItem(STORAGE_KEY_USER_PREFERENCES) as string)?.idUlid
		: "";
}

export function getCurrentLoginCounter(): number {
	return getLocalStorageItem(STORAGE_KEY_USER_PREFERENCES)
		? JSON.parse(getLocalStorageItem(STORAGE_KEY_USER_PREFERENCES) as string)?.queueSlot ?? 1
		: "";
}

export function getStationQueueIdUlid(): string {
	return getLocalStorageItem(STORAGE_KEY_USER_PREFERENCES)
		? JSON.parse(getLocalStorageItem(STORAGE_KEY_USER_PREFERENCES) as string)?.stationQueueIdUlid
		: "";
}

export function getLatestUpdationInfo(data: (ConcurrencyRequest | undefined | null)[]): ConcurrencyRequest | null {
	if (!data || !isArray(data) || (isArray(data) && !data.length)) {
		return null;
	}
	return data
		.filter(item => !!item && !!item.updatedAt)
		.reduce(
			(a, b) => (new Date(a?.updatedAt as string) > new Date(b?.updatedAt as string) ? a : b),
			data[0]
		) as ConcurrencyRequest;
}

export function getDefaultErrorHandlerConfig(
	scope: string,
	type: "UI" | "Snackbar" = "UI",
	showImage = true
): IErrorHandlerConfig {
	return { scope, type, additionalConfig: { showImage } };
}

export function concatString(concatWith: string, ...args: any[]): string {
	return args.filter(Boolean).join(concatWith);
}

export function setNullIfEmpty(value: string): string | null {
	return value || null;
}

export function getImageInitials(firstName: string, lastName: string): string {
	return (firstName || "")?.substr(0, 1) + (lastName || "")?.substr(0, 1);
}

export function getNameInitials(name: string): string {
	const nameSplit = name?.split(" ");
	let firstName = name;
	let lastName: string = "";
	if (nameSplit?.length >= 2) {
		lastName = nameSplit[1];
	}
	return getImageInitials(firstName, lastName);
}

export function isNullOrUndefined(value: any): boolean {
	return value === null || value === undefined;
}

export function sortCollection<T>(collection: any[], sortBy: string, orderType: string = "asc"): T[] {
	return collection.sort((o1, o2) => {
		const property1 = typeof o1[sortBy] === "string" ? o1[sortBy].toLowerCase() : o1[sortBy];
		const property2 = typeof o2[sortBy] === "string" ? o2[sortBy].toLowerCase() : o2[sortBy];

		if (orderType === "desc") {
			return property2 > property1 ? 1 : property1 > property2 ? -1 : 0;
		}

		return property1 > property2 ? 1 : property2 > property1 ? -1 : 0;
	});
}

export function isFilterApplied(filterConfig: ICommonFilters, excludeKeys?: string[]): boolean {
	const filters: any = filterConfig.q.filters;
	const orSearches: any = filterConfig.q.orSearches;

	for (const entry in filters) {
		if (
			((filters.hasOwnProperty(entry) && isArray(filters[entry]) && filters[entry]?.length) ||
				(!isArray(filters[entry]) && Boolean(filters[entry]))) &&
			!excludeKeys?.includes(entry)
		) {
			return true;
		}
	}

	for (const entry in orSearches) {
		if (
			((orSearches.hasOwnProperty(entry) && isArray(orSearches[entry]) && orSearches[entry]?.length) ||
				Boolean(orSearches[entry])) &&
			!excludeKeys?.includes(entry)
		) {
			return true;
		}
	}

	return false;
}

export function deepClone<T>(data: T): T {
	return JSON.parse(JSON.stringify(data));
}

export function isEmptyObj<T>(obj: T) {
	return obj ? Object.keys(obj as object).length === 0 : false;
}

export function isTruthy<T>(value: T): boolean {
	return Boolean(value);
}

export function maskEmail(email: string): string {
	if (!email) {
		return "";
	}
	return email?.replace(/^(.).*?(?=@)/, function (match, firstChar) {
		const asterisks = "*".repeat(email.indexOf("@") - 1);
		return firstChar + asterisks;
	});
}

export function checkForFirstNameRequiredValidation(firstNameCtrl: FormControl, firstNameThCtrl: FormControl) {
	if (!(firstNameCtrl.value as string) && !(firstNameThCtrl.value as string)) {
		firstNameCtrl.addValidators([Validators.required]);
		firstNameThCtrl.addValidators([Validators.required]);
	} else if (firstNameCtrl.value && firstNameThCtrl.value) {
	} else if (firstNameThCtrl.value as string) {
		firstNameThCtrl.addValidators([Validators.required]);
		firstNameCtrl.removeValidators([Validators.required]);
	} else {
		firstNameCtrl.addValidators([Validators.required]);
		firstNameThCtrl.removeValidators([Validators.required]);
	}
	firstNameThCtrl.updateValueAndValidity();
	firstNameCtrl.updateValueAndValidity();
}

export function calculateBSA(height: number, weight: number): number {
	return Math.sqrt((height * weight) / 3600);
}

export function calculateBodyMassIndex(height: number, weight: number) {
	const heightInMeter = height * (1 / 100);
	return height > 0 ? weight / (heightInMeter * heightInMeter) : 0;
}

export function calculateMAP(systolic: number, diastolic: number): number {
	return (systolic - diastolic) / 3 + diastolic;
}

export function cleanObj(obj: object) {
	return _.omitBy(obj, (value: any) => value === undefined || value === null || value === "");
}

export function trimSpaces(value: string): string {
	return value?.trim();
}

export function uuIdv4(): string {
	return `xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx`.replace(/[xy]/g, function (c) {
		const r = (Math.random() * 16) | 0,
			v = c == "x" ? r : (r & 0x3) | 0x8;
		return v.toString(16);
	});
}

export function toFixed(value: number, fractionDigits?: number): string {
	return (Math.round(value * 100) / 100).toFixed(fractionDigits);
}

/**
 * @description
 *   To remove duplicates in array of primitives  and array of objects
 *
 * @example
 *   Helper.removeDuplicate([{id: 1}, {id: 1}, {id: 2}], 'id');
 *   [ { id: 1 }, { id: 2 } ]
 *
 * @param array - array of data
 * @param id - for array of objects
 */
export function removeDuplicate<T>(array: Array<T>, id = ""): Array<T> {
	if (!array) {
		return array;
	}
	if (!id) {
		return [...new Set(array)];
	}
	return _.uniqBy(array, id);
}

export function removeEmptyOrNullFromObject(value: any) {
	// Delete null or empty string from the search data;
	Object.keys(value).map(key => {
		if (
			value[key] == "" ||
			value[key] === null ||
			value[key] === undefined ||
			(typeof value[key] === "string" && value[key].trim() == "")
		) {
			delete value[key];
		} else if (typeof value[key] === "object") {
			removeEmptyOrNullFromObject(value[key]);
		}
	});
	return value;
}

export function removeNullOrUndefinedFromObject(value: any) {
	Object.keys(value).map(key => {
		if (isNullOrUndefined(value[key])) {
			delete value[key];
		} else if (typeof value[key] === "object") {
			removeEmptyOrNullFromObject(value[key]);
		}
	});
	return value;
}

export function avatarInitials(data: string): string {
	const strArr = data.split(" ").filter(Boolean);
	const arrLen = strArr.length;
	return arrLen > 1 ? strArr[0][0] + strArr[arrLen - 1][0] : strArr[0][0];
}

export function formatChipset(data: Array<string | any> | string, getStatus?: boolean): Array<IChipSet> {
	const typeList = Array.isArray(data) ? data : data.split(",");
	if (getStatus) {
		return typeList?.map((ele: any) => {
			return { id: ele?.value, value: ele?.value, status: ele?.status };
		}) as IChipSet[];
	}
	return typeList?.map((ele: string) => {
		return { id: ele, value: ele };
	});
}

export function getMimeType(blob: Blob): Promise<any> {
	return new Promise((resolve, reject) => {
		const reader = new FileReader();

		reader.onloadend = () => {
			const arr = new Uint8Array(reader.result as ArrayBuffer).subarray(0, 4);
			let header = "";
			for (const element of arr) {
				header += element.toString(16);
			}
			let mimeType;
			switch (header) {
				case "89504e47":
					mimeType = "image/png";
					break;
				case "47494638":
					mimeType = "image/gif";
					break;
				case "ffd8ffe0":
				case "ffd8ffe1":
				case "ffd8ffe2":
					mimeType = "image/jpeg";
					break;
				// Add more cases for other MIME types as needed
				default:
					mimeType = "application/octet-stream"; // Default to binary/octet-stream if unknown
					break;
			}

			resolve(mimeType);
		};

		reader.onerror = error => {
			reject(error);
		};

		// Read the first 4 bytes of the blob
		reader.readAsArrayBuffer(blob.slice(0, 4));
	});
}

export function openPrinter(blob: Blob) {
	const mimeType = getMimeType(blob);
	mimeType.then(mimeType => {
		const DocumentBlob = new Blob([blob], { type: mimeType });
		const pdfUrl = URL.createObjectURL(DocumentBlob);
		const printWindow = window.open(pdfUrl, "_blank");
		if (printWindow) {
			printWindow.onload = () => {
				printWindow.print();
			};
		} else {
			console.error("Failed to open print window.");
		}
	});
}

export function openFileInNewTab(blob: Blob) {
	const mimeType = getMimeType(blob);
	mimeType.then(mimeType => {
		const DocumentBlob = new Blob([blob], { type: mimeType });
		const pdfUrl = URL.createObjectURL(DocumentBlob);
		window.open(pdfUrl, "_blank");
	});
}

export function downloadImage(blob: Blob) {
	const imageBlob = new Blob([blob], { type: "application/image" });
	const pdfUrl = URL.createObjectURL(imageBlob);
	window.open(pdfUrl, "_blank");
}

export function createImageSrc(blob: Blob): Promise<string> {
	const reader = new FileReader();
	reader.readAsDataURL(blob);
	return new Promise<string>((resolve, reject) => {
		reader.onloadend = () => {
			if (typeof reader.result === "string") {
				resolve(reader.result);
			} else {
				reject(new Error("Failed to read the Blob as a data URL."));
			}
		};
	});
}

export function blobToFile(blob: Blob, fileName: string): Promise<File> {
	return new Promise((resolve, reject) => {
		let DocumentBlob: Blob;
		const mimeTypePromise = getMimeType(blob);
		mimeTypePromise
			.then(mimeType => {
				DocumentBlob = new Blob([blob], { type: mimeType });
				const file = new File([DocumentBlob], fileName, { type: blob.type });
				resolve(file);
			})
			.catch(error => {
				reject(error);
			});
	});
}

export function copyText(text: string) {
	const inputValue = text;
	// Create a temporary textarea element
	const textarea = document.createElement("textarea");
	textarea.value = inputValue?.toString();
	document.body.appendChild(textarea);
	textarea.select();
	document.execCommand("copy");
	// Remove the temporary textarea element
	document.body.removeChild(textarea);
}

export function convertCheckValue(value: boolean | string | null) {
	if (typeof value === "boolean" || value === null) {
		return value ? "Y" : "N";
	} else {
		return value == "Y" ? true : false;
	}
}

export function roundToNearestSlot(time: string, slotDuration: string) {
	const formattedTime = moment(time, TIME_PAYLOAD_FORMAT);
	const formattedSlotDuration = moment.duration(slotDuration);
	const totalMinutes = formattedTime.hours() * 60 + formattedTime.minutes();
	const slotMinutes = formattedSlotDuration.asMinutes();

	const roundedMinutes = Math.ceil(totalMinutes / slotMinutes) * slotMinutes;

	const roundedTime = moment().startOf("day").add(roundedMinutes, "minutes").format(TIME_PAYLOAD_FORMAT);
	return roundedTime;
}

export const generateTimeSlots = (
	start = "00:00",
	end = "24:00",
	slotTime = "00:30",
	breakSlots = [{ start_time: "12:00", end_time: "12:30" }],
	startSlotId = 1,
	metaData?: any
) => {
	const slots = [];
	let slotId = startSlotId;
	let currentTime = moment(start, "HH:mm");

	const endTime = moment(end, "HH:mm");
	const slotDuration = moment.duration(slotTime);

	while (currentTime < endTime) {
		let isBreak = false;
		for (let i = 0; i < breakSlots.length; i++) {
			const breakStart = moment(breakSlots[i].start_time, "HH:mm");
			const breakEnd = moment(breakSlots[i].end_time, "HH:mm");
			if (currentTime >= breakStart && currentTime < breakEnd) {
				isBreak = true;
				break;
			}
		}

		const slotEndTime = moment(currentTime).add(slotDuration);

		const currentSlotStartTIme = currentTime.format("HH:mm");
		const currentSlotEndTIme = slotEndTime.format("HH:mm");

		slots.push({
			id: slotId,
			value: `${currentSlotStartTIme} - ${currentSlotEndTIme}`,
			disabled: isBreak,
			data: {
				start_time: currentSlotStartTIme,
				end_time: currentSlotEndTIme,
				is_break: isBreak,
				filled_count: 0,
				available_count: 0,
				status: "text-primary-default",
				metaData
			}
		});

		currentTime.add(slotDuration);
		slotId++;
	}

	return slots;
};

export const generateTimes = (
	start = "00:00",
	end = "24:00",
	slotTime = "00:30",
	breakSlots = [{ start_time: "12:00", end_time: "12:30" }],
	startSlotId = 1,
	metaData?: any
) => {
	const slots = [];
	let slotId = startSlotId;
	let currentTime = moment(start, "HH:mm");

	const endTime = moment(end, "HH:mm");
	const slotDuration = moment.duration(slotTime);

	while (currentTime < endTime) {
		let isBreak = false;
		for (let i = 0; i < breakSlots.length; i++) {
			const breakStart = moment(breakSlots[i].start_time, "HH:mm");
			const breakEnd = moment(breakSlots[i].end_time, "HH:mm");
			if (currentTime >= breakStart && currentTime < breakEnd) {
				isBreak = true;
				break;
			}
		}

		const currentSlotStartTIme = currentTime.format("HH:mm");

		slots.push({
			id: slotId,
			value: currentSlotStartTIme,
			disabled: isBreak,
			data: {
				time: currentSlotStartTIme,
				is_break: isBreak,
				filled_count: 0,
				available_count: 0,
				status: "text-primary-default",
				metaData
			}
		});

		currentTime.add(slotDuration);
		slotId++;
	}

	return slots;
};

export const numberToCurrency = (num: number | string) => {
	if (num && !isNaN(Number(num))) {
		const formattedNumber = new Intl.NumberFormat(undefined, {
			minimumFractionDigits: 2,
			maximumFractionDigits: 2
		}).format(Number(num));
		return formattedNumber;
	} else return null;
};

export const formatThaiCitizenID = (citizenID: number | string) => {
	// NOTE: return format string as 'x-xxxx-xxxxx-xx-x'
	const originalCitizenID = citizenID.toString().replaceAll("-", "");
	if (originalCitizenID.length < 13) {
		return originalCitizenID;
	}
	let part1 = originalCitizenID.slice(0, 1);
	let part2 = originalCitizenID.slice(1, 5);
	let part3 = originalCitizenID.slice(5, 10);
	let part4 = originalCitizenID.slice(10, 12);
	let part5 = originalCitizenID.slice(12);
	let formattedCitizenID = `${part1}-${part2}-${part3}-${part4}-${part5}`;
	return formattedCitizenID;
};

export const formatPhoneNumber = (phone: number | string) => {
	// NOTE: return format string as 'xx-xxxx-xxxx'
	const originalPhone = phone.toString().replaceAll("-", "");
	if (originalPhone.length < 9) {
		return originalPhone;
	}
	let part1 = originalPhone.slice(0, 2);
	let part2 = originalPhone.slice(2, 6);
	let part3 = originalPhone.slice(6);
	let formattedPhone = `${part1}-${part2}-${part3}`;
	return formattedPhone;
};

export function formatINDateStringToDate(value: string): Date {
	const parts = value.split("-");
	var day = parseInt(parts[0], 10);
	var month = parseInt(parts[1], 10) - 1; // January is 0, so subtract 1
	var year = parseInt(parts[2], 10);

	return new Date(year, month, day);
}

export function convertJsonString(str: string | null | undefined) {
	try {
		return JSON.parse(str ?? "");
	} catch (e) {
		return null;
	}
}

export function convertObjectKeysOfSnakeCaseToCamelCase<T = any, R = any>(data: T): R {
	const convertedData = JSON.parse(JSON.stringify(data).replace(/_(\w)/g, (_, match) => match.toUpperCase()));

	return convertedData as R;
}

export function mapValueIfKeysMatch<S = any, T = any>(sourceObject: S, targetObject: T): S {
	const data = sourceObject as any;

	for (const key of Object.keys(targetObject as any)) {
		if (data.hasOwnProperty(key)) {
			data[key] = (targetObject as any)[key];
		} else {
			console.error(`Source object model key:${key} not exsits.`, {
				sourceObject,
				targetObject
			});
		}
	}

	return data;
}

export function getNumberFromString(str: string): number | null {
	const numberMatches = str.replace(/[^0-9]/g, "");

	return numberMatches ? Number(numberMatches) : null;
}

export function setValuetoObject<T extends object>(object: T, path: PropertyPath, value: any): T {
	return set(object, path, value);
}

export function base64ToUrl(base64String: string) {
	const byteCharacters = atob(base64String);
	const byteNumbers = Array.from(byteCharacters).map(char => char.charCodeAt(0));
	const byteArray = new Uint8Array(byteNumbers);
	const blob = new Blob([byteArray], { type: "image/png" });
	return URL.createObjectURL(blob);
}

export function strToBoolean(str: string) {
	return !str || str === "false" ? false : true;
}
