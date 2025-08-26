import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";
import { IBucketAttachment } from "./IBucketAttachment";
import { IEnumData } from "./IEnumData";

export interface IPatientMedicalRecord extends IConcurrencyRequestV2 {
	record_name: string;
	record_type: IEnumData;
	uploaded_by_id: string;
	uploaded_by_name: string;
	document_ids: Array<IBucketAttachment>;
	note: string;
	addedFiles: Array<number>;
	uploaded_date_time: string;
	uploaded_date: string;
	uploaded_time: string;
  uploaded_by_organization_id: string;
  patient_name: string;
	patient_uuid: string;
  images: IBucketAttachment[];
  pin: string;
}
