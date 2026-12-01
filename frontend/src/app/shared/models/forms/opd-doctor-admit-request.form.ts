import { FormControl, Validators } from "@angular/forms";
import { IOpdDoctorAdmitRequestView } from "../view/opd-doctor-admit-request.view";
import { getCurrentLocalDateTime, getCurrentLocalTime } from "@shared/functions";

export interface IOpdDoctorAdmitRequestForm {
	id: FormControl<number | null>;
	departmentUuid: FormControl<string | null>;
	departmentName: FormControl<string | null>;
	nurseStationUuid: FormControl<string | null>;
	nurseStationName: FormControl<string | null>;
	doctorUuid: FormControl<string | null>;
	doctorName: FormControl<string | null>;
	wards: FormControl<number[] | null>;
	wardNames: FormControl<string[] | null>;
	roomType: FormControl<number[] | null>;
	roomTypeNames: FormControl<string[] | null>;
	admitDate: FormControl<string | null>;
	admitTime: FormControl<string | null>;
	priorityType: FormControl<number | null>;
	priorityTypeName: FormControl<string | null>;
	principalDiagnosisParent: FormControl<number | null>;
	principalDiagnosisChild: FormControl<number[] | null>;
	principalDiagnosisNames: FormControl<string[] | null>;
	principalDiagnosisRegionalNames: FormControl<string[] | null>;
	admissionNote: FormControl<string | null>;
	data: FormControl<IOpdDoctorAdmitRequestView | null>;
}

export class OpdDoctorAdmitRequestForm implements IOpdDoctorAdmitRequestForm {
	id: FormControl<number | null> = new FormControl(null);
	departmentUuid: FormControl<string | null> = new FormControl<string | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	departmentName: FormControl<string | null> = new FormControl(null);
	nurseStationUuid: FormControl<string | null> = new FormControl<string | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	nurseStationName: FormControl<string | null> = new FormControl(null);
	doctorUuid: FormControl<string | null> = new FormControl<string | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	doctorName: FormControl<string | null> = new FormControl(null);
	wards: FormControl<number[] | null> = new FormControl<number[] | null>(null);
	wardNames: FormControl<string[] | null> = new FormControl(null);
	roomType: FormControl<number[] | null> = new FormControl<number[] | null>(null);
	roomTypeNames: FormControl<string[] | null> = new FormControl(null);
	admitDate: FormControl<string | null> = new FormControl(getCurrentLocalDateTime(), {
		validators: [Validators.required]
	});
	admitTime: FormControl<string | null> = new FormControl(getCurrentLocalTime(), {
		validators: [Validators.required]
	});
	priorityType: FormControl<number | null> = new FormControl(null);
	priorityTypeName: FormControl<string | null> = new FormControl(null);
	principalDiagnosisParent: FormControl<number | null> = new FormControl(null, {
		validators: [Validators.required]
	});
	principalDiagnosisChild: FormControl<number[] | null> = new FormControl([], {
		validators: [Validators.required]
	});
	principalDiagnosisNames: FormControl<string[] | null> = new FormControl<string[] | null>(null);
	principalDiagnosisRegionalNames: FormControl<string[] | null> = new FormControl<string[] | null>(null);
	admissionNote: FormControl<string | null> = new FormControl(null);
	data: FormControl<IOpdDoctorAdmitRequestView | null> = new FormControl(null);

	static mapFromViewModel(viewData: IOpdDoctorAdmitRequestView): OpdDoctorAdmitRequestForm {
		const formData = new OpdDoctorAdmitRequestForm();

		formData.id.setValue(viewData.id);
		formData.departmentUuid.setValue(viewData.departmentUuid);
		formData.departmentName.setValue(viewData.departmentName);
		formData.nurseStationUuid.setValue(viewData.stationUuid);
		formData.nurseStationName.setValue(viewData.stationName);
		formData.doctorUuid.setValue(viewData.doctorUuid);
		formData.doctorName.setValue(viewData.doctorName);
		formData.departmentName.setValue(viewData.departmentName);
		formData.wards.setValue(viewData.wardInfos?.map(element => element.ward?.id!) ?? []);
		formData.wardNames.setValue(viewData.wardInfos?.map(element => element.ward?.wardName!) ?? []);
		formData.roomType.setValue(viewData.roomTypes?.map(element => element?.id!) ?? []);
		formData.roomTypeNames.setValue(viewData.roomTypes?.map(element => element?.room_type!) ?? []);
		formData.admitDate.setValue(viewData.startDate);
		formData.admitTime.setValue(viewData.startTime ? viewData.startTime.slice(0, 5) : null);
		formData.priorityType.setValue(viewData.severityStatus!.id);
		formData.priorityTypeName.setValue(viewData.severityStatus?.name ?? "");
		formData.principalDiagnosisParent.setValue(viewData.admitDiagnosis?.[0]?.masMedicalCodeParentId ?? null);
		formData.principalDiagnosisChild.setValue(
			viewData.admitDiagnosis?.map(element => element.masMedicalCodeChildId!) ?? []
		);
		formData.principalDiagnosisNames.setValue(
			viewData.admitDiagnosis?.map(
				element => element?.masMedicalCodeChildEnglishName ?? element?.masMedicalCodeChildRegionalName ?? ""
			) ?? []
		);
    
    formData.principalDiagnosisRegionalNames.setValue(
			viewData.admitDiagnosis?.map(
				element => element?.masMedicalCodeChildRegionalName ?? element?.masMedicalCodeChildEnglishName ?? ""
			) ?? []
		);
		formData.admissionNote.setValue(viewData.note);
		formData.data.setValue(viewData);

		return formData;
	}
}
