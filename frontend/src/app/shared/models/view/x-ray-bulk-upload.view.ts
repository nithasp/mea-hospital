import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";
import { IUploadedFiles } from "../interfaces/http/IUploadedFile";
import { IXRayBulkUpload } from "../interfaces/http/IXRayBulkUpload";
import { UploadedFilesViewModal } from "./uploaded-files.view";

export class XRayBulkUploadViewModel extends ConcurrencyRequestV2 {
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

	static mapFromHttpModel(httpData: IXRayBulkUpload): XRayBulkUploadViewModel {
		const viewData = new XRayBulkUploadViewModel();

		viewData.id = httpData.id;
		viewData.patient_id = httpData.patient_id;
		viewData.patient_uuid = httpData.patient_uuid;
		viewData.employee_id = httpData.employee_id;
		viewData.employee_name = httpData.employee_name;
		viewData.visit_id = httpData.visit_id;
		viewData.patient_name = httpData.patient_name;
		viewData.medical_package = httpData.medical_package;
		viewData.indication = httpData.indication;
		viewData.finding = httpData.finding;
		viewData.impression = httpData.impression;
		viewData.modality_type = httpData.modality_type;
		viewData.modality = httpData.modality;
		viewData.priority = httpData.priority;
		viewData.department = httpData.department;
		viewData.bulk_upload = UploadedFilesViewModal.mapFromHttpModel(httpData.bulk_upload);
		viewData.reason = httpData.reason;
		viewData.status = httpData.status;

		return viewData;
	}
}
