import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";

export interface IOnBehalf extends IConcurrencyRequestV2 {

  id_ulid: string
  profile_pic_doc_id_ulid: string;
  organization_id_ulid: string
  person_detail_id_ulid: IPersonNameDetails
  employment_no: string
  professional_number: string
  old_staff_id: string
  employment_start_date: string
  employment_end_date: string
  organization_staff_type: number
  medical_party_type: number
  non_medical_party_type: string
  record_version: number
  hibernate_lazy_initializer: {}
}

export interface IPersonNameDetails {
  id_int: number;
	first_name: string;
	middle_name: string;
	last_name: string;
	person_full_name: string | null;
  dob: string;
  translation_detail:{
    id_ulid: number;
    language_code: string,
	  first_name: string;
	  middle_name: string;
	  last_name: string;
	  person_full_name: string | null;
    created_at: string
    updated_at: string
    deleted_at: string
    user_agent: string
    created_by: string
    updated_by: string
    deleted_by: string
  }
}