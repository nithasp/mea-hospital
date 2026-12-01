import { Component, Inject } from "@angular/core";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { IChipSet } from "@ui/chips/chips.interfaces";

@Component({
	selector: "app-patient-checked-in-dialog",
	templateUrl: "./patient-checked-in-dialog.component.html",
	styleUrls: ["./patient-checked-in-dialog.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "registration" }]
})
export class PatientCheckedInDialogComponent {
	constructor(
		private matDialogRef: MatDialogRef<PatientCheckedInDialogComponent>,
		@Inject(MAT_DIALOG_DATA)
		public data: {
			selectedPatient: IChipSet[];
		}
	) {}

	onPatientCheckedDialogClose() {
		this.matDialogRef.close();
	}
}
