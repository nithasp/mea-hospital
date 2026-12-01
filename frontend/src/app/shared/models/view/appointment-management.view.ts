import { DAYJS_DATE_FORMAT } from "@shared/constants/date-time";
import { convertToLocal, formatDateTime, formatLocalDateTime, getDateDiff, parseAndFormatOrderDate, parseDate } from "@shared/functions";

import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";
import { IAppointmentManagement } from "../interfaces/http/IAppointmentManagement";
import { IEnumData } from "../interfaces/http/IEnumData";
import { IPatient } from "../interfaces/http/IPatient";
import { DiagnosisViewModel } from "./examination-note.view";
import { IRoomV2 } from "../interfaces/IRoomV2";

interface IAppointmentManagementCustom extends IAppointmentManagement {
	patientDetailsFromPhp?: IPatient;
}

export interface SchedulePlanDetail extends ConcurrencyRequestV2 {
	start_time: string | null;
	end_time: string | null;
	service_day: string | null;
	service_date: string | null;
	allowed_patients: any | null;
	allow_over_book: any | null;
	slot_duration: string | null;
	note: string | null;
	schedule_master_id: number | null;
	is_holiday: number | null;
	duty_type: IEnumData | null;
	booked_patient: any | null;
	summary_count: any | null;
	schedule_master_obj: any | null;
}

export class AppointmentManagementViewModel extends ConcurrencyRequestV2 {
	appointmentType: IEnumData | null;
	appointmentDateTime: string | null;
	appointmentStatus: {
		name: string | null;
	};
	patientName: string | null;
	patientLocalName: string | null;
	organizationUuid: string | null;
	firstName: string | null;
	middleName: string | null;
	lastName: string | null;
	titleId: number | null;
	titleName: string | null;
	profilePicture: string | null;
	patientId: number | null;
	temp_hn: string | null;
	patientUuid: string | null;
	contactNumber: string | null;
	phoneNumberCountryCode: string | null;
	appointmentNote: string | null;
	employeeId: string | null;
	visitDateTime: string | null;
	vnAn: number | null;
	visitType: string | null;
	visitUuid: string | null;
	visitId: number | null;
	citizenIdAndPassport: string | null;
	nonThaiIdCard: string | null;
	age: number | null;
	dateOfBirth: string | null;
	preOrder: any | null;
	scheduledBy: any | null;
	payorType: string[] | null;
	payorPlan: string[] | null;
	outstandingPayment: string | null;
	isConcealPatient: boolean | null;
	isConfirmed: number | null;
	hospitalUuid: string | null;
	hospitalName: string | null;
	departmentUuid: string | null;
	departmentName: string | null;
	stationUuid: string | null;
	stationName: string | null;
	stationContactNumber: string | null;
  room: string | null;
	doctorUuid: string | null;
	doctorName: string | null;
	appointmentDate: string | null;
	appointmentStartTime: string | null;
	appointmentEndTime: string | null;
	registrationStatusId: number | null;
	registrationStatusName: string | null;
	gender: string | null;
	personDetailUuid: string | null;
	appointmentSource: number | null;
	cancelReason: string | null;
	rescheduledNote: string | null;
	confirmedDateTime: string | null;
	scheduleDoctorId: number | null;
	scheduleStationId: number | null;
	passport_id: string;
  diagnosis_list?: DiagnosisViewModel[];
	lab_total_count: number | null;
	lab_completed_count: number | null;
	radiology_total_count: number | null;
	radiology_completed_count: number | null;
  requested_date: string;
	room_details: IRoomV2 | null;

