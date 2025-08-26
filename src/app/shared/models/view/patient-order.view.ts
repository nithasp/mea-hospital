import { convertToLocal, formatLocalDateTime, formatTime, parseAndFormatOrderDate } from "@shared/functions/date.functions";

import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";
import { IPatientOrder } from "../interfaces/http/IPatientOrder";
import { IPatientOrderLab } from "../interfaces/http/IPatientOrderLab";
import { IPatientOrderProcedure } from "../interfaces/http/IPatientOrderProcedure";
import { IPatientOrderRadiology } from "../interfaces/http/IPatientOrderRadiology";
import { IPatientOrderSupply } from "../interfaces/http/IPatientOrderSupply";
import { PatientOrderMedicationViewModel } from "./patient-order-medication.view";
import { PatientOrderNutritionViewModel } from "./patient-order-nutrition.view";
import { PatientOrderRadiologyViewModel } from "./patient-order-radiology.view";
import { PatientOrderLabViewModel } from "./patient-order-lab.view";
import { PatientOrderSupplyViewModel } from "./patient-order-supply.view";
import { IPatientOrderCustomFormInterface, PatientOrderCustomFormGroupModel } from "../forms/patient-order-custom.form";
import moment from "moment";
import { DATETIME_DISPLAY_FORMAT } from "@shared/constants/date-time";
import { PatientActiveMedicalPackageViewModel } from "./patient-active-medical-package.view";

export class PatientOrderViewModel extends ConcurrencyRequestV2 {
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
  patient_name?: string;
  doctor_name?: string;
  orderType?: string;
  onbehalf_doctor?: string;

	radiology: PatientOrderRadiologyViewModel[];
	lab: PatientOrderLabViewModel[];
	procedure: IPatientOrderProcedure[];
	supply: IPatientOrderSupply[];
	medication: PatientOrderMedicationViewModel[];
	nutrition: PatientOrderNutritionViewModel[];
  // customs:IPatientOrderCustomForm [];
  customs: IPatientOrderCustomFormInterface[];
	is_admission_order? : number;
  parent_order_date: string | null;
  patient_medical_package: PatientActiveMedicalPackageViewModel | null;

	static mapFromHttpModel(httpData: IPatientOrder): PatientOrderViewModel {
		const viewData = new PatientOrderViewModel();

      viewData.is_active = httpData.is_active;
		viewData.created_at = httpData?.created_at ? formatLocalDateTime(httpData?.created_at, DATETIME_DISPLAY_FORMAT) : "";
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
    viewData.order_date = httpData.order_date 
    ? parseAndFormatOrderDate(httpData.order_date, "DD-MM-YYYY, HH:mm")
    : "";
		viewData.organization_uuid = httpData.organization_uuid;
		viewData.hospital_uuid = httpData.hospital_uuid;
		viewData.is_admission_order = httpData?.is_admission_order;
    viewData.radiology = httpData?.radiology
			? httpData.radiology.map(row => PatientOrderRadiologyViewModel.mapFromHttpModel(row))
			: [];
    viewData.lab = httpData?.lab
    ? httpData.lab.map(row => PatientOrderLabViewModel.mapFromHttpModel(row))
    : [];
		viewData.procedure = httpData.service;
		viewData.supply = httpData.supply;
		// viewData.supply = httpData?.supply
		// ? httpData.supply.map(row => PatientOrderSupplyViewModel.mapFromHttpModel(row))
		// : [];
		viewData.orderType = httpData.orderType;
		viewData.medication = httpData?.medication
			? httpData.medication.map(row => PatientOrderMedicationViewModel.mapFromHttpModel(row))
			: [];
		viewData.nutrition = httpData?.nutrition
			? httpData.nutrition.map(row => PatientOrderNutritionViewModel.mapFromHttpModel(row))
			: [];
    viewData.customs=httpData?.customs;
    viewData.patient_name = httpData?.patient_name,
    viewData.doctor_name = httpData?.patient_admission?.doctor_name
    viewData.parent_order_date = httpData.parent_order_date ? parseAndFormatOrderDate(httpData?.parent_order_date, "DD-MM-YYYY, HH:mm") : null;
    viewData.patient_medical_package = httpData.patient_medical_package ? PatientActiveMedicalPackageViewModel.mapFromHttpModel(httpData.patient_medical_package) : null;
		return viewData;
  }
}
		