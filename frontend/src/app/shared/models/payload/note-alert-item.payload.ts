import { getUTCEndOfDay, getUTCStartOfDay } from "@shared/functions/date.functions";
import { NoteAlertFormDataModel } from "@shared/models/forms/note-alert.form";
import { IDeletableEntity } from "@shared/models/interfaces/base/IBase";
import { INoteDepartment, INoteNurseStation } from "@shared/models/interfaces/http/INoteAlert";
import { ConcurrencyPayload } from "@shared/models/payload/concurrency.payload";

export class NoteAlertPayload {
	items: NoteAlertItemPayload[];
	deletedItems: string[];

	static mapFromFromModel(
		formData: NoteAlertFormDataModel[],
		deletedItems: string[],
		patientId: string,
		appointmentId: string,
		visitId: string,
		isCheckedInTab: boolean
	) {
		const payload = new NoteAlertPayload();
		payload.items = formData.map(item =>
			NoteAlertItemPayload.mapFromFormModel(patientId, appointmentId, visitId, isCheckedInTab, item)
		);
		payload.deletedItems = deletedItems;
		return payload;
	}
}

export class NoteAlertItemPayload extends ConcurrencyPayload {
	noteIdUlid: string | null;
	note: string | null;
	msoDepartmentIdUlid: string | null;
	severity: number | null;
	patientIdUlid: string;
	onlyForCurrentAppt: boolean;
	onlyForCurrentVisit: boolean;
	sendToAllInstitutions: boolean;
	patientVisitIdUlid: string | null;
	patientAppointmentIdUlid: string | null;
	activeStartDateTime: string | null;
	activeEndDateTime: string | null;
	institutions: IDeletableEntity<string, string>;
	departments: IDeletableEntity<INoteDepartment, string>;
	stations: IDeletableEntity<INoteNurseStation, string>;

	static mapFromFormModel(
		patientId: string,
		appointmentId: string,
		visitId: string,
		isCheckedInTab: boolean,
		formData: NoteAlertFormDataModel
	) {
		const payload = new NoteAlertItemPayload();
		payload.noteIdUlid = formData.idUlid;
		payload.note = formData.note;
		// payload.msoDepartmentIdUlid = formData.selectedNotificationAreasId;
		payload.severity = formData.priorityId;
		payload.patientIdUlid = patientId;
		payload.sendToAllInstitutions = formData.sendToAllInstitutions;
		payload.onlyForCurrentVisit = isCheckedInTab && !!formData.onlyForCurrentAppointment;
		payload.onlyForCurrentAppt = !isCheckedInTab && !!formData.onlyForCurrentAppointment;
		payload.patientVisitIdUlid = payload.onlyForCurrentVisit ? visitId || null : null;
		payload.patientAppointmentIdUlid = payload.onlyForCurrentAppt ? appointmentId || null : null;
		payload.activeStartDateTime = formData.dateRange?.begin ? getUTCStartOfDay(formData.dateRange?.begin) : null;
		payload.activeEndDateTime = formData.dateRange?.end ? getUTCEndOfDay(formData.dateRange?.end) : null;
		payload.institutions = {
			items: formData.instituteId as string[],
			deletedItems: formData.instituteDeleteId as string[]
		};
		payload.departments = {
			items: formData.noteDepartmentObj as INoteDepartment[],
			deletedItems: formData.departmentDeletedId as string[]
		};
		payload.stations = {
			items: formData.noteNurseStationObj as INoteNurseStation[],
			deletedItems: formData.noteNurseStationDeletedId as string[]
		};
		payload.recordVersion = formData.recordVersion;
		return payload;
	}
}
