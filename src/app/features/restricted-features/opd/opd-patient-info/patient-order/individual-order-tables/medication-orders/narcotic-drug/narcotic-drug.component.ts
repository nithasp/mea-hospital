import { Component, Input } from "@angular/core";
import { FormControl } from "@angular/forms";
import { formatDateTime } from "@shared/functions/date.functions";
import { PatientOrderMedicationForm } from "@shared/models/forms/patient-order-medication.form";
import { VisitViewModel } from "@shared/models/view/visit.view";

@Component({
	selector: "app-narcotic-drug",
	templateUrl: "./narcotic-drug.component.html",
	styleUrls: ["./narcotic-drug.component.scss"]
})
export class NarcoticDrugComponent {
	@Input() narcoticPatientInfo: VisitViewModel;
	@Input() rowData: PatientOrderMedicationForm;
	@Input() doctorSignatureControl: FormControl;
	@Input() isDisabled: boolean = false;
	@Input() Title:string;

	public currentData = formatDateTime(new Date(), "HH:mm DD-MM-YYYY");
}
