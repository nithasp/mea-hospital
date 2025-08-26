import { FormBuilder, FormControl, FormGroup, Validators } from "@angular/forms";

import { PatientOrderViewModel } from "../view/patient-order.view";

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
import {
	IPatientOrderNutritionInterface,
	PatientOrderNutritionForm,
	PatientOrderNutritionFormGroup,
	PatientOrderNutritionFormGroupModel,
	PatientOrderNutritionFormModel
} from "./patient-order-nutrition.form";
import {
	IPatientOrderCustomFormInterface,
	PatientOrderCustomForm,
	PatientOrderCustomFormGroupModel,
	PatientOrderCustomFormModel,
	PatientOrderCustomOrderForm
} from "./patient-order-custom.form";
import { formatTime, parseDate } from "@shared/functions";
import { DAYJS_DATE_FORMAT, DATE_PAYLOAD_FORMAT, TIME_RESPONSE_FORMAT } from "@shared/constants/date-time";
import { PatientOrderTpeEnum } from "@shared/enums/patient-order-type.enum";
import { PatientActiveMedicalPackageViewModel } from "../view/patient-active-medical-package.view";
import { PatientOrderStatusEnum } from "@shared/enums/patient-order-status.enum";

interface IPatientOrderForm {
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
	order_canceled_reason?: FormControl<string | null> | string | null;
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
	orderType?: FormControl<string | null> | string | null;
	patient_medical_package?:
		| FormControl<PatientActiveMedicalPackageViewModel | null>
		| PatientActiveMedicalPackageViewModel
		| null;
}

export class PatientOrderForm implements IPatientOrderForm {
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
	order_canceled_reason? = new FormControl<string | null>(null);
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
	orderType? = new FormControl<string | null>("");
	patient_medical_package? = new FormControl<PatientActiveMedicalPackageViewModel | null>(null);
}

export class PatientOrderFormModel {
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
	order_canceled_reason?: string;
	order_date: string;
	is_active: number;
	hospital_uuid: string;
	organization_uuid: string;
	orderType?: string;
	patient_medical_package?: PatientActiveMedicalPackageViewModel | null;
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

	static mapFromViewModel(viewData: PatientOrderViewModel): PatientOrderFormModel {
		const formData = new PatientOrderFormModel();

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
		formData.orderType = viewData.orderType;
		formData.patient_medical_package = viewData.patient_medical_package;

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

		if (viewData.order_status === PatientOrderStatusEnum.CANCELLED) {
			formData.order_canceled_reason =
				viewData.radiology.at(0)?.cancel_reason ??
				viewData.lab.at(0)?.cancel_reason ??
				viewData.supply.at(0)?.cancel_reason ??
				viewData.medication.at(0)?.cancel_reason ??
				viewData.nutrition.at(0)?.cancel_reason ??
				"";
		}

		return formData;
	}

