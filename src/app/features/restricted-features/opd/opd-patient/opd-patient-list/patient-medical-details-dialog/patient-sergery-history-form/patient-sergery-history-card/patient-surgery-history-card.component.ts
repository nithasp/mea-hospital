import { Component, EventEmitter, Input, Output } from "@angular/core";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { PatientSurgeryHistoryFormModel } from "@shared/models/forms/patient-surgery-history.form";

@Component({
	selector: "app-patient-surgery-history-card",
	templateUrl: "./patient-surgery-history-card.component.html",
	styleUrls: ["./patient-surgery-history-card.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "opd" }]
})
export class PatientSurgeryHistoryCardComponent {
	@Input() formData: PatientSurgeryHistoryFormModel[] = [];
	@Input() editIndex: number;
	@Input() mode: "view" | "edit" = "view";

	@Output() editClicked = new EventEmitter<{
		index: number | null;
		data: PatientSurgeryHistoryFormModel;
	}>();
	@Output() deleteClicked = new EventEmitter<number>();

	onEditClicked(index: number, patientSurgeryHistory: PatientSurgeryHistoryFormModel) {
		this.editClicked.emit({ index, data: patientSurgeryHistory });
	}

	onDeleteClicked(index: number) {
		this.deleteClicked.emit(index);
	}
}
