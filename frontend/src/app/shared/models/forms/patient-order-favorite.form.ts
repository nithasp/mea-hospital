import { FormBuilder, FormControl, FormGroup, Validators } from "@angular/forms";

import { PatientOrderFavoriteViewModel } from "../view/patient-order-favorite.view";
import {
	IPatientOrderRadiologyFormInterface,
	PatientOrderRadiologyForm,
	PatientOrderRadiologyFormModel,
	PatientOrderRadiologyOrderForm,
	PatientOrderRadiologyOrderFormModel
} from "./patient-order-radiology.form";
import {
	IPatientOrderLabFormInterface,
	PatientOrderLabForm,
	PatientOrderLabFormModel,
	PatientOrderLabOrderForm,
	PatientOrderLabOrderFormModel
} from "./patient-order-lab.form";
import {
  DiagnosisForm,
	DiagnosisFormModel,
	IPatientOrderProcedureFormInterface,
	PatientOrderProcedureForm,
	PatientOrderProcedureFormModel,
	PatientOrderProcedureOrderForm
} from "./patient-order-procedure.form";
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
import { MedicationPrescriptionForm, MedicationPrescriptionFormModel } from "./patient-order-medication-prescription.form";
import { PrescriptionConditionForm, PrescriptionConditionFormModel } from "./corp-pharmacy-item.form";
import { IPatientOrderNutritionInterface, PatientOrderNutritionForm, PatientOrderNutritionFormGroup, PatientOrderNutritionFormGroupModel, PatientOrderNutritionFormModel } from "./patient-order-nutrition.form";
import { IPatientOrderCustomFormInterface, PatientOrderCustomFormModel, PatientOrderCustomOrderForm } from "./patient-order-custom.form";

interface IPatientOrderFavoriteForm {
	order_no: FormControl<number | null> | number | null;
	is_active: FormControl<number | null> | number | null;
	favorite_name: FormControl<string | null> | string | null;
	is_favorite: FormControl<boolean | null> | boolean | null;
	radiology: FormGroup<PatientOrderRadiologyOrderForm> | PatientOrderRadiologyOrderFormModel;
	lab: FormGroup<PatientOrderLabOrderForm> | PatientOrderLabOrderFormModel;
	procedure: FormGroup<PatientOrderProcedureOrderForm> | PatientOrderProcedureFormModel;
	supply: FormGroup<PatientOrderSupplyOrderForm> | PatientOrderSupplyOrderFormModel;
	medication: FormGroup<PatientOrderMedicationOrderForm> | PatientOrderMedicationOrderFormModel;
  nutrition: FormGroup<PatientOrderNutritionForm> | PatientOrderNutritionFormModel;
	custom: FormGroup<PatientOrderCustomOrderForm> | PatientOrderCustomFormModel;
	orderType?: FormControl<string | null> | string | null;
}

export class PatientOrderFavoriteForm implements IPatientOrderFavoriteForm {
	order_no = new FormControl<number | null>(null);
	is_active = new FormControl<number | null>(1);
	favorite_name = new FormControl<string | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	is_favorite = new FormControl<boolean | null>(true);
	radiology = new FormGroup<PatientOrderRadiologyOrderForm>(new PatientOrderRadiologyOrderForm());
	lab = new FormGroup<PatientOrderLabOrderForm>(new PatientOrderLabOrderForm());
	procedure = new FormGroup<PatientOrderProcedureOrderForm>(new PatientOrderProcedureOrderForm());
	supply = new FormGroup<PatientOrderSupplyOrderForm>(new PatientOrderSupplyOrderForm());
	medication = new FormGroup<PatientOrderMedicationOrderForm>(new PatientOrderMedicationOrderForm());
  nutrition = new FormGroup<PatientOrderNutritionForm>(new PatientOrderNutritionForm());
	custom = new FormGroup<PatientOrderCustomOrderForm>(new PatientOrderCustomOrderForm());
	orderType? = new FormControl<string | null>('')
}

export class PatientOrderFavoriteFormModel {
	order_no: number | null;
	is_active: number;
	favorite_name: string;
	is_favorite: boolean;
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

