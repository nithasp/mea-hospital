import { formatLocalDateTime } from "@shared/functions";
import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";
import { IAppointmentManagementBulkUpload } from "../interfaces/http/IAppointmentManagementBulkUpload";
import { IPatient } from "../interfaces/http/IPatient";

interface IAppointmentManagementBulkUploadCustom extends IAppointmentManagementBulkUpload {
	patientDetailsFromPhp?: IPatient;
}
export class AppointmentManagementBulkUploadViewModel extends ConcurrencyRequestV2 {
	uploadId: number | null;
	patientId: string | null;
	patientName: string | null;
	patientUuid: string | null;
	appointmentDate: string | null;
	appointmentTime: string | null;
	appointmentType: string | null;
	appointmentStatus: string | null;
	hospitalName: string | null;
	hospitalUuid: string | null;
	organizationUuid: string | null;
	departmentName: string | null;
	departmentUuid: string | null;
	stationName: string | null;
	stationUuid: string | null;
	staffId: string | null;
	staffUuid: string | null;
	staffName: string | null;
	appointmentNote: string | null;
	errors: string | null;
	patientDetailsFromPhp: IPatient | undefined;

	static mapFromHttpModel(httpData: IAppointmentManagementBulkUploadCustom): AppointmentManagementBulkUploadViewModel {
		const viewData: AppointmentManagementBulkUploadViewModel = new AppointmentManagementBulkUploadViewModel();

		viewData.id = httpData.id;
		viewData.is_active = httpData.is_active;
		viewData.created_at = httpData.created_at ? formatLocalDateTime(httpData.created_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.created_by = httpData.created_by;
		viewData.created_by_name = httpData.created_by_name;
		viewData.updated_at = httpData.updated_at ? formatLocalDateTime(httpData.updated_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.updated_by = httpData.updated_by;
		viewData.updated_by_name = httpData.updated_by_name;

		viewData.uploadId = httpData.upload_id;
		viewData.patientId = httpData.patient_id;
		viewData.patientName = httpData.patient_name;
		viewData.patientUuid = httpData.patient_uuid;
		viewData.appointmentDate = httpData.appointment_date;
		viewData.appointmentTime = httpData.appointment_time;
		viewData.appointmentType = httpData.appointment_type;
		viewData.appointmentStatus = httpData.appointmen_status;
		viewData.hospitalName = httpData.hospital_name;
		viewData.hospitalUuid = httpData.hospital_uuid;
		viewData.organizationUuid = httpData.organization_uuid;
		viewData.departmentName = httpData.department_name;
		viewData.departmentUuid = httpData.department_uuid;
		viewData.stationName = httpData.nurse_station_name;
		viewData.stationUuid = httpData.nurse_station_uuid;
		viewData.staffId = httpData.staff_id;
		viewData.staffUuid = httpData.staff_uuid;
		viewData.staffName = httpData.staff_name;
		viewData.appointmentNote = httpData.appointment_note;
		viewData.errors = httpData.errors;
		viewData.patientDetailsFromPhp = httpData.patientDetailsFromPhp;
		viewData.status = httpData.status;
		viewData.reason = httpData.reason;

		return viewData;
	}
}
