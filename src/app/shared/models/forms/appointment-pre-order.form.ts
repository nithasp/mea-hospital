import { FormBuilder, FormControl, FormGroup } from "@angular/forms";

import { PatientOrderViewModel } from "../view/patient-order.view";

import {
	IPatientOrderLabFormInterface,
	PatientOrderLabForm,
	PatientOrderLabFormModel,
	PatientOrderLabOrderForm,
	PatientOrderLabOrderFormModel
} from "./patient-order-lab.form";
import {
	IPatientOrderProcedureFormInterface,
	PatientOrderProcedureForm,
	PatientOrderProcedureFormModel,
	PatientOrderProcedureOrderForm
} from "./patient-order-procedure.form";
import {
	IPatientOrderRadiologyFormInterface,
	PatientOrderRadiologyForm,
	PatientOrderRadiologyFormModel,
	PatientOrderRadiologyOrderForm,
	PatientOrderRadiologyOrderFormModel
} from "./patient-order-radiology.form";
import {
	IPatientOrderSupplyOrderFormInterface,
	PatientOrderSupplyForm,
	PatientOrderSupplyFormModel,
	PatientOrderSupplyOrderForm,
	PatientOrderSupplyOrderFormModel
} from "./patient-order-supply.form";
import {
	IPatientOrderMedicationFormInterface,
	PatientOrderMedicationForm,
	PatientOrderMedicationFormModel,
	PatientOrderMedicationOrderForm,
	PatientOrderMedicationOrderFormModel
} from "./patient-order-medication.form";
import {
	MedicationPrescriptionForm,
	MedicationPrescriptionFormModel
} from "./patient-order-medication-prescription.form";
import { PrescriptionConditionForm, PrescriptionConditionFormModel } from "./corp-pharmacy-item.form";
import { PreOrderViewModel } from "../view/pre-order.view";
import {
	IPatientOrderNutritionInterface,
	PatientOrderNutritionForm,
	PatientOrderNutritionFormGroup,
	PatientOrderNutritionFormGroupModel,
	PatientOrderNutritionFormModel
} from "./patient-order-nutrition.form";
import { IPatientOrderCustomFormInterface, PatientOrderCustomFormModel, PatientOrderCustomOrderForm } from "./patient-order-custom.form";

interface IPreOrderForm {
	order_no: FormControl<number | null> | number | null;
	patient_id: FormControl<number | null> | number | null;
	patient_uuid: FormControl<string | null> | string | null;
	doctor_id: FormControl<number | null> | number | null;
	doctor_uuid: FormControl<string | null> | string | null;
	visit_id: FormControl<number | null> | number | null;
	visit_uuid: FormControl<string | null> | string | null;
	department_id: FormControl<number | null> | number | null;
	department_uuid: FormControl<string | null> | string | null;
	patient_type: FormControl<string | null> | string | null;
	order_status: FormControl<string | null> | string | null;
	order_date: FormControl<string | null> | string | null;
	is_active: FormControl<number | null> | number | null;
	hospital_uuid: FormControl<string | null> | string | null;
	organization_uuid: FormControl<string | null> | string | null;
	radiology: FormGroup<PatientOrderRadiologyOrderForm> | PatientOrderRadiologyOrderFormModel;
	lab: FormGroup<PatientOrderLabOrderForm> | PatientOrderLabOrderFormModel;
	procedure: FormGroup<PatientOrderProcedureOrderForm> | PatientOrderProcedureFormModel;
	supply: FormGroup<PatientOrderSupplyOrderForm> | PatientOrderSupplyOrderFormModel;
	medication: FormGroup<PatientOrderMedicationOrderForm> | PatientOrderMedicationOrderFormModel;
	nutrition: FormGroup<PatientOrderNutritionForm> | PatientOrderNutritionFormModel;
	custom: FormGroup<PatientOrderCustomOrderForm> | PatientOrderCustomFormModel;
}

export class PreOrderForm implements IPreOrderForm {
	order_no = new FormControl<number | null>(null);
	patient_id = new FormControl<number | null>(null);
	patient_uuid = new FormControl<string | null>(null);
	doctor_id = new FormControl<number | null>(null);
	doctor_uuid = new FormControl<string | null>(null);
	visit_id = new FormControl<number | null>(null);
	visit_uuid = new FormControl<string | null>(null);
	department_id = new FormControl<number | null>(null);
	department_uuid = new FormControl<string | null>(null);
	patient_type = new FormControl<string | null>(null);
	order_status = new FormControl<string | null>(null);
	order_date = new FormControl<string | null>(null);
	is_active = new FormControl<number | null>(1);
	hospital_uuid = new FormControl<string | null>(null);
	organization_uuid = new FormControl<string | null>(null);
	radiology = new FormGroup<PatientOrderRadiologyOrderForm>(new PatientOrderRadiologyOrderForm());
	lab = new FormGroup<PatientOrderLabOrderForm>(new PatientOrderLabOrderForm());
	procedure = new FormGroup<PatientOrderProcedureOrderForm>(new PatientOrderProcedureOrderForm());
	supply = new FormGroup<PatientOrderSupplyOrderForm>(new PatientOrderSupplyOrderForm());
	medication = new FormGroup<PatientOrderMedicationOrderForm>(new PatientOrderMedicationOrderForm());
	nutrition = new FormGroup<PatientOrderNutritionForm>(new PatientOrderNutritionForm());
	custom = new FormGroup<PatientOrderCustomOrderForm>(new PatientOrderCustomOrderForm());
}

