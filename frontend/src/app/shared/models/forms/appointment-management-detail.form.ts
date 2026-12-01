import { PATIENT_TYPE } from "src/app/features/restricted-features/appointment-v2/appointment-management/scheduled/shared/add-update-view-appointment-detail-dialog/add-update-view-appointment-detail-dialog.component";
import { FormControl, Validators } from "@angular/forms";
import { getCurrentLocalDateTime } from "@shared/functions";
import { AppointmentManagementViewModel } from "../view/appointment-management.view";

export interface IAppointmentManagementDetailForm {
	organizationUuid: FormControl<string | null>;
	patientId: FormControl<number | null>;
	patientName: FormControl<string | null>;
	patientUuid: FormControl<string | null>;
	parentVisitUuid: FormControl<string | null>;
	parentVisitNumber: FormControl<number | null>;
	hospitalUuid: FormControl<string | null>;
	hospitalName: FormControl<string | null>;
	departmentUuid: FormControl<string | null>;
	departmentName: FormControl<string | null>;
	stationUuid: FormControl<string | null>;
	stationName: FormControl<string | null>;
	doctorUuid: FormControl<string | null>;
	doctorName: FormControl<string | null>;
	appointmentDate: FormControl<string | null>;
	appointmentStartTime: FormControl<string | null>;
	appointmentEndTime: FormControl<string | null>;
	appointmentTimeSlot: FormControl<number | null>;
	appointmentSource: FormControl<number | null>;
	titleId: FormControl<number | null>;
	titleName: FormControl<string | null>;
	firstName: FormControl<string | null>;
	middleName: FormControl<string | null>;
	lastName: FormControl<string | null>;
	phoneNumberCountryCode: FormControl<string | null>;
	phoneNumberWithCountryCode: FormControl<string | null>;
	appointmentType: FormControl<number | null>;
	stationContactNo: FormControl<string | null>;
  room: FormControl<string | null>;
	appointmentNote: FormControl<string | null>;
	patientType: FormControl<PATIENT_TYPE | null>;
	scheduleId: FormControl<number | null>;
  tempHn: FormControl<string | null>;
  room_number: FormControl<string | null>;
  room_name: FormControl<string | null>;
}

export class AppointmentManagementDetailForm implements IAppointmentManagementDetailForm {
	organizationUuid: FormControl<string | null> = new FormControl(null);
	patientId: FormControl<number | null> = new FormControl(null);
	patientName: FormControl<string | null> = new FormControl(null);
	patientUuid: FormControl<string | null> = new FormControl(null);
	parentVisitUuid: FormControl<string | null> = new FormControl(null);
	parentVisitNumber: FormControl<number | null> = new FormControl(null);
	hospitalUuid: FormControl<string | null> = new FormControl(null, Validators.required);
	hospitalName: FormControl<string | null> = new FormControl(null);
	departmentUuid: FormControl<string | null> = new FormControl(null, Validators.required);
	departmentName: FormControl<string | null> = new FormControl(null);
	stationUuid: FormControl<string | null> = new FormControl(null);
	stationName: FormControl<string | null> = new FormControl(null);
	doctorUuid: FormControl<string | null> = new FormControl(null);
	doctorName: FormControl<string | null> = new FormControl(null);
	appointmentDate: FormControl<string | null> = new FormControl(getCurrentLocalDateTime(), Validators.required);
	appointmentStartTime: FormControl<string | null> = new FormControl(null, Validators.required);
	appointmentEndTime: FormControl<string | null> = new FormControl(null, Validators.required);
	appointmentTimeSlot: FormControl<number | null> = new FormControl(null, Validators.required);
	appointmentSource: FormControl<number | null> = new FormControl(null, Validators.required);
	titleId: FormControl<number | null> = new FormControl(null, Validators.required);
	titleName: FormControl<string | null> = new FormControl(null);
	firstName: FormControl<string | null> = new FormControl(null, Validators.required);
	middleName: FormControl<string | null> = new FormControl(null);
	lastName: FormControl<string | null> = new FormControl(null, Validators.required);
	phoneNumberCountryCode: FormControl<string | null> = new FormControl(null);
	phoneNumberWithCountryCode: FormControl<string | null> = new FormControl(null, Validators.required);
	appointmentType: FormControl<number | null> = new FormControl(null, Validators.required);
	stationContactNo: FormControl<string | null> = new FormControl(null);
	room: FormControl<string | null> = new FormControl(null);
	appointmentNote: FormControl<string | null> = new FormControl(null);
	patientType: FormControl<PATIENT_TYPE | null> = new FormControl(PATIENT_TYPE.TEMP);
	scheduleId: FormControl<number | null> = new FormControl(null);
	tempHn: FormControl<string | null> = new FormControl(null);
	room_number: FormControl<string | null> = new FormControl(null);
	room_name: FormControl<string | null> = new FormControl(null);

	static mapFromViewModel(viewData: AppointmentManagementViewModel): IAppointmentManagementDetailForm {
		const formData = new AppointmentManagementDetailForm();

		formData.organizationUuid.setValue(viewData.organizationUuid);
		formData.patientId.setValue(viewData.patientId);
		formData.patientUuid.setValue(viewData.patientUuid);
		formData.parentVisitUuid.setValue(viewData.visitUuid);
		formData.parentVisitNumber.setValue(viewData.visitId);
		formData.hospitalUuid.setValue(viewData.hospitalUuid);
		formData.hospitalName.setValue(viewData.hospitalName);
		formData.departmentUuid.setValue(viewData.departmentUuid);
		formData.departmentName.setValue(viewData.departmentName);
		formData.stationUuid.setValue(viewData.stationUuid);
		formData.stationName.setValue(viewData.stationName);
		formData.doctorUuid.setValue(viewData.doctorUuid);
		formData.doctorName.setValue(viewData.doctorName);
		formData.appointmentDate.setValue(viewData.appointmentDate);
		formData.appointmentStartTime.setValue(viewData.appointmentStartTime);
		formData.appointmentEndTime.setValue(viewData.appointmentEndTime);
		formData.appointmentTimeSlot.setValue(null);
		formData.appointmentSource.setValue(viewData.appointmentSource);
		formData.titleId.setValue(viewData.titleId);
		formData.titleName.setValue(viewData.titleName);
		formData.firstName.setValue(viewData.firstName);
		formData.middleName.setValue(viewData.middleName);
		formData.lastName.setValue(viewData.lastName);
		if(viewData.phoneNumberCountryCode && viewData.contactNumber) {
			formData.phoneNumberWithCountryCode.setValue(`+${viewData.phoneNumberCountryCode} ${viewData.contactNumber}`);
		}
		formData.phoneNumberCountryCode.setValue(viewData.phoneNumberCountryCode);
		formData.appointmentType.setValue(viewData.appointmentType?.id ?? null);
		formData.stationContactNo.setValue(viewData.stationContactNumber);
    formData.room.setValue(viewData.room);
		formData.appointmentNote.setValue(viewData.appointmentNote);
		formData.patientType.setValue(null);
		formData.scheduleId.setValue(viewData.scheduleDoctorId || viewData.scheduleStationId || null);
		formData.tempHn.setValue(viewData.temp_hn);
		formData.room_number.setValue(viewData.room_details?.id_ulid ?? null);
		formData.room_name.setValue(viewData.room_details?.title ?? null);

		return formData;
	}
}