	static getMappedForm(
		viewData: PatientOrderViewModel | any,
		existingPatientOrderForm: FormGroup<PatientOrderForm> | null = null,
		orderType: keyof typeof PatientOrderTpeEnum,
		clearFormArray: boolean = true,
		isAdmission: boolean = false
	): FormGroup<PatientOrderForm> {
		const fb = new FormBuilder();

		let patientOrderForm: FormGroup<PatientOrderForm>;

		if (existingPatientOrderForm) {
			patientOrderForm = existingPatientOrderForm;
		} else {
			patientOrderForm = fb.group(new PatientOrderForm());

			const mappedData = PatientOrderFormModel.mapFromViewModel(viewData);

			patientOrderForm.patchValue(mappedData);
		}

		//NOTE - Form Array are not automatically initialized during patch, so it needs to be manually set.

		if (clearFormArray) patientOrderForm.controls.radiology.controls.items.clear();

		viewData.radiology.forEach((row: any) => {
			const newFG = fb.group(new PatientOrderRadiologyForm());

			newFG.patchValue(PatientOrderRadiologyFormModel.mapFromViewModel(row));
			if (isAdmission || orderType === PatientOrderTpeEnum.PATIENT_ORDER) {
				newFG.controls.ipd_order_type.setValue(row?.order_type);
				newFG.controls.ipd_start_date.setValue(parseDate(row?.start_date_time, DAYJS_DATE_FORMAT, DATE_PAYLOAD_FORMAT));
				newFG.controls.ipd_start_time.setValue(
					row?.start_date_time ? formatTime(row?.start_date_time.split(" ")[1], TIME_RESPONSE_FORMAT) : null
				);
				newFG.controls.ipd_end_date.setValue(parseDate(row?.end_date_time, DAYJS_DATE_FORMAT, DATE_PAYLOAD_FORMAT));
			}

			if (orderType === PatientOrderTpeEnum.PATIENT_ORDER) {
				newFG.controls.ipd_order_type.setValue(row?.order_type);
				newFG.controls.ipd_start_date.removeValidators(Validators.required);
				newFG.controls.ipd_start_date.setErrors(null);
				newFG.controls.ipd_start_time.removeValidators(Validators.required);
				newFG.controls.ipd_start_time.setErrors(null);

				newFG.updateValueAndValidity();
			}

			patientOrderForm.controls.radiology.controls.items.push(newFG);
		});

		if (clearFormArray) patientOrderForm.controls.lab.controls.items.clear();

		viewData.lab.forEach((row: any) => {
			const newFG = fb.group(new PatientOrderLabForm());

			newFG.patchValue(PatientOrderLabFormModel.mapFromViewModel(row));
			if (isAdmission || orderType === PatientOrderTpeEnum.PATIENT_ORDER) {
				newFG.controls.ipd_order_type.setValue(row?.order_type);
				newFG.controls.ipd_start_date.setValue(parseDate(row?.start_date_time, DAYJS_DATE_FORMAT, DATE_PAYLOAD_FORMAT));
				newFG.controls.ipd_start_time.setValue(
					row?.start_date_time ? formatTime(row?.start_date_time.split(" ")[1], TIME_RESPONSE_FORMAT) : null
				);
				newFG.controls.ipd_end_date.setValue(parseDate(row?.end_date_time, DAYJS_DATE_FORMAT, DATE_PAYLOAD_FORMAT));
			}

			if (orderType === PatientOrderTpeEnum.PATIENT_ORDER) {
				newFG.controls.ipd_order_type.setValue(row?.order_type);
				newFG.controls.ipd_start_date.removeValidators(Validators.required);
				newFG.controls.ipd_start_date.setErrors(null);
				newFG.controls.ipd_start_time.removeValidators(Validators.required);
				newFG.controls.ipd_start_time.setErrors(null);

				newFG.updateValueAndValidity();
			}

			patientOrderForm.controls.lab.controls.items.push(newFG);
		});

		if (clearFormArray) patientOrderForm.controls.procedure.controls.items.clear();

		viewData.procedure.forEach((row: any) => {
			const newFG = fb.group(new PatientOrderProcedureForm());

			newFG.patchValue(PatientOrderProcedureFormModel.mapFromViewModel(row));
			if (isAdmission || orderType === PatientOrderTpeEnum.PATIENT_ORDER) {
				newFG.controls.ipd_order_type.setValue(row?.order_type);
				newFG.controls.ipd_start_date.setValue(parseDate(row?.start_date_time, DAYJS_DATE_FORMAT, DATE_PAYLOAD_FORMAT));
				newFG.controls.ipd_start_time.setValue(
					row?.start_date_time ? formatTime(row?.start_date_time.split(" ")[1], TIME_RESPONSE_FORMAT) : null
				);
				newFG.controls.ipd_end_date.setValue(parseDate(row?.end_date_time, DAYJS_DATE_FORMAT, DATE_PAYLOAD_FORMAT));
			}

			if (orderType === PatientOrderTpeEnum.PATIENT_ORDER) {
				newFG.controls.ipd_order_type.setValue(row?.order_type);
				newFG.controls.ipd_start_date.removeValidators(Validators.required);
				newFG.controls.ipd_start_date.setErrors(null);
				newFG.controls.ipd_start_time.removeValidators(Validators.required);
				newFG.controls.ipd_start_time.setErrors(null);

				newFG.updateValueAndValidity();
			}

			row?.service_id?.diagnosis_obj?.forEach((obj: any) => {
				const newDfg = fb.group(new DiagnosisForm());
				newDfg.patchValue(DiagnosisFormModel.mapFromViewModel(obj));
				newFG.controls.diagnosis_obj.push(newDfg);
			});

			patientOrderForm.controls.procedure.controls.items.push(newFG);
		});

		if (clearFormArray) patientOrderForm.controls.supply.controls.items.clear();

		viewData.supply.forEach((row: any) => {
			const newFG = fb.group(new PatientOrderSupplyForm());

			newFG.patchValue(PatientOrderSupplyFormModel.mapFromViewModel(row));
			if (isAdmission || orderType === PatientOrderTpeEnum.PATIENT_ORDER) {
				newFG.controls.ipd_order_type.setValue(row?.order_type);
				newFG.controls.ipd_start_date.setValue(parseDate(row?.start_date_time, DAYJS_DATE_FORMAT, DATE_PAYLOAD_FORMAT));
				newFG.controls.ipd_start_time.setValue(
					row?.start_date_time ? formatTime(row?.start_date_time.split(" ")[1], TIME_RESPONSE_FORMAT) : null
				);
				newFG.controls.ipd_end_date.setValue(parseDate(row?.end_date_time, DAYJS_DATE_FORMAT, DATE_PAYLOAD_FORMAT));
			}

			if (orderType === PatientOrderTpeEnum.PATIENT_ORDER) {
				newFG.controls.ipd_order_type.setValue(row?.order_type);
				newFG.controls.ipd_start_date.removeValidators(Validators.required);
				newFG.controls.ipd_start_date.setErrors(null);
				newFG.controls.ipd_start_time.removeValidators(Validators.required);
				newFG.controls.ipd_start_time.setErrors(null);

				newFG.updateValueAndValidity();
			}

			patientOrderForm.controls.supply.controls.items.push(newFG);
		});

		if (clearFormArray) patientOrderForm.controls.medication.controls.items.clear();

		viewData.medication.forEach((row: any) => {
			const newFG = fb.group(new PatientOrderMedicationForm());

			newFG.patchValue(PatientOrderMedicationFormModel.mapFromViewModel(row));

			(row.prescription_item ?? []).forEach((prescription_item: any) => {
				const newPrescriptionFG = fb.group(new MedicationPrescriptionForm());

				newPrescriptionFG.patchValue(
					MedicationPrescriptionFormModel.mapFromViewModel(
						prescription_item,
						row.patient_medical_package_items?.order_quantity
					)
				);

				prescription_item.conditions?.forEach((condition: any) => {
					const newConditionItem = fb.group(new PrescriptionConditionForm());

					newConditionItem.patchValue(PrescriptionConditionFormModel.mapFromViewModel(condition));

					newPrescriptionFG.controls.conditions.push(newConditionItem);
				});

				if (isAdmission || orderType === PatientOrderTpeEnum.PATIENT_ORDER) {
					newFG.controls.ipd_order_type.setValue(row?.ipd_order_type);
					newFG.controls.ipd_start_date.setValue(
						parseDate(row?.start_date_time, DAYJS_DATE_FORMAT, DATE_PAYLOAD_FORMAT)
					);
					newFG.controls.ipd_start_time.setValue(
						row?.start_date_time ? formatTime(row?.start_date_time.split(" ")[1], TIME_RESPONSE_FORMAT) : null
					);
					newFG.controls.ipd_end_date.setValue(parseDate(row?.end_date_time, DAYJS_DATE_FORMAT, DATE_PAYLOAD_FORMAT));
				}

				if (orderType === PatientOrderTpeEnum.PATIENT_ORDER) {
					newFG.controls.ipd_start_date.removeValidators(Validators.required);
					newFG.controls.ipd_start_date.setErrors(null);
					newFG.controls.ipd_start_time.removeValidators(Validators.required);
					newFG.controls.ipd_start_time.setErrors(null);

					newFG.updateValueAndValidity();
				}

				newFG.controls.prescription_item.push(newPrescriptionFG);
			});

			patientOrderForm.controls.medication.controls.items.push(newFG);
		});

		if (clearFormArray) patientOrderForm.controls.nutrition.controls.items.clear();

		viewData?.nutrition?.forEach((row: any) => {
			const newFG = fb.group(new PatientOrderNutritionFormGroup());

			newFG.patchValue(PatientOrderNutritionFormGroupModel.mapFromViewModel(row));
			if (isAdmission) {
				newFG.controls.ipd_order_type.setValue(row?.order_type);
				newFG.controls.ipd_start_date.setValue(parseDate(row?.start_date_time, DAYJS_DATE_FORMAT, DATE_PAYLOAD_FORMAT));
				newFG.controls.ipd_start_time.setValue(
					row?.start_date_time ? formatTime(row?.start_date_time.split(" ")[1], TIME_RESPONSE_FORMAT) : null
				);
				newFG.controls.ipd_end_date.setValue(parseDate(row?.end_date_time, DAYJS_DATE_FORMAT, DATE_PAYLOAD_FORMAT));
			}

			if (orderType === PatientOrderTpeEnum.PATIENT_ORDER) {
				newFG.controls.ipd_start_date.removeValidators(Validators.required);
				newFG.controls.ipd_start_date.setErrors(null);
				newFG.controls.ipd_start_time.removeValidators(Validators.required);
				newFG.controls.ipd_start_time.setErrors(null);

				newFG.updateValueAndValidity();
			}

			patientOrderForm.controls.nutrition.controls.items.push(newFG);
		});

		if (isAdmission) {
			viewData?.custom?.forEach((row: any) => {
				const newFG = fb.group(new PatientOrderCustomForm());

				newFG.patchValue(PatientOrderCustomFormGroupModel.mapFromViewModel(row));
				newFG.controls.request.setValue(row?.special_request);
				newFG.controls.order_type.setValue(row?.order_type);
				newFG.controls.start_date.setValue(parseDate(row?.start_date_time, DAYJS_DATE_FORMAT, DATE_PAYLOAD_FORMAT));
				newFG.controls.start_time.setValue(formatTime(row?.start_date_time.split(" ")[1], TIME_RESPONSE_FORMAT));
				newFG.controls.end_date.setValue(
					row?.end_date_time ? parseDate(row?.end_date_time, DAYJS_DATE_FORMAT, DATE_PAYLOAD_FORMAT) : null
				);

				patientOrderForm.controls.custom.controls.items.push(newFG);
			});
		}

		if (orderType === PatientOrderTpeEnum.PATIENT_ORDER) {
			viewData?.customs?.forEach((row: any) => {
				const newFG = fb.group(new PatientOrderCustomForm());

				newFG.patchValue(PatientOrderCustomFormGroupModel.mapFromViewModel(row));
				newFG.controls.request.setValue(row?.special_request);
				newFG.controls.order_type.setValue(row?.order_type);
				newFG.controls.start_date.setValue(parseDate(row?.start_date_time, DAYJS_DATE_FORMAT, DATE_PAYLOAD_FORMAT));
				newFG.controls.start_time.setValue(formatTime(row?.start_date_time.split(" ")[1], TIME_RESPONSE_FORMAT));
				newFG.controls.end_date.setValue(parseDate(row?.end_date_time, DAYJS_DATE_FORMAT, DATE_PAYLOAD_FORMAT));

				newFG.controls.start_date.removeValidators(Validators.required);
				newFG.controls.start_date.setErrors(null);
				newFG.controls.start_time.removeValidators(Validators.required);
				newFG.controls.start_time.setErrors(null);

				newFG.updateValueAndValidity();

				patientOrderForm.controls.custom.controls.items.push(newFG);
			});
		}

		// viewData?.custom?.forEach(row => {
		// 	const newFG = fb.group(new PatientOrderCustomForm());

		// 	newFG.patchValue(PatientOrderCustomFormGroupModel.mapFromViewModel(row));

		// 	patientOrderForm.controls.custom.controls.items.push(newFG);
		// });

		return patientOrderForm;
	}
}
