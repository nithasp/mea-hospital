import { IConcurrencyRequestV2 } from "../base/IConcurrencyV2";
import { IUploadedFiles } from "./IUploadedFile";

export interface IXRayBulkUpload extends IConcurrencyRequestV2 {
  patient_id: string;
	patient_uuid: string;
	employee_id: string;
	employee_name: string;
	visit_id: string;
	patient_name: string;
	medical_package: string;
	indication: string;
	finding: string[];
	impression: string;
	modality_type: string;
	modality: string;
	priority: string;
	department: string;
	bulk_upload: IUploadedFiles;
}
