import { FormControl, Validators } from "@angular/forms";
import { IConcurrencyRequest } from "@shared/models/interfaces/base/IConcurrency";
import { INoteDepartment, INoteNurseStation } from "@shared/models/interfaces/http/INoteAlert";
import { NoteAlertViewModel, setColorAndPrefix } from "@shared/models/view/note-alert.view";
import { Status } from "@ui/shared-resources/computed-types/status.type";

interface IDateRange {
	begin: string;
	end: string;
}

interface INoteAlertForm {
	idUlid: FormControl<string | null> | string | null;
	note: FormControl<string | null> | string | null;
	selectedNotificationAreasId: FormControl<string | null> | string | null;
	selectedNotificationAreasLabel: FormControl<string | null> | string | null;
	onlyForCurrentAppointment: FormControl<boolean | null> | boolean | null;
	sendToAllInstitutions: FormControl<boolean> | boolean;
	dateRange: FormControl<IDateRange | null> | IDateRange | null;
	validityStartDT: FormControl<string | null> | string | null;
	validityEndDT: FormControl<string | null> | string | null;
	priorityId: FormControl<number | null> | number | null;
	priorityLabel: FormControl<string | null> | string | null;
	recordVersion?: FormControl<number | null> | number;
	msoTypeId: FormControl<number | null> | number | null;
	msoTypeValue: FormControl<string | null> | string | null;
	instituteId: FormControl<string[] | null> | string[] | null;
	instituteDeleteId: FormControl<string[] | null> | string[] | null;
	instituteName: FormControl<string[] | null> | string[] | null;
	nursingStation: FormControl<string[] | null> | string[] | null;
	nursingStationValue: FormControl<string[] | null> | string[] | null;
	noteDepartmentObj: FormControl<INoteDepartment[] | null> | INoteDepartment[] | null;
	noteNurseStationObj: FormControl<INoteNurseStation[] | null> | INoteNurseStation[] | null;
}

export class NoteAlertForm implements INoteAlertForm {
	idUlid = new FormControl<string | null>(null);
	note = new FormControl<string | null>(null);
	selectedNotificationAreasId = new FormControl<string | null>(null);
	selectedNotificationAreasLabel = new FormControl<string | null>(null);
	onlyForCurrentAppointment = new FormControl<boolean | null>(false, { nonNullable: true });
	sendToAllInstitutions = new FormControl<boolean>(true, { nonNullable: true });
	dateRange = new FormControl<IDateRange | null>(null);
	validityStartDT = new FormControl<string | null>(null);
	validityEndDT = new FormControl<string | null>(null);
	priorityId = new FormControl<number | null>(null);
	priorityLabel = new FormControl<string | null>(null);
	recordVersion = new FormControl<number | null>(null);
	msoTypeId = new FormControl<number | null>(null);
	msoTypeValue = new FormControl<string | null>("");
	instituteId = new FormControl<string[] | null>(null, [Validators.required]);
	instituteDeleteId = new FormControl<string[] | null>(null);
	instituteName = new FormControl<string[] | null>(null);
	departmentId = new FormControl<string[] | null>(null);
	departmentDeletedId = new FormControl<string[] | null>(null);
	departmentName = new FormControl<string[] | null>(null);
	noteDepartmentObj = new FormControl<INoteDepartment[] | null>(null);
	noteNurseStationObj = new FormControl<INoteNurseStation[] | null>(null);
	noteNurseStationDeletedId = new FormControl<string[] | null>(null);
	nursingStation = new FormControl<string[] | null>(null);
	nursingStationValue = new FormControl<string[] | null>(null);
}

export class NoteAlertFormDataModel implements INoteAlertForm, IConcurrencyRequest {
	idUlid: string | null;
	note: string;
	selectedNotificationAreasId: string | null;
	selectedNotificationAreasLabel: string | null;
	onlyForCurrentAppointment: boolean | null;
	sendToAllInstitutions: boolean;
	dateRange: IDateRange | null;
	validityStartDT: string | null;
	validityEndDT: string | null;
	priorityId: number | null;
	priorityLabel: string | null;
	recordVersion?: number;
	instituteId: string[] | null;
	instituteDeleteId: string[] | null;
	instituteName: string[] | null;
	departmentId: string[] | null;
	departmentName: string[] | null;
	departmentDeletedId: string[] | null;
	nursingStation: string[] | null;
	nursingStationValue: string[] | null;
	msoTypeId: number | null;
	noteDepartmentObj: INoteDepartment[] | null;
	noteNurseStationDeletedId: string[] | null;
	noteNurseStationObj: INoteNurseStation[] | null;
	msoTypeValue: string | null;
	priorityColor: Status;
	priorityPrefix: string;

	static mapFromViewModel(viewData: NoteAlertViewModel): NoteAlertFormDataModel {
		const formData = new NoteAlertFormDataModel();
		formData.idUlid = viewData.idUlid;
		formData.note = viewData.note;
		formData.selectedNotificationAreasId = viewData.notificationAreaId;
		formData.selectedNotificationAreasLabel = viewData.notificationAreaLabel;
		formData.onlyForCurrentAppointment = viewData.onlyForCurrentVisit;
		formData.instituteId = viewData?.notificationAreas?.length
			? [...new Set(viewData.notificationAreas.map(i => i.msoInstitutionIdUlid).filter(item => !!item))]
			: [];
		formData.departmentId = viewData?.notificationAreas?.length
			? [...new Set(viewData.notificationAreas.map(i => i.msoDeptIdUlid).filter(item => !!item))]
			: [];
		formData.nursingStation = viewData?.notificationAreas?.length
			? [...new Set(viewData.notificationAreas.map(i => i.msoNurseStationIdUlid).filter(item => !!item))]
			: [];
		formData.sendToAllInstitutions = viewData.sendToAllInstitutions || false;
		formData.validityStartDT = viewData.validityStartDT;
		formData.validityEndDT = viewData.validityEndDT;
		formData.dateRange = { begin: viewData.validityStartDT, end: viewData.validityEndDT };
		formData.priorityId = viewData.priorityId;
		formData.priorityLabel = viewData.priorityLabel;
		const { color, prefix } = setColorAndPrefix(viewData.priorityLabel);
		if (color && prefix) {
			formData.priorityColor = color;
			formData.priorityPrefix = prefix;
		}
		formData.recordVersion = viewData.recordVersion;
		return formData;
	}
}
