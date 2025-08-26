import { FormControl, FormGroup, Validators } from '@angular/forms';
import { SignatureGroupForm } from './opd-certificate-and-form.form';
import { NonFormularyViewModel } from '../view/non-formulary.view';
import { getCurrentLocalDateTime, getCurrentLocalTime, parseDate } from '@shared/functions';
import { DATE_PAYLOAD_FORMAT, DAYJS_DATE_FORMAT } from '@shared/constants/date-time';

interface INonFormularyDrugForm {
  id: FormControl<number | null> | number | null;
  patient_name: FormControl<string | null> | string | null;
  patient_uuid: FormControl<string | null> | string | null;
  attending_physician_name: FormControl<string | null> | string | null;
  attending_physician_date: FormControl<string | null> | string | null;
  attending_physician_time: FormControl<string | null> | string | null;
  medical_license_no: FormControl<string | null> | string | null;
  medical_committee_name: FormControl<string | null> | string | null;
  certificate_name: FormControl<number | null> | number | null;
  certificate_date: FormControl<string | null> | string | null;
  medical_committee_date: FormControl<string | null> | string | null;
  medical_committee_time: FormControl<string | null> | string | null;
  medical_committee_role: FormControl<string | null> | string | null;
  medical_director_name: FormControl<string | null> | string | null;
  medical_director_date: FormControl<string | null> | string | null;
  medical_director_time: FormControl<string | null> | string | null;
  medical_director_role: FormControl<string | null> | string | null;
  hospital_uuid: FormControl<string | null> | string | null;
  attendee_signature: FormControl<string | null> | string | null;
  medical_director_signature: FormControl<string | null> | string | null;
  committee_member_signature: FormControl<string | null> | string | null;
  reason_id: FormControl<number | null> | number | null;
  view_language: FormControl<number | null> | number | null;
  admission_number: FormControl<number | null> | number | null;
  medical_doctor_sign: FormGroup<SignatureGroupForm>;
  committee_director_sign: FormGroup<SignatureGroupForm>;
  attendeeDoctorSign: FormGroup<SignatureGroupForm>;
}

export class NonFormularyDrugForm implements INonFormularyDrugForm {
  id = new FormControl<number | null>(null);
  patient_name = new FormControl<string | null>(null);
  patient_uuid = new FormControl<string | null>(null);
  attending_physician_name = new FormControl<string | null>(null);
  attending_physician_date = new FormControl<string | null>(getCurrentLocalDateTime());
  attending_physician_time = new FormControl<string | null>(getCurrentLocalTime("HH:mm"));
  medical_license_no = new FormControl<string | null>(null);
  medical_committee_name = new FormControl<string | null>(null);
  certificate_name = new FormControl<number | null>(null);
  certificate_date = new FormControl<string | null>(getCurrentLocalDateTime())
  medical_committee_date = new FormControl<string | null>(getCurrentLocalDateTime());
  medical_committee_time = new FormControl<string | null>(getCurrentLocalTime("HH:mm"));
  medical_committee_role = new FormControl<string | null>("Medical Committee");
  medical_director_name = new FormControl<string | null>(null);
  medical_director_date = new FormControl<string | null>(getCurrentLocalDateTime());
  medical_director_time = new FormControl<string | null>(getCurrentLocalTime("HH:mm"));
  medical_director_role = new FormControl<string | null>("Medical Director");
  hospital_uuid = new FormControl<string | null>(null);
  attendee_signature = new FormControl<string | null>(null);
  medical_director_signature = new FormControl<string | null>(null);
  committee_member_signature = new FormControl<string | null>(null);
  reason_id = new FormControl<number | null>(null);
  view_language = new FormControl<number | null>(null);
  admission_number = new FormControl<number | null>(null);
  medical_doctor_sign = new FormGroup<SignatureGroupForm>(new SignatureGroupForm());
  committee_director_sign = new FormGroup<SignatureGroupForm>(new SignatureGroupForm());
  attendeeDoctorSign = new FormGroup<SignatureGroupForm>(new SignatureGroupForm());
}

export class NonFormularyDrugFormModel {
	id: number | null;
  patient_name: string | null;
  patient_uuid: string | null;
  attending_physician_name: string | null;
  attending_physician_date: string | null;
  attending_physician_time: string | null;
  medical_license_no: string | null;
  medical_committee_name: string | null;
  certificate_name: number | null;
  certificate_date: string | null;
  medical_committee_date: string | null;
  medical_committee_time: string | null;
  medical_committee_role: string | null;
  medical_director_name: string | null;
  medical_director_date: string | null;
  medical_director_time: string | null;
  medical_director_role: string | null;
  hospital_uuid: string | null;
  attendee_signature: string | null;
  medical_director_signature: string | null;
  committee_member_signature: string | null;
  reason_id: number | null;
  view_language: number | null;
  admission_number: number | null;

	static mapFromViewModel(viewData: NonFormularyViewModel): NonFormularyDrugFormModel {
		const formData = new NonFormularyDrugFormModel();

		formData.id = viewData.id;
		formData.patient_name = viewData.patient_name;
		formData.patient_uuid = viewData.patient_uuid;
		formData.attending_physician_name = viewData.attending_physician_name;
		formData.attending_physician_date = parseDate(viewData.attending_physician_date, DAYJS_DATE_FORMAT, DATE_PAYLOAD_FORMAT);
		formData.attending_physician_time = viewData.attending_physician_time;
		formData.medical_license_no = viewData.medical_license_no;
		formData.medical_committee_name = viewData.medical_committee_name;
		formData.certificate_name = viewData.certificateId;
		formData.certificate_date = parseDate(viewData.certificate_date, DAYJS_DATE_FORMAT, DATE_PAYLOAD_FORMAT);
		formData.medical_committee_date = parseDate(viewData.medical_committee_date, DAYJS_DATE_FORMAT, DATE_PAYLOAD_FORMAT);
		formData.medical_committee_time = viewData.medical_committee_time;
		formData.medical_committee_role = viewData.medical_committee_role;
		formData.medical_director_name = viewData.medical_director_name;
		formData.medical_director_date = parseDate(viewData.medical_director_date, DAYJS_DATE_FORMAT, DATE_PAYLOAD_FORMAT);
		formData.medical_director_time = viewData.medical_director_time;
		formData.medical_director_role = viewData.medical_director_role;
		formData.hospital_uuid = viewData.hospital_uuid;
		formData.attendee_signature = viewData.attendeeSignature;
		formData.medical_director_signature = viewData.medicalDirectorSignature;
		formData.committee_member_signature = viewData.committeeMemberSignature;
		formData.reason_id = viewData.reasonId;
		formData.view_language = viewData.view_language;
		formData.admission_number = viewData.admission_number;

		return formData;
	}
}