export class PreOrderFormModel {
	order_no: number;
	patient_id: number;
	patient_uuid: string;
	doctor_id: number;
	doctor_uuid: string;
	visit_id: number;
	visit_uuid: string;
	department_id: number;
	department_uuid: string;
	patient_type: string;
	order_status: string;
	order_date: string;
	is_active: number;
	hospital_uuid: string;
	organization_uuid: string;
	radiology: {
		items: IPatientOrderRadiologyFormInterface[];
	};
	lab: {
		items: IPatientOrderLabFormInterface[];
	};
	procedure: {
		items: IPatientOrderProcedureFormInterface[];
	};
	supply: {
		items: IPatientOrderSupplyOrderFormInterface[];
	};
	medication: {
		items: IPatientOrderMedicationFormInterface[];
	};
	nutrition: {
		items: IPatientOrderNutritionInterface[];
	};
  custom: {
		items: IPatientOrderCustomFormInterface[];
	};

	static mapFromViewModel(viewData: PreOrderViewModel): PreOrderFormModel {
		const formData = new PreOrderFormModel();

		formData.order_no = viewData.order_no;
		formData.patient_id = viewData.patient_id;
		formData.patient_uuid = viewData.patient_uuid;
		formData.doctor_id = viewData.doctor_id;
		formData.doctor_uuid = viewData.doctor_uuid;
		formData.visit_id = viewData.visit_id;
		formData.visit_uuid = viewData.visit_uuid;
		formData.department_id = viewData.department_id;
		formData.department_uuid = viewData.department_uuid;
		formData.patient_type = viewData.patient_type;
		formData.order_status = viewData.order_status;
		formData.order_date = viewData.order_date;
		formData.is_active = viewData.is_active;
		formData.hospital_uuid = viewData.hospital_uuid;
		formData.organization_uuid = viewData.organization_uuid;

		formData.radiology = {
			items: viewData.radiology?.map(row => PatientOrderRadiologyFormModel.mapFromViewModel(row))
		};
		formData.lab = {
			items: viewData.lab?.map(row => PatientOrderLabFormModel.mapFromViewModel(row))
		};
		formData.procedure = {
			items: viewData.procedure?.map(row => PatientOrderProcedureFormModel.mapFromViewModel(row))
		};
		formData.supply = {
			items: viewData.supply?.map(row => PatientOrderSupplyFormModel.mapFromViewModel(row))
		};
		formData.medication = {
			items: viewData.medication?.map(row => PatientOrderMedicationFormModel.mapFromViewModel(row))
		};
		formData.nutrition = {
			items: viewData.nutrition?.map(row => PatientOrderNutritionFormGroupModel.mapFromViewModel(row))
		};
    // formData.custom = {
		// 	items: viewData.custom?.map(row => PatientOrderCustomFormGroupModel.mapFromViewModel(row))
		// };

		return formData;
	}

