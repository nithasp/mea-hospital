import { CommonModule } from "@angular/common";
import { Component, Input } from "@angular/core";
import { FormControl } from "@angular/forms";
import { CommonPatientInfoComponent } from "@shared/components/feature/common-patient-info/common-patient-info.component";
import { DoctorInfoBlockComponent } from "@shared/components/feature/doctor-info-block/doctor-info-block.component";
import { DoctorSignBlockComponent } from "@shared/components/feature/doctor-sign-block/doctor-sign-block.component";
import { HospitalInfoBlockComponent } from "@shared/components/feature/hospital-info-block/hospital-info-block.component";
import { MedicationInfoBlockComponent } from "@shared/components/feature/medication-info-block/medication-info-block.component";
import { formatDateTime } from "@shared/functions/date.functions";
import { PatientOrderMedicationForm } from "@shared/models/forms/patient-order-medication.form";
import { VisitViewModel } from "@shared/models/view/visit.view";

@Component({
	selector: "app-narcotic-drug",
	templateUrl: "./narcotic-drug.component.html",
	styleUrls: ["./narcotic-drug.component.scss"],
	standalone: true,
	imports: [
		CommonModule,
		DoctorSignBlockComponent,
		CommonPatientInfoComponent,
		NarcoticDrugComponent,
		MedicationInfoBlockComponent,
    HospitalInfoBlockComponent,
    DoctorInfoBlockComponent
	]
})
export class NarcoticDrugComponent {
	@Input() narcoticPatientInfo: VisitViewModel;
	@Input() rowData: PatientOrderMedicationForm;
	@Input() doctorSignatureControl: FormControl;
	@Input() isDisabled: boolean = false;
	@Input() Title: string;

	public currentData = formatDateTime(new Date(), "HH:mm DD-MM-YYYY");
}
