import { FormArray, FormControl, FormGroup, Validators } from "@angular/forms";
import { NUMBER_REGEXP } from "@shared/constants/regexp";
import { MedicationPrescriptionForm, MedicationPrescriptionFormModel } from '@shared/models/forms/patient-order-medication-prescription.form';
import { IMedicationPrescriptionTemplate } from "../interfaces/http/IPatientOrderMedication";

interface IIPDPharmacyDosageForm {
    first_dose: FormControl<number | null> | number | null;
    next_dose: FormControl<number | null> | number | null;
    order_item_id:FormControl<number | null> | number | null;
}

export class IPDPharmacyDosageForm implements IIPDPharmacyDosageForm {

	  first_dose =  new FormControl<number | null>(null);
    next_dose =  new FormControl<number | null>(null);
    order_item_id =  new FormControl<number | null>(null)
    prescriptionItems = new FormArray<FormGroup<MedicationPrescriptionForm>>([]);
}

export class IPDPharmacyDosageFormModel implements IIPDPharmacyDosageForm {
	
  first_dose: number;
  next_dose: number;
  order_item_id: number;
	
	static mapFromViewModel(viewData: any): IPDPharmacyDosageFormModel {
		const formData = new IPDPharmacyDosageFormModel();
        formData.first_dose = viewData.first_dose;
        formData.next_dose = viewData.next_dose;
        formData.order_item_id = viewData.order_item_id;
		return formData;
	}
}
 
interface IIPDPharmacyDosageFormArray{

items: FormArray<FormGroup<IPDPharmacyDosageForm>> | IPDPharmacyDosageFormModel[] | null;
}

export class IPDPharmacyDosageFormArray implements IIPDPharmacyDosageFormArray {
	items = new FormArray<FormGroup<IPDPharmacyDosageForm>>([]);
}

export class IPDPharmacyDosageFormArrayFormModel implements IPDPharmacyDosageFormArray {
	items: IPDPharmacyDosageFormModel[] | any;

	static mapFromViewModel(viewData: { items: any }): IPDPharmacyDosageFormArrayFormModel {
		const formData = new IPDPharmacyDosageFormArrayFormModel();

		formData.items = viewData.items.map((row:any) => IPDPharmacyDosageFormModel.mapFromViewModel(row));

		return formData;
	}
}


export interface IMedicationPrescriptionFormArray {
  items: FormArray<FormGroup<MedicationPrescriptionForm>> | MedicationPrescriptionFormModel[] | null
}

export  class MedicationPrescriptionFormArray implements  IMedicationPrescriptionFormArray {
  items = new FormArray<FormGroup<MedicationPrescriptionForm>>([]);
}
export class MedicationPrescriptionFormArrayFromModel implements  IMedicationPrescriptionFormArray {
  items: MedicationPrescriptionFormModel[];

  static mapFromViewModel(viewData: IMedicationPrescriptionTemplate[]): IPDPharmacyDosageFormArrayFormModel {
  const formData = new MedicationPrescriptionFormArrayFromModel();
  formData.items = viewData.map((row) => MedicationPrescriptionFormModel.mapFromViewModel(row));
  return formData;
  }

}