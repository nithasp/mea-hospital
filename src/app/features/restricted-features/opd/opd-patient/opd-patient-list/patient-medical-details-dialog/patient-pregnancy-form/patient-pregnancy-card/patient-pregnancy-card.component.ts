import { Component, EventEmitter, Input, Output } from '@angular/core';
import { TRANSLOCO_SCOPE } from '@jsverse/transloco';
import { PatientPregnancyFormModel } from '@shared/models/forms/patient-pregnancy.form';

@Component({
  selector: 'app-patient-pregnancy-card',
  templateUrl: './patient-pregnancy-card.component.html',
  styleUrls: ['./patient-pregnancy-card.component.scss'],
  providers: [{ provide: TRANSLOCO_SCOPE, useValue: "opd" }]
})
export class PatientPregnancyCardComponent {
  @Input() formData: PatientPregnancyFormModel[] = [];
	@Input() editIndex: number;
	@Input() mode: "view" | "edit" = "view";
  @Output() editClicked = new EventEmitter<{
		index: number | null;
		data: PatientPregnancyFormModel;
	}>();
  @Output() deleteClicked = new EventEmitter<number>();


  onEditClicked(index: number, patientPregnancyData: PatientPregnancyFormModel) {
		this.editClicked.emit({ index, data: patientPregnancyData });
	}

  onDeleteClicked(index: number){
    this.deleteClicked.emit(index);
  }

  
}
