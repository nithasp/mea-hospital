import { Component, EventEmitter, Input, Output } from "@angular/core";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { PatientChronicDiseaseFormModel } from "@shared/models/forms/patient-chronic-disease.form";

@Component({
	selector: "app-patient-past-history-card",
	templateUrl: "./patient-past-history-card.component.html",
	styleUrls: ["./patient-past-history-card.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "opd" }]
})
export class PatientPastHistoryCardComponent {
	@Input() formData: PatientChronicDiseaseFormModel[] = [];
	@Input() editIndex: number;
	@Input() mode: "view" | "edit" = "view";

	@Output() editClicked = new EventEmitter<{
		index: number | null;
		data: PatientChronicDiseaseFormModel;
	}>();
	@Output() deleteClicked = new EventEmitter<number>();

	onEditClicked(index: number, patientChronicDiseaseData: PatientChronicDiseaseFormModel) {
		this.editClicked.emit({ index, data: patientChronicDiseaseData });
	}

	onDeleteClicked(index: number) {
		this.deleteClicked.emit(index);
	}
}
