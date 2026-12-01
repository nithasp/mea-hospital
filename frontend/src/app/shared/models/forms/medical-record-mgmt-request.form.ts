import { FormControl, Validators } from "@angular/forms";

import { MedicalRecordViewModel } from "../view/medical-record.view";

interface IMedicalRecordMgmtRequest {
	medRecIdulid: FormControl<string | null> | string | null;
	patientId: FormControl<string | null> | string | null;
	patientIdUlid: FormControl<string | null> | string | null;
	note: FormControl<string | null> | string | null;
	institutionId: FormControl<string | null> | string | null;
	institutionLabel: FormControl<string | null> | string | null;
	departmentId: FormControl<string | null> | string | null;
	departmentLabel: FormControl<string | null> | string | null;
	stationId: FormControl<string | null> | string | null;
	stationLabel: FormControl<string | null> | string | null;
	// startDate: FormControl<string | null> | string | null;
	// endDate: FormControl<string | null> | string | null;
	requestTypeId: FormControl<number | null> | number | null;
	requestFromId: FormControl<number | null> | number | null;
  wardId: FormControl<string | null> | string | null;
  wardLabel: FormControl<string | null> | string | null;
  
}

export class MedicalRecordMgmtRequestForm implements IMedicalRecordMgmtRequest {
	medRecIdulid = new FormControl<string | null>(null);

	patientId = new FormControl<string | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	patientIdUlid = new FormControl<string | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	note = new FormControl<string | null>(null);
	institutionId = new FormControl<string | null>(null);
	institutionLabel = new FormControl<string | null>(null);
	departmentId = new FormControl<string | null>(null);
	departmentLabel = new FormControl<string | null>(null);
	stationId = new FormControl<string | null>(null);
	stationLabel = new FormControl<string | null>(null);
	// startDate = new FormControl<string | null>(getCurrentDateTime());
	// endDate = new FormControl<string | null>(getCurrentDateTime());
	requestTypeId = new FormControl<number | null>(null);
	requestFromId = new FormControl<number | null>(null);
	// ipdTypeId = new FormControl<string | null>(null);
  wardId = new FormControl<string | null>(null);
  wardLabel = new FormControl<string | null>(null);
}

export class MedicalRecordMgmtRequestFormModel implements IMedicalRecordMgmtRequest {
	medRecIdulid: string;
	patientId: string;
	patientIdUlid: string;
	requestId: string;
	note: string | null;
	institutionId: string;
	institutionLabel: string;
	departmentId: string;
	departmentLabel: string;
	stationId: string;
	stationLabel: string;
	// startDate: string;
	// endDate: string;
	requestTypeId: number;
	requestFromId: number;
  wardId: string 
  wardLabel: string 

	static mapFromView(viewData: MedicalRecordViewModel): MedicalRecordMgmtRequestFormModel {
		const formData = new MedicalRecordMgmtRequestFormModel();
		formData.medRecIdulid = viewData.idUlid;
		formData.patientId = viewData?.patientDetail?.idUlid;
		formData.patientIdUlid = viewData?.patientDetail?.idUlid;
		formData.note = viewData.note as string;
		formData.institutionId = viewData.institutionId as string;
		formData.institutionLabel = viewData.institution as string;
		formData.departmentId = viewData.departmentId as string;
		formData.departmentLabel = viewData.department as string;
		formData.stationId = viewData.nurseStationId;
		formData.stationLabel = viewData.nurseStation;
		formData.requestFromId = viewData.docReqFromId as number;
    formData.wardId=viewData.wardId;
		return formData;
	}
}

interface IMedicalRecordUpdatStatusForm {
	idUlid: FormControl<string | null> | string | null;
	medicalRecordDocReqStatus: FormControl<number | null> | number | null;
	statusNote: FormControl<string | null> | string | null;
}

export class MedicalRecordUpdateStatusForm implements IMedicalRecordUpdatStatusForm {
	idUlid = new FormControl<string | null>(null);
	medicalRecordDocReqStatus = new FormControl<number | null>(null);
	statusNote = new FormControl<string | null>(null);
}

export class MedicalRecordUpdateStatusFormModel implements IMedicalRecordUpdatStatusForm {
	idUlid: string;
	medicalRecordDocReqStatus: number;
	statusNote: string;
}
