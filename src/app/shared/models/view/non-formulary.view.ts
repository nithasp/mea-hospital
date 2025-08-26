import { DATE_PAYLOAD_FORMAT, DAYJS_DATE_FORMAT } from "@shared/constants/date-time";
import { parseDate } from "@shared/functions";
import { ConcurrencyRequestV2 } from "@shared/models/computed-classes/concurrencyV2";
import { INonFormularyForm } from "../interfaces/http/INonFormularyForm";

export class NonFormularyViewModel extends ConcurrencyRequestV2 {
	certificateName: string;
	certificateEnumType: string;
	certificateIsActive: boolean;
	reasonName: string;
	reasonEnumType: string;
	reasonIsActive: boolean;
	attendeeTime: string;
	attendeeSignature: string;
	committeeMemberSignature: string;
	medicalDirectorSignature: string;
	medicationOrderItems: number[];
	certificateId: number;
	reasonId: number;
	patient_name: string;
	patient_uuid: string;
	hospital_uuid: string;
	view_language: number | null;
	admission_number: number;
	committee_member_role: string

	attending_physician_name: string | null;
	attending_physician_date: string | null;
	attending_physician_time: string | null;
	medical_license_no: string | null;

	medical_committee_name: string | null;
	medical_committee_date: string | null;
	medical_committee_time: string | null;
	medical_committee_role: string | null;

	medical_director_name: string | null;
	medical_director_date: string | null;
	medical_director_time: string | null;
	medical_director_role: string | null;
	certificate_date: string | null;

	static mapFromHttpModel(httpData: INonFormularyForm): NonFormularyViewModel {
		const viewData = new NonFormularyViewModel();
		viewData.id = httpData.id;
		viewData.created_at = httpData.created_at;
		viewData.created_by = httpData.created_by;
		viewData.created_by_name = httpData.created_by_name;
		viewData.updated_at = httpData.updated_at;
		viewData.updated_by = httpData.updated_by;
		viewData.updated_by_name = httpData.updated_by_name;
		viewData.certificateName = httpData.certificate_name?.name || '';
		viewData.certificateId = httpData?.certificate_name?.id
		viewData.certificateEnumType = httpData.certificate_name?.enum_type || '';
		viewData.certificateIsActive = httpData.certificate_name?.is_active === 1;
		viewData.reasonName = httpData.reason?.name || '';
		viewData.reasonEnumType = httpData.reason?.enum_type || '';
		viewData.reasonIsActive = httpData.reason?.is_active === 1;
		viewData.reasonId = httpData?.reason?.id
		viewData.attendeeTime = httpData.attendee_time || '';
		viewData.attendeeSignature = httpData.attendee_signature || '';
		viewData.committeeMemberSignature = httpData.committee_member_signature || '';
		viewData.medicalDirectorSignature = httpData.medical_director_signature || '';
		viewData.committee_member_role = httpData?.committee_member_role || '';
		viewData.medical_director_role = httpData?.medical_director_role || '';
		viewData.medicationOrderItems = (httpData.medication_order_items || []).map((item: { id: any; }) => item.id);
		viewData.attending_physician_name = httpData.attendee_details?.id_ulid ?? null;
		viewData.attending_physician_date = httpData.attendee_date;
		viewData.attending_physician_time = httpData.attendee_time;
		viewData.medical_license_no = httpData.license_number;
		viewData.medical_committee_name = httpData.committee_member_details?.id_ulid ?? null;
		viewData.medical_committee_date = httpData.committee_member_recorded_date;
		viewData.medical_committee_time = httpData.committee_member_recorded_time;
		viewData.medical_committee_role = httpData.committee_member_role;
		viewData.medical_director_name = httpData.medical_director_details?.id_ulid ?? null;
		viewData.medical_director_date = httpData.medical_director_recorded_date;
		viewData.medical_director_time = httpData.medical_director_recorded_time;
		viewData.medical_director_role = httpData.medical_director_role;
		viewData.certificate_date = httpData.certificate_date;
		viewData.view_language = httpData.view_language?.id ?? null;

		return viewData;
	}
}
