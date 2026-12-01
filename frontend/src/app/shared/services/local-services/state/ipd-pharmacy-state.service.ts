import { Injectable } from "@angular/core";
import { ExaminationNoteViewModel } from "@shared/models/view/examination-note.view";
import { IPatientOrderOutlet } from "@shared/models/interfaces/http/IPatientOrderOutlet";
import { PatientOrderViewModel } from "@shared/models/view/patient-order.view";
import { isEqual } from "lodash";
import { BehaviorSubject } from "rxjs";
import { VisitViewModel } from "@shared/models/view/visit.view";
import { IPDPharmacyPatientOrderViewModel } from "@shared/models/view/ipd.pharmacy.orderlist.view";
import { NurseStationJavaViewModel } from "@shared/models/view/nurse-station.view";

@Injectable({ providedIn: "root" })
export class IPDPharmacyStateService {

  public _currentIPDVisit$ = new BehaviorSubject<IPDPharmacyPatientOrderViewModel | null>(null);
  public _examinationNoteData$ = new BehaviorSubject<ExaminationNoteViewModel | null>(null);
  public _currentOutletInfo$ = new BehaviorSubject<NurseStationJavaViewModel | null>(null);
  public _toggleAllergyView = new BehaviorSubject<string | null>(null);
  public _statusIds = new BehaviorSubject<number[]>([])
  public _currentVisitDetails$ = new BehaviorSubject<VisitViewModel | null>(null);
  public _medProfileStatus$ = new BehaviorSubject<boolean> (true)
  public _orderFilter$ = new BehaviorSubject<any>(null)

  get currentIPDVisit(): IPDPharmacyPatientOrderViewModel | null {
    return this._currentIPDVisit$.value;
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

  get medProfileStatus(): boolean {
    return this._medProfileStatus$.value
  }

  get currentVisitDetails(): VisitViewModel | null {
    return this._currentVisitDetails$.value;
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

  setCurrentIPDVisit(currentIPDVisit: IPDPharmacyPatientOrderViewModel | null) {
		if(!isEqual(currentIPDVisit, this.currentIPDVisit)) {
			this._currentIPDVisit$.next(currentIPDVisit);
		}
  }


  setMedProfileStatus(isActive: boolean){
      if(this._medProfileStatus$.value !== isActive){
        this._medProfileStatus$.next(isActive)
      }
  }
  triggerAllergyView(event: string | null) {
    this._toggleAllergyView.next(event);
  }



  setCurrentVisitDetails(currentVisitDetails: VisitViewModel | null) {
		if(!isEqual(currentVisitDetails, this.currentVisitDetails)) {
			this._currentVisitDetails$.next(currentVisitDetails);
		}
  }

  

}
