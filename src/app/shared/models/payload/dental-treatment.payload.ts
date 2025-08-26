import { DentalTreatmentStatusEnum } from "@shared/enums/patient-order-status.enum";
import { DentalTreatmentFormModel } from "../forms/dental-treatment.form";
import { concatLocalDateTime, formatDate, formatLocalDateTime, getCurrentLocalDateTime, parseDate } from "@shared/functions";
import { TIME_PAYLOAD_FORMAT } from "@shared/constants/date-time";

export class DentalTreatmentPayload {
	current_visit_id: number;
	current_visit_uuid: string;
	dental_treatment_list: Array<DentalTreatmentList>;

	static mapFromFormModel(
		formData: DentalTreatmentFormModel[],
		currentVisitId: number,
		currentVisitUuid: string
	): DentalTreatmentPayload {
		const payload = new DentalTreatmentPayload();

		payload.current_visit_id = currentVisitId;
		payload.current_visit_uuid = currentVisitUuid;
		payload.dental_treatment_list = formData.map(element => DentalTreatmentList.mapFromFormModel(element));

		return payload;
	}
}
class DentalTreatmentList {
	id?: number;
	service_id: number;
	quantity: number;
	tooth_and_areas: Array<{ tooth_id: number; area_ids: number[] }>;
	status_id: number;
	visit_start_date: string;
	service_start_date: string;
	start_time: string | null;
	end_time: string | null;
	duration: string;
	doctor_id: number;
	doctor_uuid: string;
	doctor_name: string;
	doctor_organization_id: string;
	assigned_to_id: string;
	assigned_to_name: string;
	billing_status_id: number;
	price: number;
	note: string;
	patient_id: number;
	patient_uuid: string;
	patient_name: string;
	visit_id: number;
	visit_uuid: string;
	department_id: number;
	department_uuid: string;
	hospital_uuid: string;
	patient_type: number;
	timer_status: string;

	static mapFromFormModel(formData: DentalTreatmentFormModel): DentalTreatmentList {
		const payload = new DentalTreatmentList();
    const formattedDate=parseDate(formData.service_start_date,"YYYY-MM-DD","YYYY-MM-DD");
    const formattedStartTime=formattedDate && formData.start_time
    ? concatLocalDateTime(formattedDate,formData.start_time):"";
    const formattedEndTime=formattedDate && formData.end_time
    ? concatLocalDateTime(formattedDate,formData.end_time):"";

		if (formData.id) payload.id = formData.id;

		payload.service_id = formData.service_id;
		payload.quantity = formData?.quantity ?? 0;
		payload.tooth_and_areas =
			formData?.tooth_and_areas?.selected_items?.map(row => ({
				tooth_id: row.parent_id as number,
				area_ids: row.child_ids as number[]
			})) ?? [];
		payload.status_id = formData.status_id;
		payload.visit_start_date = formData.visit_start_date;
		payload.service_start_date = formData.service_start_date;

		payload.start_time = formattedStartTime ? formatDate(formattedStartTime,TIME_PAYLOAD_FORMAT) : null;

		if (!formData?.start_time && formData?.status_name !== DentalTreatmentStatusEnum.PLAN) {
			payload.start_time = formatLocalDateTime(getCurrentLocalDateTime(), "HH:mm");
		}
 		payload.end_time = (formattedStartTime && formattedEndTime) ? formatDate(formattedEndTime,TIME_PAYLOAD_FORMAT) : null;
		payload.duration = formData.end_time;
		payload.doctor_id = formData.doctor_id;
		payload.doctor_uuid = formData.doctor_uuid;
		payload.doctor_name = formData.doctor_name;
		payload.doctor_organization_id = formData.doctor_organization_id;
		payload.assigned_to_id = formData.assigned_to_id;
		payload.assigned_to_name = formData.assigned_to_name;
		payload.billing_status_id = formData.billing_status_id;
		payload.price = formData.price;
		payload.note = formData.note;
		payload.patient_id = formData.patient_id;
		payload.patient_uuid = formData.patient_uuid;
		payload.patient_name = formData.patient_name;
		payload.visit_id = formData.visit_id;
		payload.visit_uuid = formData.visit_uuid;
		payload.department_id = formData.department_id;
		payload.department_uuid = formData.department_uuid;
		payload.hospital_uuid = formData.hospital_uuid;
		payload.patient_type = formData.patient_type;
		payload.timer_status = formData.timer_status;

		return payload;
	}
}
