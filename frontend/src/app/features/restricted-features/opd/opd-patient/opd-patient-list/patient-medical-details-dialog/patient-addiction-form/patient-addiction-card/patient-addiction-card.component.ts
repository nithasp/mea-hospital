import { Component, EventEmitter, Input, Output } from "@angular/core";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { PatientAddictionFormModel } from "@shared/models/forms/patient-addiction.form";

@Component({
	selector: "app-patient-addiction-card",
	templateUrl: "./patient-addiction-card.component.html",
	styleUrls: ["./patient-addiction-card.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "opd" }]
})
export class PatientAddictionCardComponent {
	@Input() formData: PatientAddictionFormModel[] = [];
	@Input() editIndex: number;
	@Input() mode: "view" | "edit" = "view";

	@Output() editClicked = new EventEmitter<{
		index: number | null;
		data: PatientAddictionFormModel;
	}>();
	@Output() deleteClicked = new EventEmitter<number>();

	onEditClicked(index: number, patientAddictionData: PatientAddictionFormModel) {
		this.editClicked.emit({ index, data: patientAddictionData });
	}

	onDeleteClicked(index: number) {
		this.deleteClicked.emit(index);
	}
}
