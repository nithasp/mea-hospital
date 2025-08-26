import { BehaviorSubject, Subject } from "rxjs";

import { Injectable } from "@angular/core";
import { HistoryLogDrawer, NoteAlertDrawerData } from "@shared/models/computed-classes/NoteAlertDrawerData";
import { IPatientNoteCount } from "@shared/models/interfaces/http/INoteAlert";
import { NoteAlertViewModel } from "@shared/models/view/note-alert.view";
import { VisitViewModel } from "@shared/models/view/visit.view";

@Injectable({
	providedIn: "root"
})
export class NoteAlertStateService {
	onClickDrawerToggle$ = new Subject<{ patientId: string }>();
	noteAlertDrawerToggle$ = new Subject<NoteAlertDrawerData>();
	historyLogDrawerToggle$ = new Subject<HistoryLogDrawer>();
	manageFormDrawerToggle$ = new Subject<boolean>();
	noteAlertSave$ = new Subject<boolean>();

	noteAlertCountUpdate$ = new Subject<IPatientNoteCount>();

	noteAlertAddHandler$ = new Subject<boolean>();
	noteAlertEditHandler$ = new Subject<{ noteAlertViewModel: NoteAlertViewModel; patientId: string; index: number }>();
	noteAlertDeleteHandler$ = new Subject<{ noteAlertViewModel: NoteAlertViewModel; index: number }>();
	noteAlertHistoryHandler$ = new Subject<{ noteAlertViewModel: NoteAlertViewModel }>();

  reloadPatientBanner$ = new Subject<boolean>();

  patientVisitDetails$ =  new BehaviorSubject<VisitViewModel | null>( null);
}
