import { Person } from "@shared/models/view/person.view";

export class NoteAlertDrawerData {
	personId: string;
	personDetail: Person;
	currentOAId: string;
	appointmentId: string;
	visitId: string;
	showAllowVisitRestriction: boolean;
	showFullHeight: boolean;
	hasWriteAccess: boolean;
	isCheckedInTab: boolean;
	isMergeHistoryLog: boolean;
	isPageSubHeader?: boolean;
	allowVisitRestriction: boolean;
	selectedDrawerPanel: string;
}

export class HistoryLogDrawer {
	personId: string;
	personDetail: Person;
	hasWriteAccess: boolean;
	isCheckedInTab: boolean;
	showFullHeight: boolean;
	currentOAId: string;
	appointmentId: string;
	visitId: string;
	historyType: string;
	isMergeHistoryLog: boolean;
	isPageSubHeader?: boolean;
	allowVisitRestriction: boolean;
	organizationId: string;
}
