import { DAYJS_DATE_FORMAT, TIME_PAYLOAD_FORMAT } from "@shared/constants/date-time";
import { formatDateTime, getUTCEndOfDay, getUTCStartOfDay } from "@shared/functions/date.functions";
import { ConcurrencyPayload } from "@shared/models/payload/concurrency.payload";

export class NonFormularyPayload extends ConcurrencyPayload {
    id: string;
    certificate_name: number;
    view_language: number;
    certificate_date: string | null;
    visit_details_id: string;
    patient_details_id: string;
    admission_number: number;
    hospital_uuid: string;
    organization_uuid: string;
    reason_id: number;
    signed_date: string | null;
    attendee_details_id: string;
    attendee_date: string | null;
    attendee_time: string | null;
    attendee_signature: string | null;
    committee_member_details_id: string;
    committee_member_recorded_date: string | null;
    committee_member_recorded_time: string | null;
    committee_member_role: string;
    committee_member_signature: string | null;
    medical_director_details_id: string;
    medical_director_recorded_date: string | null;
    medical_director_recorded_time: string | null;
    medical_director_role: string;
    medical_director_signature: string | null;
    medication_items: number[];
    medical_license_no : number;
    
    

    static mapFromFormModel(
        formData: any,
    ): NonFormularyPayload {
        const payload = new NonFormularyPayload();
        
        payload.id = formData.id;
        payload.certificate_name =formData.certificate_name;
        payload.view_language = formData.view_language;
        payload.certificate_date = formData?.certificate_date? formatDateTime(formData.certificate_date, DAYJS_DATE_FORMAT) :null
        payload.visit_details_id = formData.visit_details_id;
        payload.patient_details_id = formData.patient_uuid;
        payload.admission_number = formData.admission_number;
        payload.hospital_uuid = formData?.hospital_uuid;
        payload.organization_uuid = formData.organization_details_id;
        payload.reason_id = formData.reason_id;
        payload.signed_date = formData.signed_date ;
        payload.attendee_details_id = formData.attending_physician_name;
        payload.attendee_date = formData.attending_physician_date? formatDateTime(formData.attending_physician_date, DAYJS_DATE_FORMAT) :null;
        payload.attendee_time = formData.attending_physician_time || null;
        payload.attendee_signature = formData?.attendeeDoctorSign?.signBase64 ?? formData?.attendee_signature;
        payload.committee_member_details_id = formData.medical_director_name;
        payload.committee_member_recorded_date = formData.medical_committee_date ?  formatDateTime(formData.medical_committee_date, DAYJS_DATE_FORMAT) :null; ;
        payload.committee_member_recorded_time = formData.medical_committee_time;
        payload.committee_member_role = formData.medical_committee_role;
        payload.committee_member_signature = formData?.committee_director_sign?.signBase64 ??formData?.committee_member_signature;
        payload.medical_director_details_id = formData.medical_director_name;
        payload.medical_director_recorded_date = formData.medical_director_date ?formatDateTime(formData.medical_director_date, DAYJS_DATE_FORMAT):null;
        payload.medical_director_recorded_time = formData.medical_director_time || null;
        payload.medical_director_role = formData.medical_director_role;
        payload.medical_director_signature = formData?.medical_doctor_sign?.signBase64 ?? formData?.medical_director_signature;
        payload.medication_items = formData.medication_items || [];
        payload.medical_license_no = formData.medical_license_no
        
        return payload;
    }
}
