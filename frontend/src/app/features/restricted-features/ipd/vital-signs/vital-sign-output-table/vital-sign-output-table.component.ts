import { ChangeDetectionStrategy, Component, Input } from "@angular/core";
import { FormGroup } from "@angular/forms";
import { VitalSignOutputIpdFormattedFormArray } from "@shared/models/forms/vital-sign.form";
import { NGX_MASK_CUSTOM_PATTERN } from "@shared/constants/ngx-mask-custom-pattern";
import { formatLocalDate, getDifferenceBetweenTwoDates } from "@shared/functions";
import { DAYJS_DATE_FORMAT } from "@shared/constants/date-time";

@Component({
	selector: "app-vital-sign-output-table",
	templateUrl: "./vital-sign-output-table.component.html",
	styleUrls: ["./vital-sign-output-table.component.scss"],
	changeDetection: ChangeDetectionStrategy.OnPush
})
export class VitalSignOutputTableComponent {
	@Input({ required: true }) startDate: string;
	@Input() vitalSignIpdFormArray: FormGroup<VitalSignOutputIpdFormattedFormArray>;

	protected ALL_CHARACTERS = NGX_MASK_CUSTOM_PATTERN.ALL_CHARACTERS;

	constructor() {}

	public currentSelectedId: string;

	public isEdit(selectedId: string = "") {
		return true;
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
