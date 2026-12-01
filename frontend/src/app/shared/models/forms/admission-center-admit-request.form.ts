import { FormControl, FormGroup, Validators } from "@angular/forms";
import { getCurrentLocalDateTime, getCurrentLocalTime } from "@shared/functions";

import { AdmitRequestViewModel } from "../view/admit-request.view";

export interface IAdmissionCenterAdmitRequestForm {
	patientId: FormControl<string | null>;
	patientUuid: FormControl<string | null>;
	patientName: FormControl<string | null>;
	patientNameUuid: FormControl<string | null>;
	citizenId: FormControl<string | null>;
	employeeId: FormControl<string | null>;
	hospitalUuid: FormControl<string | null>;
	hospitalName: FormControl<string | null>;
	departmentUuid: FormControl<string | null>;
	departmentName: FormControl<string | null>;
	nurseUuid: FormControl<string | null>;
	nurseName: FormControl<string | null>;
	doctorUuid: FormControl<string | null>;
	doctorName: FormControl<string | null>;
	wardIds: FormControl<number[] | null>;
	roomTypeIds: FormControl<number[] | null>;
	admitDate: FormControl<string | null>;
	admitTime: FormControl<string | null>;
	priorityType: FormControl<number | null>;
	note: FormControl<string | null>;
}

export type AdmissionCenterAdmitRequestFormValueType = FormGroup<IAdmissionCenterAdmitRequestForm>["value"];

export class AdmissionCenterAdmitRequestForm implements IAdmissionCenterAdmitRequestForm {
	patientId: FormControl<string | null> = new FormControl(null);
	patientUuid: FormControl<string | null> = new FormControl(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	patientName: FormControl<string | null> = new FormControl(null);
	patientNameUuid: FormControl<string | null> = new FormControl(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	citizenId: FormControl<string | null> = new FormControl("");
	employeeId: FormControl<string | null> = new FormControl("");
	hospitalUuid: FormControl<string | null> = new FormControl(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	hospitalName: FormControl<string | null> = new FormControl(null);
	departmentUuid: FormControl<string | null> = new FormControl(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	departmentName: FormControl<string | null> = new FormControl(null);
	nurseUuid: FormControl<string | null> = new FormControl(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	nurseName: FormControl<string | null> = new FormControl(null);
	doctorUuid: FormControl<string | null> = new FormControl(null);
	doctorName: FormControl<string | null> = new FormControl(null);
	wardIds: FormControl<number[] | null> = new FormControl(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	roomTypeIds: FormControl<number[] | null> = new FormControl(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	admitDate: FormControl<string | null> = new FormControl(getCurrentLocalDateTime(), {
		validators: [Validators.required]
	});
	admitTime: FormControl<string | null> = new FormControl(getCurrentLocalTime(), {
		validators: [Validators.required]
	});
	priorityType: FormControl<number | null> = new FormControl(null);
	note: FormControl<string | null> = new FormControl(null);

	static mapFromViewModel(viewData: AdmitRequestViewModel): IAdmissionCenterAdmitRequestForm {
		const form: IAdmissionCenterAdmitRequestForm = new AdmissionCenterAdmitRequestForm();

		form.patientId.setValue(viewData.patient_id);
		form.patientUuid.setValue(viewData.patient_uuid);
		form.patientName.setValue(viewData.patient_name);
		form.patientNameUuid.setValue(viewData.patient_uuid);
		form.citizenId.setValue(viewData.citizen_id);
		form.employeeId.setValue(viewData.employee_id);
		form.hospitalUuid.setValue(viewData.hospital_uuid);
		form.hospitalName.setValue(viewData.hospital_name);
		form.departmentUuid.setValue(viewData.department_uuid);
		form.departmentName.setValue(viewData.department_name);
		form.nurseUuid.setValue(viewData.station_uuid);
		form.nurseName.setValue(viewData.station_name);
		form.doctorUuid.setValue(viewData.doctor_uuid);
		form.doctorName.setValue(viewData.doctor_name);
		form.wardIds.setValue(viewData.ward_infos.length ? viewData.ward_infos.map(_x => _x.ward.id) : []);
		form.roomTypeIds.setValue(viewData.room_types.length ? viewData.room_types.map(_x => _x?.id) : []);
		form.admitDate.setValue(viewData.start_date);
		form.admitTime.setValue(viewData.start_time);
		form.priorityType.setValue(viewData.severity_status.id);
		form.note.setValue(viewData.note);

		return form;
	}
}
