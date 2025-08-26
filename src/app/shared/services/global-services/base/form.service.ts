import moment from "moment";

import { Injectable } from "@angular/core";
import { MatDialogRef } from "@angular/material/dialog";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { RFC_3339_DATE_FORMAT } from "@shared/constants/utility";
import { formatDate } from "@shared/functions/date.functions";
import { UtilityService } from "@shared/services/global-services/base/utility.service";

@Injectable({
	providedIn: "root"
})
export class FormService extends BaseComponent {
	private _initialFormValue: any;

	constructor(private translocoService: TranslocoService, private utilityService: UtilityService) {
		super();
	}

	/**
   This function sets the initial form value for a form group. It creates a deep copy of the form value to avoid reference issues.
	 * @param {any} formValue - The initial form value.
	 */
	public setInitialFormValue(formValue: any) {
		this._initialFormValue = JSON.parse(JSON.stringify(formValue));
	}

	/**
   This function returns the initial form value that was set using the setInitialFormValue function.
   @returns {any} The initial form value.
	 */
	public getInitialFormValue() {
		return this._initialFormValue;
	}

	/**
   This function compares the updated form value with the initial form value to check for changes.
   It uses the serializeObject function to serialize both objects into JSON strings for comparison.
   @param {any} updatedFormValue - The updated form value to be compared.
   @param {MatDialogRef} matDialogRef - The dialog reference to close the current dialog.
   @param {string[]} excludedKeys - An optional array of keys to be excluded from the comparison.
   @returns {boolean} A boolean value indicating whether the two objects are equal. Returns true in case of no changes.
	 */
	compareValues(updatedFormValue: any, matDialogRef?: MatDialogRef<any>, excludedKeys?: string[]): boolean {
		if (
			this.serializeObject(this._initialFormValue, excludedKeys) ===
			this.serializeObject(updatedFormValue, excludedKeys)
		) {
			const message = this.translocoService.translate(this.noChangesMessage);
			this.utilityService.showSnackBarCloseLabel(message);
			matDialogRef?.close();
			return true;
		}
		return false;
	}

	/**
   This function compares the updated form value with the initial form value to check for changes.
   It uses the serializeObject function to serialize both objects into JSON strings for comparison.
   @param {any} updatedFormValue - The updated form value to be compared.
   @param {string[]} excludedKeys - An optional array of keys to be excluded from the comparison.
   @returns {boolean} A boolean value indicating whether the two objects are equal. Returns true in case of no changes.
	 */
	justCompareValues(updatedFormValue: any, excludedKeys?: string[]): boolean {
		return (
			this.serializeObject(this._initialFormValue, excludedKeys) ===
			this.serializeObject(updatedFormValue, excludedKeys)
		);
	}

	/**
   This function serializes an object into a JSON string with optional excluded keys and sorting of arrays and nested objects.
   It sorts arrays of strings and numbers, converts moment date objects to strings, and sorts nested objects by keys.
   @param {any} formValue - The object to be serialized.
   @param {string[]} excludedKeys - An optional array of keys to be excluded from the serialization.
   @returns {string} A JSON string representing the serialized object.
	 */
	public serializeObject = (formValue: object, excludedKeys?: string[]): string => {
		return JSON.stringify(formValue, (key, value): undefined | object => {
			/* Sorting the array */
			if (Object.prototype.toString.call(value) === "[object Array]" && typeof value[0] !== "object") {
				/* For strict sorting */
				/*
        if (value.every((element: any) => typeof element === "string")) {
          value = value.sort((a: string, b: string) => a.localeCompare(b));
        } else if (value.every((element: any) => typeof element === "number")) {
          value = value.sort((a: number, b: number) => a - b);
        }
        */

				/* Normal sort */
				value.sort();
			}

			/* Converting the date(moment) object to string */
			if (moment(value, RFC_3339_DATE_FORMAT, true).isValid()) {
				value = formatDate(value);
			}

			/* Sorting the nested object w.r.t keys */
			/*
      if (Object.prototype.toString.call(value) === "[object Object]") {
        value = Object.fromEntries(Object.entries(value).sort());
      }
      */

			/* Logic for excluding the mentioned keys */
			if (excludedKeys && excludedKeys.length > 0 && excludedKeys.includes(key)) {
				return undefined;
			}
			return value;
		});
	};
}
