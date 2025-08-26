import { FormArray, FormControl, FormGroup } from "@angular/forms";
import { PatientOrderForm } from "./patient-order.form";
import { PatientActiveMedicalPackageViewModel } from "../view/patient-active-medical-package.view";

export class PatientOrderActiveMedicalPackageForm {
	selected: FormControl<boolean | null> = new FormControl(null);
	patientOrders: FormArray<FormGroup<PatientOrderForm>> = new FormArray<FormGroup<PatientOrderForm>>([]);
  metaData: FormControl<PatientActiveMedicalPackageViewModel | null> = new FormControl(null);
}
