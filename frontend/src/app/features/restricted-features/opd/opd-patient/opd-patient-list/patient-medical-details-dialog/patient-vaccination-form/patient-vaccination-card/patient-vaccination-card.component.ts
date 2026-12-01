import { Component, EventEmitter, Input, Output } from "@angular/core";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { PatientVaccinationFormModel } from "@shared/models/forms/patient-vaccination.form";

@Component({
	selector: "app-patient-vaccination-card",
	templateUrl: "./patient-vaccination-card.component.html",
	styleUrls: ["./patient-vaccination-card.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "opd" }]
})
export class PatientVaccinationCardComponent {
	@Input() formData: PatientVaccinationFormModel[] = [];
	@Input() editIndex: number;
	@Input() mode: "view" | "edit" = "view";

	@Output() editClicked = new EventEmitter<{
		index: number | null;
		data: PatientVaccinationFormModel;
	}>();
	@Output() deleteClicked = new EventEmitter<number>();

	onEditClicked(index: number, patientVaccinationData: PatientVaccinationFormModel) {
		this.editClicked.emit({ index, data: patientVaccinationData });
	}

	onDeleteClicked(index: number) {
		this.deleteClicked.emit(index);
	}
}