	static mapFromViewModel(viewData: PatientOrderFavoriteViewModel): PatientOrderFavoriteFormModel {
		const formData = new PatientOrderFavoriteFormModel();

		formData.order_no = viewData.order_no;
		formData.is_active = viewData.is_active;

		formData.favorite_name = viewData.favorite_name;
		formData.is_favorite = viewData.is_favorite;
		formData.radiology = {
			items: viewData.radiology.map(row => PatientOrderRadiologyFormModel.mapFromViewModel(row))
		};
		formData.lab = {
			items: viewData.lab.map(row => PatientOrderLabFormModel.mapFromViewModel(row))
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

  static getMappedForm(viewData: PatientOrderFavoriteViewModel) {
    const fb = new FormBuilder();

    const patientOrderFavForm = fb.group(new PatientOrderFavoriteForm());

    const mappedData = this.mapFromViewModel(viewData);
		patientOrderFavForm.patchValue(mappedData);

		//NOTE - Form Array are not automatically initialized during patch, so it needs to be manually set.

		patientOrderFavForm.controls.radiology.controls.items.clear();

		viewData.radiology.forEach(row => {
			const newFG = fb.group(new PatientOrderRadiologyForm());

			newFG.patchValue(PatientOrderRadiologyFormModel.mapFromViewModel(row));

      newFG.controls.order_item_id.setValue(null);
      newFG.controls.order_id.setValue(null);
      newFG.controls.order_item_status.setValue("");

			patientOrderFavForm.controls.radiology.controls.items.push(newFG);
		});

		patientOrderFavForm.controls.lab.controls.items.clear();

		viewData.lab.forEach(row => {
			const newFG = fb.group(new PatientOrderLabForm());

			newFG.patchValue(PatientOrderLabFormModel.mapFromViewModel(row));

      newFG.controls.order_item_id.setValue(null);
      newFG.controls.order_id.setValue(null);
      newFG.controls.order_item_status.setValue("");

			patientOrderFavForm.controls.lab.controls.items.push(newFG);
		});

		patientOrderFavForm.controls.procedure.controls.items.clear();

		viewData.procedure.forEach(row => {
      if(row?.is_dental != 1) {
        const newFG = fb.group(new PatientOrderProcedureForm());
  
        newFG.patchValue(PatientOrderProcedureFormModel.mapFromViewModel(row));
        row?.service_id?.diagnosis_obj?.forEach((obj: any) => {
          const newDfg = fb.group(new DiagnosisForm());
          newDfg.patchValue(DiagnosisFormModel.mapFromViewModel(obj));
          newFG.controls.diagnosis_obj.push(newDfg);
        });
  
        newFG.controls.order_item_id.setValue(null);
        newFG.controls.order_item_status.setValue("");
  
        patientOrderFavForm.controls.procedure.controls.items.push(newFG);
      }
		});

		patientOrderFavForm.controls.supply.controls.items.clear();

		viewData.supply.forEach(row => {
			const newFG = fb.group(new PatientOrderSupplyForm());

			newFG.patchValue(PatientOrderSupplyFormModel.mapFromViewModel(row));

      newFG.controls.order_item_id.setValue(null);
      newFG.controls.order_item_status.setValue("");

			patientOrderFavForm.controls.supply.controls.items.push(newFG);
		});

		viewData.medication.forEach(row => {
			const newFG = fb.group(new PatientOrderMedicationForm());

			newFG.patchValue(PatientOrderMedicationFormModel.mapFromViewModel(row));

      newFG.controls.order_item_id.setValue(null);
      newFG.controls.order_item_status.setValue("");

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

			patientOrderFavForm.controls.medication.controls.items.push(newFG);
		});

    patientOrderFavForm.controls.nutrition.controls.items.clear();

		viewData?.nutrition?.forEach(row => {
			const newFG = fb.group(new PatientOrderNutritionFormGroup());

			newFG.patchValue(PatientOrderNutritionFormGroupModel.mapFromViewModel(row));

      newFG.controls.order_item_id.setValue(null);
      newFG.controls.order_item_status.setValue("");

			patientOrderFavForm.controls.nutrition.controls.items.push(newFG);
		});

     // viewData?.custom?.forEach(row => {
		// 	const newFG = fb.group(new PatientOrderCustomForm());

		// 	newFG.patchValue(PatientOrderCustomFormGroupModel.mapFromViewModel(row));

		// 	patientOrderForm.controls.custom.controls.items.push(newFG);
		// });

    return patientOrderFavForm;
  }
}
