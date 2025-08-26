import { FormControl, Validators } from "@angular/forms";

import { getCurrentDateTime, getCurrentLocalTime } from "@shared/functions/date.functions";
import { PatientMedicalRecordViewModel } from "../view/patient-medical-record.view";
import { IBucketAttachment } from "../interfaces/http/IBucketAttachment";

interface IMedicalRecords {
	id: FormControl<number | null> | number | null;
	record_name: FormControl<string | null> | string | null;
	record_type: FormControl<number | null> | number | null;
  uploaded_by_name: FormControl<string | null> | string | null;
  uploaded_by_id: FormControl<string | null> | string | null;
	document_ids: FormControl<Array<IBucketAttachment>> | Array<IBucketAttachment>;
  addedFiles: FormControl<Array<number> | null> | Array<number> | null;
	note: FormControl<string | null> | string | null;
	uploaded_date_time: FormControl<string | null> | string | null;
	uploaded_date: FormControl<string | null> | string | null;
	uploaded_time: FormControl<string | null> | string | null;
  patient_name: FormControl<string | null> | string | null;
  patient_uuid: FormControl<string | null> | string | null;
}

export class MedicalRecordForm implements IMedicalRecords {
  id = new FormControl<number | null>(null);
	record_name = new FormControl<string | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	record_type = new FormControl<number | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
  uploaded_by_name = new FormControl<string | null>(null);
  uploaded_by_id = new FormControl<string | null>(null);
  document_ids = new FormControl<Array<IBucketAttachment>>([], {
		nonNullable: true
	});
  addedFiles = new FormControl<Array<number> | null>([]);
	note = new FormControl<string | null>(null);
	uploaded_date_time = new FormControl<string | null>(null);
	uploaded_date = new FormControl<string | null>(getCurrentDateTime("DD-MM-YYYY"), {
		validators: [Validators.required],
		nonNullable: true
	});
	uploaded_time = new FormControl<string | null>(getCurrentLocalTime("HH:mm"), {
		validators: [Validators.required],
		nonNullable: true
	});
  uploaded_by_organization_id = new FormControl<string | null>(null);
  patient_name = new FormControl<string | null>(null);
  patient_uuid = new FormControl<string | null>(null);
}

export class MedicalRecordFormModel implements IMedicalRecords {
	id: number | null;
	record_name: string;
	record_type: number;
	uploaded_by_name: string;
	uploaded_by_id: string;
	document_ids: Array<IBucketAttachment>;
	addedFiles: Array<number>;
	note: string | null;
	uploaded_date_time: string;
	uploaded_date: string;
	uploaded_time: string;
  uploaded_by_organization_id: string;
  patient_name: string;
  patient_uuid: string;
  images: IBucketAttachment[];

	static mapFromViewModel(viewData: PatientMedicalRecordViewModel): MedicalRecordFormModel {
		const formData = new MedicalRecordFormModel();
		formData.id = viewData.id;
		formData.record_name = viewData.record_name;
		formData.record_type = viewData?.record_type.id;
		formData.uploaded_by_name = viewData?.uploaded_by_name;
		formData.uploaded_by_id = viewData?.uploaded_by_id;
		formData.document_ids = viewData.document_ids;
		formData.note = viewData.note as string;
		formData.addedFiles = viewData.addedFiles;
		formData.uploaded_date_time = viewData.uploaded_date_time as string;
		formData.uploaded_date = viewData.uploaded_date as string;
		formData.uploaded_time = viewData.uploaded_time as string;
    formData.uploaded_by_organization_id = viewData.uploaded_by_organization_id;
    formData.patient_name = viewData.patient_name;
    formData.patient_uuid = viewData.patient_uuid;
    formData.images = viewData.images;
		return formData;
	}
}
