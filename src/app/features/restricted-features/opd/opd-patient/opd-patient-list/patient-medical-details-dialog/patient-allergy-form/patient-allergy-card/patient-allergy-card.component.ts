import { Component, EventEmitter, Input, Output } from "@angular/core";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { PatientAllergyFormModel } from "@shared/models/forms/patient-allergy.form";
import { getDifferenceBetweenTwoDates,convertDateFormat, getCurrentLocalDateTime } from "@shared/functions/date.functions";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { DATE_PAYLOAD_FORMAT } from "@shared/constants/date-time";

@Component({
	selector: "app-patient-allergy-card",
	templateUrl: "./patient-allergy-card.component.html",
	styleUrls: ["./patient-allergy-card.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "opd" }]
})
export class PatientAllergyCardComponent {
	@Input() formData: PatientAllergyFormModel[] = [];
	@Input() editIndex: number;
	@Input() mode: "view" | "edit" = "view";
  public statusEnum = StatusEnum;
  public todayDate = getCurrentLocalDateTime(DATE_PAYLOAD_FORMAT);

	@Output() editClicked = new EventEmitter<{
		index: number | null;
		data: PatientAllergyFormModel;
	}>();
	@Output() deleteClicked = new EventEmitter<number>();

	onEditClicked(index: number, patientAllergyData: PatientAllergyFormModel) {
		this.editClicked.emit({ index, data: patientAllergyData });
	}

	onDeleteClicked(index: number) {
		this.deleteClicked.emit(index);
	}

  getAllergyDuration(startDate: any, endDate: any){ 
    const startDateFormatted = convertDateFormat(startDate);
   const latestDateFormatted = convertDateFormat(endDate);
    return startDate && endDate ? getDifferenceBetweenTwoDates(startDateFormatted, latestDateFormatted, "d") : 0;
  }
}
