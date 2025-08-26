import { Observable } from "rxjs";
import { map } from "rxjs/operators";

import { Injectable } from "@angular/core";
import { setFilter } from "@shared/functions/form.functions";
import { IActionStatus, IBase, IData, IPageableData, IRecordCount } from "@shared/models/interfaces/base/IBase";
import { ICustomFilters } from "@shared/models/interfaces/base/IFilters";
import { ILog, IMergePatientLogs } from "@shared/models/interfaces/http/ILog";
import { INoteAlert, IPatientNoteCount } from "@shared/models/interfaces/http/INoteAlert";
import { NoteAlertPayload } from "@shared/models/payload/note-alert-item.payload";
import { BaseHttpService } from "@shared/services/global-services/base/base-http.service";

@Injectable()
export class NoteAlertHttpService {
	constructor(private baseHttpService: BaseHttpService) {}

	addUpdateNoteAlert(payload: NoteAlertPayload): Observable<INoteAlert> {
		return this.baseHttpService
			.post<IBase<INoteAlert>>(`patient/alert-note`, payload)
			.pipe(map(response => response.data));
	}

	patientAcknowledge(noteIdUlid: string, payload: { isAcknowledge: boolean }): Observable<INoteAlert> {
		return this.baseHttpService
			.post<IBase<INoteAlert>>(`patient/alert-note/${noteIdUlid}/acknowledge`, payload)
			.pipe(map(response => response.data));
	}

	getNoteAlertById(alertNoteId: string): Observable<INoteAlert> {
		return this.baseHttpService
			.get<IBase<INoteAlert>>(`patient/alert-note/${alertNoteId}`)
			.pipe(map(response => response.data));
	}

	getNoteAlertList(filters: ICustomFilters = {}): Observable<IPageableData<INoteAlert>> {
		return this.baseHttpService
			.get<IBase<IPageableData<INoteAlert>>>(`patient/alert-notes`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	getNoteAlertCount(filters: ICustomFilters = {}): Observable<number> {
		return this.baseHttpService
			.get<IBase<IRecordCount>>(`patient/alert-notes-count`, setFilter(filters))
			.pipe(map(response => response.data.count || 0));
	}

	getNoteAlertLogs(id: string, filters: ICustomFilters = {}): Observable<IPageableData<ILog>> {
		return this.baseHttpService
			.get<IBase<IPageableData<ILog>>>(`patient/alert-note/${id}/history`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	getPatientAllNoteHistory(patientId: string, filters: ICustomFilters = {}): Observable<IPageableData<ILog>> {
		return this.baseHttpService
			.get<IBase<IPageableData<ILog>>>(`patient/${patientId}/alert-notes/history`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	getMergeHistoryLogs(
		organization: string,
		patientId: string,
		filters: ICustomFilters = {}
	): Observable<IPageableData<IMergePatientLogs>> {
		return this.baseHttpService
			.get<IBase<IPageableData<IMergePatientLogs>>>(
				`organizations/${organization}/patient-merge/${patientId}/history`,
				setFilter(filters)
			)
			.pipe(map(response => response.data));
	}

	getPatientHistoryLogs(patientId: string, filters: ICustomFilters = {}): Observable<IPageableData<ILog>> {
		return this.baseHttpService
			.get<IBase<IPageableData<ILog>>>(`patients/${patientId}/history`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	deleteNoteAlert(alertNoteId: string, filters: ICustomFilters = {}): Observable<IActionStatus> {
		return this.baseHttpService
			.delete<IBase<IActionStatus>>(`patient/alert-note/${alertNoteId}`)
			.pipe(map(response => response.data));
	}

	patientsNoteCount(filter: ICustomFilters = {}): Observable<IData<IPatientNoteCount>> {
		return this.baseHttpService
			.get<IBase<IData<IPatientNoteCount>>>(`patient/alert-patient-notes-count`, setFilter(filter))
			.pipe(map(response => response?.data));
	}
}
