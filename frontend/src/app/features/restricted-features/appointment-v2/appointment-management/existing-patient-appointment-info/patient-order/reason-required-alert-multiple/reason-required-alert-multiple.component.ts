import { CommonModule } from "@angular/common";
import { Component, Inject } from "@angular/core";
import { FormArray, FormBuilder, FormGroup } from "@angular/forms";
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from "@angular/material/dialog";
import { TranslocoModule, TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { SeverityEnum } from "@shared/enums/severityEnum";
import { PatientOrderCheckHistoryForm } from "@shared/models/forms/patient-order-check-history.form";
import { IPatientOrderCheckHistory } from "@shared/models/interfaces/http/IPatientOrderCheckHistory";
import { AccordionModule } from "@ui/accordion/accordion.module";
import { ButtonComponent } from "@ui/button/button.component";
import { ChipStatusComponent } from "@ui/chips/chip-status/chip-status.component";
import { CascadeSelectComponent } from "@ui/controls/cascade-select/cascade-select.component";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";
import { DialogComponent } from "@ui/dialogs/dialog/dialog.component";
import { IconComponent } from "@ui/icon/icon.component";
import { Status } from "@ui/shared-resources/computed-types/status.type";

@Component({
	selector: "app-reason-required-alert-multiple",
	templateUrl: "./reason-required-alert-multiple.component.html",
	styleUrls: ["./reason-required-alert-multiple.component.scss"],
	standalone: true,
	imports: [
		CommonModule,
		TranslocoModule,
		MatDialogModule,
		InputTextareaComponent,
		ChipStatusComponent,
		DialogComponent,
		AccordionModule,
    CascadeSelectComponent,
    ButtonComponent,
    IconComponent,
	],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "opd" }]
})
export class ReasonRequiredAlertMultipleComponent {
	public openedIndex: number = 0;
	public reasonFormArray: FormGroup = this.fb.group({ alertList: this.fb.array([]) });

	constructor(
		private fb: FormBuilder,
		private matDialogRef: MatDialogRef<ReasonRequiredAlertMultipleComponent>,
		@Inject(MAT_DIALOG_DATA)
		public data: { title: string; alertList: IPatientOrderCheckHistory[] }
	) {}

	get rowsData(): FormArray<FormGroup<PatientOrderCheckHistoryForm>> {
		return this.reasonFormArray.get("alertList") as FormArray<FormGroup<PatientOrderCheckHistoryForm>>;
	}

	public saveReason() {
		this.reasonFormArray.markAllAsTouched();

		if (this.reasonFormArray.invalid) return;

		this.matDialogRef.close(this.rowsData.getRawValue());
	}

	public mapFormArray() {
		if (this.data.alertList?.length) {
			this.data.alertList.forEach(row => {
				const newFormRow = this.fb.group<PatientOrderCheckHistoryForm>(new PatientOrderCheckHistoryForm());

				newFormRow.patchValue(row);

				this.rowsData.push(newFormRow);
			});
		}
	}

	public getSeverityStatus(severity: string): Status {
		let severityStatus: Status;
		switch (severity) {
			case SeverityEnum.MILD:
				severityStatus = "primary";
				break;

			case SeverityEnum.MODERATE:
				severityStatus = "yellow";
				break;

			case SeverityEnum.SEVERE:
				severityStatus = "severe";
				break;

			case SeverityEnum.FATAL:
				severityStatus = "error";
				break;

			default:
				severityStatus = "accent";
				break;
		}

		return severityStatus;
	}

	public getSeverityIcon(severity: string): string {
		let severityIcon: string;
		switch (severity) {
			case SeverityEnum.MILD:
				severityIcon = "status";
				break;

			case SeverityEnum.MODERATE:
				severityIcon = "status";
				break;

			case SeverityEnum.SEVERE:
				severityIcon = "status";
				break;

			case SeverityEnum.FATAL:
				severityIcon = "dead";
				break;

			default:
				severityIcon = "status";
				break;
		}

		return severityIcon;
	}
}
