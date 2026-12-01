import { Component, Input } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { VitalSignIntakeIpdFormattedFormArray } from "@shared/models/forms/vital-sign.form";
import { NGX_MASK_CUSTOM_PATTERN } from "@shared/constants/ngx-mask-custom-pattern";
import { formatLocalDate, getDifferenceBetweenTwoDates } from "@shared/functions";
import { DAYJS_DATE_FORMAT } from "@shared/constants/date-time";

@Component({
	selector: "app-vital-sign-intake-table",
	templateUrl: "./vital-sign-intake-table.component.html",
	styleUrls: ["./vital-sign-intake-table.component.scss"]
})
export class VitalSignIntakeTableComponent {
	@Input({ required: true }) startDate: string;
	@Input() vitalSignIpdFormArray: FormGroup<VitalSignIntakeIpdFormattedFormArray>;

	protected ALL_CHARACTERS = NGX_MASK_CUSTOM_PATTERN.ALL_CHARACTERS;

	constructor(private fb: FormBuilder) {}

	public currentSelectedId: string;

	public isEdit(selectedId: string = "") {
		return true;
		if (selectedId && this.currentSelectedId) {
			if (this.currentSelectedId === selectedId) {
				return true;
			} else {
				return false;
			}
		} else {
			return false;
		}
	}

	public onEditClicked(selectedId: string = "") {
		this.currentSelectedId = selectedId;
		this.isEdit(selectedId);
	}

	public onBlurEdit() {
		this.currentSelectedId = "";
		this.isEdit();
	}

	protected checkValidDateRange(date: string): boolean {
		const dateDiff = getDifferenceBetweenTwoDates(date, formatLocalDate(this.startDate, DAYJS_DATE_FORMAT), "day", false);

		return dateDiff >= 0 && dateDiff < 7;
	}
}
