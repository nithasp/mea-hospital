import { concatDateTime, formatLocalDate, parseDate } from "@shared/functions/date.functions";

import { ConsultationDetails, IPatientManagementConsultsRecord } from "../interfaces/http/IPatientManagementConsults";
import { TIME_PAYLOAD_FORMAT } from "@shared/constants/date-time";

export class PatientManagementConsultsRecordViewModel {
	patient_admission_ids?: number;
	date: string;
	doctor_name: string;
	doctor_uuid: string;
	department_name: string;
	department_uuid: string;
	station_name: string;
	station_uuid: string;
	request_by: string;
	request_by_uuid: string;
	consults_to: string;
	consults_type: string;
	status: ConsultationDetails;
	consult_physical_therapist: string | boolean;
	consult_physical_therapist_reason: string | null;
	severity_status: ConsultationDetails;
	primary_consult_note: any;
	other_consult_note: any;
	ward_name: string;

	static mapFromHttpModel(httpData: IPatientManagementConsultsRecord): PatientManagementConsultsRecordViewModel {
		const viewData = new PatientManagementConsultsRecordViewModel();
    const formattedDateTime=httpData.start_date && httpData.start_time ? concatDateTime(httpData.start_date,httpData.start_time):"";
    const formattedTime=formatLocalDate(formattedDateTime,TIME_PAYLOAD_FORMAT);
    const formattedDate=parseDate(`${httpData.start_date}`,"YYYY-MM-DD","YYYY-MM-DD")
    const formattedStartTime=concatDateTime(formattedDate,formattedTime) ;

    viewData.date =parseDate(
      `${formattedStartTime}`,
      "YYYY-MM-DD HH:mm",
      "DD-MM-YYYY HH:mm"
    );

		if (httpData.id) {
			viewData.patient_admission_ids = httpData.id;
		}

		viewData.doctor_name = httpData.doctor_name;
		viewData.doctor_uuid = httpData.doctor_uuid;
		viewData.department_name = httpData.department_name;
		viewData.department_uuid = httpData.department_uuid;
		viewData.station_name = httpData.station_name;
		viewData.station_uuid = httpData.station_uuid;
		viewData.request_by = httpData.created_by_name;
		viewData.request_by_uuid = httpData.created_by;
		viewData.consults_to = httpData.consultation_to?.name;
		viewData.consults_type = httpData.consultation_type?.name;
		viewData.status = httpData.consultation_status;
		viewData.consult_physical_therapist = httpData.consult_physical_therapist;
		viewData.consult_physical_therapist_reason = httpData.consult_physical_therapist_reason;
		viewData.severity_status = httpData.patient_admission_id.severity_status;
		viewData.primary_consult_note = httpData.primary_consult_note;
		viewData.other_consult_note = httpData.other_consult_note;

		// if (httpData.ipd_patient_visit) {
		// 	const wardInfo = httpData.ipd_patient_visit.patient_admission_id.ward_infos.find(
		// 		(ward: { id: any }) => ward.id === httpData.ipd_patient_visit.admission_no
		// 	);
		// 	viewData.ward_name = wardInfo ? wardInfo.ward.ward_name : "";
		// }

		if (httpData.patient_admission_id) {
			viewData.ward_name = httpData.patient_admission_id?.booked_beds[0]?.bed_info.room_info?.ward?.ward_name || "";
		}

		return viewData;
	}
}
