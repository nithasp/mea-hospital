import { Observable } from "rxjs";
import { map } from "rxjs/operators";

import { Injectable } from "@angular/core";
import { IActionStatus, IPageableData } from "@shared/models/interfaces/base/IBase";
import { ICustomFilters } from "@shared/models/interfaces/base/IFilters";
import { IPatientNoteCount } from "@shared/models/interfaces/http/INoteAlert";
import { NoteAlertPayload } from "@shared/models/payload/note-alert-item.payload";
import { LogViewModel } from "@shared/models/view/log.view";
import { NoteAlertViewModel } from "@shared/models/view/note-alert.view";
import { NoteAlertHttpService } from "@shared/services/local-services/http/note-alert-http.service";

@Injectable()
export class NoteAlertWrapperService {
	constructor(private noteAlertHttpService: NoteAlertHttpService) {}

	addUpdateNoteAlert(payload: NoteAlertPayload): Observable<NoteAlertViewModel> {
		return this.noteAlertHttpService
			.addUpdateNoteAlert(payload)
			.pipe(map(response => NoteAlertViewModel.mapFromHttpModel(response)));
	}

	patientAcknowledge(noteIdUlid: string, payload: { isAcknowledge: boolean }): Observable<NoteAlertViewModel> {
		return this.noteAlertHttpService
			.patientAcknowledge(noteIdUlid, payload)
			.pipe(map(response => NoteAlertViewModel.mapFromHttpModel(response)));
	}

	getNoteAlertById(alertNoteId: string): Observable<NoteAlertViewModel> {
		return this.noteAlertHttpService
			.getNoteAlertById(alertNoteId)
			.pipe(map(response => NoteAlertViewModel.mapFromHttpModel(response)));
	}

	getNoteAlertList(filters: ICustomFilters = {}): Observable<NoteAlertViewModel[]> {
		return this.noteAlertHttpService
			.getNoteAlertList(filters)
			.pipe(map(response => response.items.map(item => NoteAlertViewModel.mapFromHttpModel(item))));
	}

	getNoteAlertCount(filters: ICustomFilters = {}): Observable<number> {
		return this.noteAlertHttpService.getNoteAlertCount(filters);
	}

	getNoteAlertLogs(id: string, filters: ICustomFilters = {}): Observable<IPageableData<LogViewModel>> {
		return this.noteAlertHttpService.getNoteAlertLogs(id, filters).pipe(
			map(response => {
				const { items, ...pagination } = response;
				const noteAlertLogsData = items.map(item => LogViewModel.mapFromHttpModel(item));
				return { items: noteAlertLogsData, ...pagination };
			})
		);
	}

	getPatientAllNoteHistory(patientId: string, filters: ICustomFilters = {}): Observable<IPageableData<LogViewModel>> {
		return this.noteAlertHttpService.getPatientAllNoteHistory(patientId, filters).pipe(
			map(response => {
				const { items, ...pagination } = response;
				const noteAlertLogsData = items.map(item => LogViewModel.mapFromHttpModel(item));
				return { items: noteAlertLogsData, ...pagination };
			})
		);
	}

	getMergePatientLogs(
		organizationId: string,
		patientId: string,
		filters: ICustomFilters = {}
	): Observable<IPageableData<LogViewModel>> {
		return this.noteAlertHttpService.getMergeHistoryLogs(organizationId, patientId, filters).pipe(
			map(response => {
				const { items, ...pagination } = response;
				const noteAlertLogsData = items.map(item => LogViewModel.mapFromHttpModel(item, true));
				return { items: noteAlertLogsData, ...pagination };
			})
		);
	}

	getPatientHistoryLogs(patientId: string, filters: ICustomFilters = {}): Observable<IPageableData<LogViewModel>> {
		return this.noteAlertHttpService.getPatientHistoryLogs(patientId, filters).pipe(
			map(response => {
				const { items, ...pagination } = response;
				const noteAlertLogsData = items.map(item => LogViewModel.mapFromHttpModel(item));
				return { items: noteAlertLogsData, ...pagination };
			})
		);
	}

	deleteNoteAlert(alertNoteId: string, filters: ICustomFilters = {}): Observable<IActionStatus> {
		return this.noteAlertHttpService.deleteNoteAlert(alertNoteId);
	}

	patientsNoteCount(filter: ICustomFilters = {}): Observable<IPatientNoteCount[]> {
		return this.noteAlertHttpService.patientsNoteCount(filter).pipe(map(response => response?.items));
	}
}