	static mapFromHttpModel(httpData: IAppointmentManagementCustom): AppointmentManagementViewModel {
		const viewData = new AppointmentManagementViewModel();

		viewData.id = httpData.id;
		viewData.is_active = httpData.is_active;
    viewData.created_at=httpData.created_at ? formatLocalDateTime(httpData.created_at, "DD-MM-YYYY hh:mm a") : "";
		viewData.created_by = httpData.created_by;
		viewData.created_by_name = httpData.created_by_name;
		viewData.updated_at = httpData.updated_at ? formatLocalDateTime(httpData.updated_at, "DD-MM-YYYY hh:mm a") : "";
		viewData.updated_by = httpData.updated_by;
		viewData.updated_by_name = httpData.updated_by_name;

		viewData.appointmentType = httpData.appointment_type;
		viewData.appointmentDateTime = httpData.appointment_date
			? `${httpData.appointment_date} ${httpData.appointment_start_time ?? ""}`
			: null;
		viewData.appointmentStatus = {
			name: httpData.appointment_status ? httpData.appointment_status.name : null
		};

		viewData.patientName = httpData.patient_details?.person_detail?.person_full_name ?? httpData.patient_name;
		viewData.patientLocalName = httpData?.patient_details?.person_detail?.translation_detail?.person_full_name ?? null;
		viewData.organizationUuid = httpData.organization_uuid;
		viewData.firstName = httpData.patientDetailsFromPhp?.patientPersonDetail?.firstName ?? null;
		viewData.middleName = httpData.patientDetailsFromPhp?.patientPersonDetail?.middleName ?? null;
		viewData.lastName = httpData.patientDetailsFromPhp?.patientPersonDetail?.lastName ?? null;
		viewData.titleId = httpData.patientDetailsFromPhp?.patientPersonDetail?.personTitle?.idInt ?? null;
		viewData.titleName = httpData.patientDetailsFromPhp?.patientPersonDetail?.personTitle?.label ?? null;
		viewData.patientUuid = httpData.patient_details?.id_ulid;
		viewData.profilePicture = httpData.patientDetailsFromPhp?.patientPersonDetail?.profilePicPath ?? null;
		viewData.patientId = +httpData.patient_details?.id!;
		viewData.temp_hn = httpData?.temp_hn!;

		const priorityContact = httpData.patient_details?.person_detail?.person_contact_details?.find(
			(detail: any) => detail.is_priority_contact
		);
		if (priorityContact) {
			viewData.contactNumber = priorityContact.phone_num;
		} else {
			// viewData.contactNumber = httpData?.person_contact_number ?? null;
			const contactDetails = httpData.patient_details?.person_detail?.person_contact_details;
			const phoneContact = contactDetails?.find((detail: any) => detail.phone_num);
			viewData.contactNumber = phoneContact ? phoneContact.phone_num : httpData?.person_contact_number ?? null;
		}
		viewData.phoneNumberCountryCode = httpData?.person_contact_number_country_code ?? null;
		viewData.appointmentNote = httpData.appointment_note;
		viewData.employeeId =
			httpData.patient_details?.employee_id?.toString() ?? httpData.patientDetailsFromPhp?.employeeId ?? null;
		viewData.visitDateTime = httpData.tbl_patient_appointment?.actual_start_datetime
			? formatLocalDateTime(
					parseDate(httpData.tbl_patient_appointment?.actual_start_datetime, "DD-MM-YYYY hh:mm a"),
					"DD-MM-YYYY hh:mm"
			  )
			: null;
		viewData.vnAn = httpData.visit_number ?? httpData.admission_number ?? null;
		viewData.visitType = httpData.appointment_type?.name;
		viewData.visitUuid = httpData.visit_uuid;
		viewData.visitId = httpData.visit_number;
		viewData.citizenIdAndPassport =
			httpData.citizen_id ?? httpData.patientDetailsFromPhp?.patientPersonDetail?.citizenId ?? null;
		// viewData.nonThaiIdCard = httpData.passport_id ?? httpData.patientDetailsFromPhp?.patientPersonDetail?.nonThaiId ?? null;
		viewData.nonThaiIdCard =
			httpData.passport_id ?? httpData.patientDetailsFromPhp?.patientPersonDetail?.nonThaiId ?? null;
		viewData.dateOfBirth = httpData.patient_details?.person_detail.dob ?? null;
		viewData.age = viewData.dateOfBirth ? getDateDiff(viewData.dateOfBirth, DAYJS_DATE_FORMAT).year : null;
		viewData.scheduledBy = httpData.scheduled_by_name ?? null;
		viewData.preOrder = httpData?.pre_order?.order_no;
		viewData.payorType =
			httpData?.tbl_patient_appointment?.tbl_patientpaymentmethods.map(element => element.payment_method_short_code) ??
			null;
		viewData.payorPlan =
			httpData?.tbl_patient_appointment?.tbl_patientpaymentmethods.map(element => element.payment_method_short_code) ??
			null;
		viewData.outstandingPayment = null;
		viewData.isConcealPatient = httpData.patient_details?.is_conceal_patient;
		viewData.isConfirmed = httpData.appointment_confirm_status;
		viewData.hospitalUuid = httpData.hospital_uuid;
		viewData.hospitalName = httpData.hospital_name;
		viewData.departmentUuid = httpData.department_uuid;
		viewData.departmentName = httpData.department_name;
		viewData.stationUuid = httpData.station_uuid;
		viewData.stationName = httpData.station_name;
		viewData.stationContactNumber = httpData.station_contact_number;
		viewData.room = httpData?.room_number;
		viewData.doctorUuid = httpData.doctor_uuid;
		viewData.doctorName = httpData.doctor_name;
		viewData.appointmentDate = parseDate(httpData.appointment_date, "DD-MM-YYYY");
		viewData.appointmentStartTime = httpData.appointment_start_time;
		viewData.appointmentEndTime = httpData.appointment_end_time;
		viewData.registrationStatusId = httpData.patient_registration_status?.id;
		viewData.registrationStatusName = httpData.patient_registration_status?.name;
		viewData.gender = httpData.patientDetailsFromPhp?.patientPersonDetail?.gender?.label ?? null;
		viewData.personDetailUuid = httpData.patient_details?.persondetailid_ulid;
		viewData.appointmentSource = httpData.appointment_source?.id;
		viewData.cancelReason = `${httpData.cancel_note} cancelled by ${viewData.updated_by_name}`;
		viewData.rescheduledNote = httpData.rescheduled_note;

    viewData.confirmedDateTime = httpData?.confirmed_date_time ? parseAndFormatOrderDate(httpData.confirmed_date_time!, "DD-MM-YYYY HH:mm") : "";

		viewData.scheduleDoctorId = httpData.schedule_doctor_plan_details?.id ?? null;
		viewData.scheduleStationId = httpData.scheduler_station_plan_details?.id ?? null;
    viewData.diagnosis_list = httpData?.diagnosis_list?.map(_row => DiagnosisViewModel.mapFromHttpModel(_row)) ?? [];
		viewData.lab_total_count = httpData.lab_total_count;
		viewData.lab_completed_count = httpData.lab_completed_count;
		viewData.radiology_total_count = httpData.radiology_total_count;
		viewData.radiology_completed_count = httpData.radiology_completed_count;
    viewData.requested_date =httpData.appointment_date? httpData.appointment_date :'';
		viewData.room_details = httpData.room_details;

		return viewData;
	}
}