	static getMappedForm(viewData: PreOrderViewModel): FormGroup<PreOrderForm> {
		const fb = new FormBuilder();

		const patientOrderForm = fb.group(new PreOrderForm());

		const mappedData = PreOrderFormModel.mapFromViewModel(viewData);

		patientOrderForm.patchValue(mappedData);

		//NOTE - Form Array are not automatically initialized during patch, so it needs to be manually set.

		patientOrderForm.controls.radiology.controls.items.clear();

		viewData.radiology?.forEach(row => {
			const newFG = fb.group(new PatientOrderRadiologyForm());

			newFG.patchValue(PatientOrderRadiologyFormModel.mapFromViewModel(row));

			patientOrderForm.controls.radiology.controls.items.push(newFG);
		});

		patientOrderForm.controls.lab.controls.items.clear();

		viewData.lab?.forEach(row => {
			const newFG = fb.group(new PatientOrderLabForm());

			newFG.patchValue(PatientOrderLabFormModel.mapFromViewModel(row));

			patientOrderForm.controls.lab.controls.items.push(newFG);
		});

		patientOrderForm.controls.procedure.controls.items.clear();

		viewData.procedure?.forEach(row => {
			const newFG = fb.group(new PatientOrderProcedureForm());

			newFG.patchValue(PatientOrderProcedureFormModel.mapFromViewModel(row));

			patientOrderForm.controls.procedure.controls.items.push(newFG);
		});

		patientOrderForm.controls.supply.controls.items.clear();

		viewData.supply?.forEach(row => {
			const newFG = fb.group(new PatientOrderSupplyForm());

			newFG.patchValue(PatientOrderSupplyFormModel.mapFromViewModel(row));

			patientOrderForm.controls.supply.controls.items.push(newFG);
		});

		viewData.medication?.forEach(row => {
			const newFG = fb.group(new PatientOrderMedicationForm());

			newFG.patchValue(PatientOrderMedicationFormModel.mapFromViewModel(row));

			row.prescription_item.forEach((prescription_item: any) => {
				const newPrescriptionFG = fb.group(new MedicationPrescriptionForm());

				newPrescriptionFG.patchValue(MedicationPrescriptionFormModel.mapFromViewModel(prescription_item));

				prescription_item.conditions.forEach((condition: any) => {
					const newConditionItem = fb.group(new PrescriptionConditionForm());

					newConditionItem.patchValue(PrescriptionConditionFormModel.mapFromViewModel(condition));

					newPrescriptionFG.controls.conditions.push(newConditionItem);
				});

				newFG.controls.prescription_item.push(newPrescriptionFG);
			});

			patientOrderForm.controls.medication.controls.items.push(newFG);
		});

		patientOrderForm.controls.nutrition.controls.items.clear();

		viewData?.nutrition?.forEach(row => {
			const newFG = fb.group(new PatientOrderNutritionFormGroup());

			newFG.patchValue(PatientOrderNutritionFormGroupModel.mapFromViewModel(row));

			patientOrderForm.controls.nutrition.controls.items.push(newFG);
		});

		return patientOrderForm;
	}

	static getMappedFromForm(formValue: any): FormGroup<PreOrderForm> {
		const fb = new FormBuilder();

		const patientOrderForm = fb.group(new PreOrderForm());

		patientOrderForm.patchValue(formValue);

		patientOrderForm.controls.radiology.controls.items.clear();

		formValue?.radiology_items?.forEach((row: any) => {
			const newFG = fb.group(new PatientOrderRadiologyForm());

			newFG.patchValue(row);

			patientOrderForm.controls.radiology.controls.items.push(newFG);
		});

		patientOrderForm.controls.lab.controls.items.clear();

		formValue.lab_items?.forEach((row: any) => {
			const newFG = fb.group(new PatientOrderLabForm());

			newFG.patchValue(row);

			patientOrderForm.controls.lab.controls.items.push(newFG);
		});

		patientOrderForm.controls.procedure.controls.items.clear();

		formValue.service_items?.forEach((row: any) => {
			const newFG = fb.group(new PatientOrderProcedureForm());

			newFG.patchValue(row);

			patientOrderForm.controls.procedure.controls.items.push(newFG);
		});

		patientOrderForm.controls.supply.controls.items.clear();

		formValue.supply_items?.forEach((row: any) => {
			const newFG = fb.group(new PatientOrderSupplyForm());

			newFG.patchValue(row);

			patientOrderForm.controls.supply.controls.items.push(newFG);
		});

		formValue.medication?.forEach((row: any) => {
			const newFG = fb.group(new PatientOrderMedicationForm());

			newFG.patchValue(row);

			row.prescription_item.forEach((prescription_item: any) => {
				const newPrescriptionFG = fb.group(new MedicationPrescriptionForm());

				newPrescriptionFG.patchValue(prescription_item);

				prescription_item.conditions.forEach((condition: any) => {
					const newConditionItem = fb.group(new PrescriptionConditionForm());

					newConditionItem.patchValue(condition);

					newPrescriptionFG.controls.conditions.push(newConditionItem);
				});

				newFG.controls.prescription_item.push(newPrescriptionFG);
			});

			patientOrderForm.controls.medication.controls.items.push(newFG);
		});

		patientOrderForm.controls.nutrition.controls.items.clear();

		formValue?.nutrition?.forEach((row: any) => {
			const newFG = fb.group(new PatientOrderNutritionFormGroup());

			newFG.patchValue(row);

			patientOrderForm.controls.nutrition.controls.items.push(newFG);
		});

    // viewData?.custom?.forEach(row => {
		// 	const newFG = fb.group(new PatientOrderCustomForm());

		// 	newFG.patchValue(PatientOrderCustomFormGroupModel.mapFromViewModel(row));

		// 	patientOrderForm.controls.custom.controls.items.push(newFG);
		// });

		return patientOrderForm;
	}
}
