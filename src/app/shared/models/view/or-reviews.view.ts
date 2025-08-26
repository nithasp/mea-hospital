import { uniqBy } from "lodash";

import { formatLocalDateTime, formatUTCDateAndTimeToLocal, parseDate } from "@shared/functions/date.functions";

import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";
import { IEnumData } from "../interfaces/http/IEnumData";
import {
	ORAnesthetist,
	ORAnesType,
	ORCoSurgeon,
	OROtherDiagnosis,
	ORPreAdmissionDiagnosis,
	ORPrincipalDiagnosis,
	ORSurgeryCategory
} from "../interfaces/http/IORRequest";
import { IORReviews } from "../interfaces/http/IORReviews";
import { IOrRoom } from "../interfaces/http/IOrRoom";
import { OpdOrRequestModuleEnum } from "@shared/enums/opd-or-request-module.enum";
import { OpdOrRequestOperationEnum } from "@shared/enums/opd-or-request-operation.enum";
import { DATE_PAYLOAD_FORMAT, DATETIME_DISPLAY_FORMAT, DAYJS_DATE_FORMAT } from "@shared/constants/date-time";

export interface IOrImageObj {
	file_name: string;
	file_path: string;
	module: OpdOrRequestModuleEnum;
	original_file_name: string;
	parent_id: number;
	id: number;
	thumbnail_file_name: string;
	thumbnail_path: string;
	type: OpdOrRequestOperationEnum;
}

export class ORReviewsViewModel extends ConcurrencyRequestV2 {
	or_request_type: IEnumData;
	operation: string;
	surgery_category: ORSurgeryCategory;
	surgery_subcategory: ORSurgeryCategory;
	priority_status: IEnumData;
	or_request_status: string;
	or_apt_status: string;
	preferred_date: string;
	requested_date?: string;
	preferred_time: string;
	approx_duration: string;
	patient_name: string;
	patient_uuid: string;
	patient_id: string;
	hospital_uuid: string;
	hospital_name: string;
	building_uuid: string;
	building_name: string;
	room_ids: IOrRoom[];
	schedule_status: { enum_type: string; id: number; is_active: number; name: string; sequence: number };
	department_name: string;
	department_uuid: string;
	nurse_station_name: string;
	nurse_station_id: string;
	surgeon_name: string;
	surgeon_uuid: string;
	surgeon_organization_id: string;
	co_surgeons: ORCoSurgeon[];
	anes_type: ORAnesType[];
	anesthetists: ORAnesthetist[];
	consent_form: string;
	principal_diagnosis: ORPrincipalDiagnosis;
	pre_admission_diagnosis: ORPreAdmissionDiagnosis;
	other_diagnosis: OROtherDiagnosis;
	pre_op_problem: string;
	pre_op_care_note: string;
	patient_type: string;
	appointment_type: number;
	appointment_department_name: string;
	appointment_hospital_name: string;
	appointment_hospital_uuid: string;
	appointment_department_uuid: string;
	appointment_nurse_station: string;
	appointment_doctor_name: string;
	appointment_doctor_organization_id: string;
	appointment_doctor_uuid: string;
	speciality: string;
	appointment_date: string;
	appointment_time: string;
	station_contact_number: string;
	appointment_source: string;
	lead_source: number;
	appointment_note: string;
	visit_id: string;
	visit_uuid: string;
	visit_no: string;
	cancel_request_note: string;
	co_surgeon_list: ORCoSurgeon[];
	anes_type_list: ORAnesType[];
	anesthetist_list: ORAnesthetist[];

	admission_number: string | null;
	admission_id: number | null;
	payment_type: string | null;

	images_obj: Array<IOrImageObj> | null;

