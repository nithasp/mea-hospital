import { formatLocalDateTime } from "@shared/functions/date.functions";

import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";
import { IPatientOrderLab } from "../interfaces/http/IPatientOrderLab";
import { IPatientOrderProcedure } from "../interfaces/http/IPatientOrderProcedure";
import { IPatientOrderRadiology } from "../interfaces/http/IPatientOrderRadiology";
import { IPatientOrderSupply } from "../interfaces/http/IPatientOrderSupply";
import { PatientOrderMedicationViewModel } from "./patient-order-medication.view";
import { IPreOrder } from "../interfaces/http/IPreOrder";
import { PatientOrderNutritionViewModel } from "./patient-order-nutrition.view";
import { IPatientOrderCustomFormInterface } from "../forms/patient-order-custom.form";
import { PatientActiveMedicalPackageViewModel } from "./patient-active-medical-package.view";

export class PreOrderViewModel extends ConcurrencyRequestV2 {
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
	organization_uuid: string;
	hospital_uuid: string;
	admit_order_placed?: string;

	radiology: IPatientOrderRadiology[];
	lab: IPatientOrderLab[];
	procedure: IPatientOrderProcedure[];
	supply: IPatientOrderSupply[];
	medication: PatientOrderMedicationViewModel[];
	nutrition: PatientOrderNutritionViewModel[];
	customs: IPatientOrderCustomFormInterface[];

	service?: IPatientOrderProcedure[];
	lab_item?: IPatientOrderLab[];
	radiology_item?: IPatientOrderRadiology[];
	parent_order_date: string;
	patient_medical_package: PatientActiveMedicalPackageViewModel | null;

	static mapFromHttpModel(httpData: IPreOrder): PreOrderViewModel {
		const viewData = new PreOrderViewModel();

		viewData.id = httpData.id;

		viewData.is_active = httpData.is_active;
		viewData.created_at = httpData?.created_at ? formatLocalDateTime(httpData?.created_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.created_by = httpData.created_by;
		viewData.created_by_name = httpData.created_by_name;
		viewData.updated_at = httpData?.updated_at ? formatLocalDateTime(httpData?.updated_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.updated_by = httpData.updated_by;
		viewData.updated_by_name = httpData.updated_by_name;
		viewData.order_no = httpData.order_no;
		viewData.patient_id = httpData.patient_id;
		viewData.patient_uuid = httpData.patient_uuid;
		viewData.doctor_id = httpData.doctor_id;
		viewData.doctor_uuid = httpData.doctor_uuid;
		viewData.visit_id = httpData.visit_id;
		viewData.visit_uuid = httpData.visit_uuid;
		viewData.department_id = httpData.department_id;
		viewData.department_uuid = httpData.department_uuid;
		viewData.patient_type = httpData.patient_type;
		viewData.order_status = httpData.order_status;
		viewData.order_date = httpData.order_date;
		viewData.organization_uuid = httpData.organization_uuid;
		viewData.hospital_uuid = httpData.hospital_uuid;
		viewData.admit_order_placed = httpData.admit_order_placed;
		viewData.radiology = httpData.radiology_item;
		viewData.lab = httpData.lab_item;
		viewData.procedure = httpData.service;
		viewData.supply = httpData.supply;
		viewData.medication = httpData?.medication
			? httpData.medication.map(row => PatientOrderMedicationViewModel.mapFromHttpModel(row))
			: [];
		viewData.radiology_item = httpData.radiology_item;
		viewData.lab_item = httpData.lab_item;
		viewData.service = httpData.service;
		viewData.nutrition = httpData?.nutrition
			? httpData.nutrition.map(row => PatientOrderNutritionViewModel.mapFromHttpModel(row))
			: [];
		viewData.customs = httpData.customs;
    viewData.patient_medical_package = null;

		return viewData;
	}
}
