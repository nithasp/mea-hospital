import { NotePriority, PriorityIcon } from "@shared/enums/priority.enum";
import { getStartOfDay } from "@shared/functions/date.functions";
import { ConcurrencyRequest } from "@shared/models/computed-classes/concurrency";
import { INoteAlert, INotificationArea } from "@shared/models/interfaces/http/INoteAlert";
import { Person } from "@shared/models/view/person.view";
import { Status } from "@ui/shared-resources/computed-types/status.type";

export class NoteAlertViewModel extends ConcurrencyRequest {
	idUlid: string;
	note: string;
	notificationAreaId: string;
	notificationAreaLabel: string;
	priorityId: number;
	priorityLabel: string;
	priorityColor: Status;
	isAcknowledge?: boolean;
	priorityPrefix: string;
	patientCaseIdUlid: string;
	onlyForCurrentVisit: boolean;
	sendToAllInstitutions: boolean;
	validityStartDT: string;
	validityEndDT: string;
	notificationAreas: INotificationArea[];
	updatedById: string;
	updatedByValue: Person;

	static mapFromHttpModel(httpData: INoteAlert): NoteAlertViewModel {
		const viewData = new NoteAlertViewModel();
		if (httpData.idUlid) {
			viewData.idUlid = httpData.idUlid;
		}
		if (httpData.note) {
			viewData.note = httpData.note;
		}
		if (httpData.msoDepartment) {
			viewData.notificationAreaId = httpData.msoDepartment.idUlid;
			viewData.notificationAreaLabel = httpData.msoDepartment.title;
		}
		if (httpData.notificationAreas?.length) {
			viewData.notificationAreas = httpData.notificationAreas;
		}
		if (httpData.severity) {
			viewData.priorityId = httpData.severity.idInt;
			viewData.priorityLabel = httpData.severity.label;
			const { color, prefix } = setColorAndPrefix(httpData.severity.label);
			if (color && prefix) {
				viewData.priorityColor = color;
				viewData.priorityPrefix = prefix;
			}
		}
		if (httpData.patientCaseIdUlid) {
			viewData.patientCaseIdUlid = httpData.patientCaseIdUlid;
		}
		if (httpData.onlyForCurrentVisit) {
			viewData.onlyForCurrentVisit = httpData.onlyForCurrentVisit;
		}
		if (httpData.sendToAllInstitutions) {
			viewData.sendToAllInstitutions = httpData.sendToAllInstitutions;
		}
		viewData.validityStartDT = httpData.activeStartDateTime;
		viewData.isAcknowledge = httpData?.isAcknowledge;
		viewData.validityEndDT = getStartOfDay(httpData.activeEndDateTime);
		if (httpData.recordedBy) {
			viewData.updatedById = httpData.recordedBy.idUlid;
			viewData.updatedByValue = httpData.recordedBy.personDetail as Person;
		}
		viewData.updatedAt = httpData.recordedAt;
		viewData.recordVersion = httpData.recordVersion;
		return viewData;
	}
}

export const setColorAndPrefix = (label: string): { color: Status | null; prefix: string | null } => {
	if (label === NotePriority.HIGH) {
		return { color: "inactive", prefix: PriorityIcon.EMERGENCY };
	} else if (label === NotePriority.MEDIUM) {
		return { color: "danger", prefix: PriorityIcon.URGENT };
	} else if (label === NotePriority.LOW) {
		return { color: "moderate", prefix: PriorityIcon.NORMAL };
	} else {
		return { color: null, prefix: null };
	}
};