	static mapFromHttpModel(httpData: IORReviews): ORReviewsViewModel {
		const viewData = new ORReviewsViewModel();
		viewData.id = httpData.id;
		viewData.is_active = httpData.is_active;
		viewData.created_at = httpData?.created_at ? formatLocalDateTime(httpData?.created_at, "DD-MM-YYYY hh:mm a") : "";
		viewData.created_by = httpData.created_by;
		viewData.created_by_name = httpData.created_by_name;
		viewData.requested_date = httpData?.created_at
			? formatLocalDateTime(httpData?.created_at, "DD-MM-YYYY hh:mm a")
			: "";
		viewData.updated_at = httpData?.updated_at ? formatLocalDateTime(httpData?.updated_at, DATETIME_DISPLAY_FORMAT) : "";
		viewData.updated_by = httpData.updated_by;
		viewData.updated_by_name = httpData.updated_by_name;

		viewData.or_request_type = httpData.or_request_type;
		viewData.operation = httpData.operation;
		viewData.surgery_category = httpData.surgery_category ?? {};
		viewData.surgery_subcategory = httpData.surgery_subcategory ?? {};
		viewData.priority_status = httpData.priority_status ?? {};
    viewData.preferred_date = formatUTCDateAndTimeToLocal(parseDate(httpData.preferred_date,DAYJS_DATE_FORMAT),httpData.preferred_time)[0]
		viewData.preferred_time = formatUTCDateAndTimeToLocal(parseDate(httpData.preferred_date,DAYJS_DATE_FORMAT,DATE_PAYLOAD_FORMAT),httpData.preferred_time)[1]
	
	  viewData.approx_duration = httpData.approx_duration;

		viewData.patient_name = httpData.patient_name;
		viewData.patient_uuid = httpData.patient_uuid;
		viewData.patient_id = httpData.patient_id;
		viewData.hospital_uuid = httpData.hospital_uuid;
		viewData.hospital_name = httpData.hospital_name;
		viewData.building_uuid = httpData.building_uuid;
		viewData.building_name = httpData.building_name;
		viewData.room_ids = httpData.room_ids;
		viewData.schedule_status = httpData.schedule_status ?? {};
		viewData.patient_type = httpData.patient_type;
		viewData.appointment_type = httpData.appointment_type;
		viewData.appointment_department_name = httpData.appointment_department_name;
		viewData.appointment_hospital_name = httpData.appointment_hospital_name;
		viewData.appointment_hospital_uuid = httpData.appointment_hospital_uuid;
		viewData.appointment_department_uuid = httpData.appointment_department_uuid;
		viewData.appointment_nurse_station = httpData.appointment_nurse_station;
		viewData.appointment_doctor_name = httpData.appointment_doctor_name;
		viewData.appointment_doctor_organization_id = httpData.appointment_doctor_organization_id;
		viewData.appointment_doctor_uuid = httpData.appointment_doctor_uuid;
		viewData.speciality = httpData.speciality;
		viewData.appointment_date = httpData.appointment_date;
		viewData.appointment_time = httpData.appointment_time;
		viewData.station_contact_number = httpData.station_contact_number;
		viewData.appointment_source = httpData.appointment_source;
		viewData.lead_source = httpData.lead_source;
		viewData.appointment_note = httpData.appointment_note;
		viewData.visit_id = httpData.visit_id;
		viewData.visit_uuid = httpData.visit_uuid;
		viewData.visit_no = httpData.visit_no;
		viewData.consent_form = httpData.consent_form;

		viewData.department_uuid = httpData.department_uuid;
		viewData.department_name = httpData.department_name;
		viewData.nurse_station_id = httpData.nurse_station_id;
		viewData.nurse_station_name = httpData.nurse_station_name;
		viewData.surgeon_uuid = httpData.surgeon_uuid;
		viewData.surgeon_name = httpData.surgeon_name;
		viewData.co_surgeons = httpData.co_surgeons ?? [];
		viewData.anesthetists = httpData.anesthetists ?? [];
		viewData.principal_diagnosis = httpData.principal_diagnosis ?? {};
		viewData.pre_admission_diagnosis = httpData.pre_admission_diagnosis ?? {};
		viewData.other_diagnosis = httpData.other_diagnosis ?? {};
		viewData.pre_op_problem = httpData.pre_op_problem;
		viewData.pre_op_care_note = httpData.pre_op_care_note;

		viewData.co_surgeon_list = httpData.co_surgeons ?? [];
		viewData.anesthetist_list = httpData.anesthetists ?? [];
		viewData.or_request_status = httpData.or_request_status ?? {};
		viewData.or_apt_status = httpData.or_apt_status;
		viewData.cancel_request_note = httpData.cancel_request_note;

		if (httpData?.anes_type?.length) {
			viewData.anes_type = uniqBy(httpData.anes_type, item => item.anes_type.id);
			viewData.anes_type_list = uniqBy(httpData.anes_type, item => item.anes_type.id);
		} else {
			viewData.anes_type = [];
			viewData.anes_type_list = [];
		}

		viewData.admission_number = httpData.admission_number;
		viewData.admission_id = httpData.admission_id;
		viewData.payment_type = httpData.payment_type;

		viewData.images_obj =
			httpData.images_obj?.map(element => {
				const imageObj: IOrImageObj = {
					file_name: element.file_name,
					file_path: element.file_path,
					module: element.module,
					original_file_name: element.original_file_name,
					parent_id: element.parent_id,
					id: element.id,
					thumbnail_file_name: element.thumbnail_file_name,
					thumbnail_path: element.thumbnail_path,
					type: element.type
				};

				return imageObj;
			}) ?? null;

		return viewData;
	}
}
