import { Injectable } from "@angular/core";
import { ExaminationNoteViewModel } from "@shared/models/view/examination-note.view";
import { IPatientOrderOutlet } from "@shared/models/interfaces/http/IPatientOrderOutlet";
import { PatientOrderViewModel } from "@shared/models/view/patient-order.view";
import { isEqual } from "lodash";
import { BehaviorSubject } from "rxjs";
import { VisitViewModel } from "@shared/models/view/visit.view";
import { NurseStationJavaViewModel } from "@shared/models/view/nurse-station.view";

@Injectable({ providedIn: "root" })
export class OPDPharmacyStateService {

  public _currentOPDVisit$ = new BehaviorSubject<PatientOrderViewModel | null>(null);
  public _examinationNoteData$ = new BehaviorSubject<ExaminationNoteViewModel | null>(null);
  public _currentOutletInfo$ = new BehaviorSubject<NurseStationJavaViewModel | null>(null);
  public _toggleAllergyView = new BehaviorSubject<string | null>(null);
  public _statusIds = new BehaviorSubject<number[]>([])
  public _currentVisitDetails$ = new BehaviorSubject<VisitViewModel | null>(null);


  get currentOPDVisit(): PatientOrderViewModel | null {
    return this._currentOPDVisit$.value;
  }

  setCurrentOPDVisit(currentOPDVisit: PatientOrderViewModel | null) {
		if(!isEqual(currentOPDVisit, this.currentOPDVisit)) {
			this._currentOPDVisit$.next(currentOPDVisit);
		}
  }

  get examinationNoteData(): ExaminationNoteViewModel | null {
    return this._examinationNoteData$.value;
  }


  get currentOutlet():NurseStationJavaViewModel | null {
    return this._currentOutletInfo$.value;
  }

  get selectedStatus(): number[] {
   return this._statusIds.value;
  }

  get currentOutletInfo():NurseStationJavaViewModel | null {
    return this._currentOutletInfo$.value;
  }

  setCurrentOutletInfo(outlet:NurseStationJavaViewModel | null){
    if(!isEqual(outlet, this.currentOutlet)) {
			this._currentOutletInfo$.next(outlet);
		}
  }

  setStatusIds(statusIds:number[]){
    if(!isEqual(statusIds, this.selectedStatus)) {
          this._statusIds.next(statusIds);
    }
  }

  setExaminationNoteData(examinationData: ExaminationNoteViewModel | null){
		if(!isEqual(examinationData, this.examinationNoteData)) {
      this._examinationNoteData$.next(examinationData);
    }
  }

  triggerAllergyView(event: string | null) {
    this._toggleAllergyView.next(event);
  }

	get currentVisitDetails(): VisitViewModel | null {
    return this._currentVisitDetails$.value;
  }

  setCurrentVisitDetails(currentVisitDetails: VisitViewModel | null) {
		if(!isEqual(currentVisitDetails, this.currentVisitDetails)) {
			this._currentVisitDetails$.next(currentVisitDetails);
		}
  }

}
