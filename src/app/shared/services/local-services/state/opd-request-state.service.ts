import { BehaviorSubject, Subject } from "rxjs";

import { Injectable } from "@angular/core";
import { VisitViewModel } from "@shared/models/view/visit.view";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { PatientViewModel } from "@shared/models/view/patient.view";
import { ITransactionsBill } from "@shared/models/interfaces/http/ITransactionsBill";
import { isEqual } from "lodash";

@Injectable({ providedIn: "root" })
export class OPDRequestStateService {
	public _currentOPDVisit$ = new BehaviorSubject<VisitViewModel | null>(null);
	public _visitCompleteReasonList$ = new BehaviorSubject<AutoCompleteOption<IMasterData>[]>([]);
	public visitCompleteListener$ = new Subject<boolean>();
	public nurseVisitCompleteListener$ = new Subject<{ callback: boolean; reason: string }>();
	public selectedVisitCompleteListener$ = new Subject<{ callback: boolean; reason: string }>();
	public visitCompleteUndo$ = new Subject<{ callback: boolean; reason: string }>();
	public depositAmount$ = new BehaviorSubject<number | null>(null);
	public outStandingAmount$ = new BehaviorSubject<number | null>(null);
	public _updatedVisit$ = new BehaviorSubject<any>(null);
	public _patientListFilter = new BehaviorSubject<ICommonFilters | null>(null);
	public _currentBillingPatient$ = new BehaviorSubject<PatientViewModel | null>(null);
	public _currentBillingVisitDetail$ = new BehaviorSubject<VisitViewModel | null>(null);
	public _currentTransactionBill$ = new BehaviorSubject<ITransactionsBill | null>(null);
	public _recallOutstanding$ = new BehaviorSubject<boolean>(false);
	public secondaryDoctorUuids$ = new BehaviorSubject<string[]>([]);
	public DoctorUuids$ = new BehaviorSubject<string[]>([]);
  public saveAll$ =new BehaviorSubject<boolean>(false)

	private _currentStationName = new BehaviorSubject<string | null>(null);
  public _currentConsultVisit$ =new BehaviorSubject<VisitViewModel | null>(null);
	private currentOpdTab: string;

	setRecallOutstanding(isRecallOutstanding: boolean) {
		this._recallOutstanding$.next(isRecallOutstanding);
	}

	get patientDetail$() {
		return this._currentBillingPatient$.asObservable();
	}

	get getRecallOutstanding() {
		return this._recallOutstanding$.value;
	}

	get currentOPDVisit(): VisitViewModel | null {
		return this._currentOPDVisit$.value;
	}

	setCurrentOPDVisit(visitDetail: VisitViewModel | null) {
		if(!isEqual(visitDetail, this.currentOPDVisit)) {
			this._currentOPDVisit$.next(visitDetail);
		}
	}

	get visitCompleteReasonList(): AutoCompleteOption<IMasterData>[] {
		return this._visitCompleteReasonList$.value;
	}

	setCurrentOpdStaffType(tabName: string) {
		this.currentOpdTab = tabName;
	}

	getCurrentOpdStaffType() {
		return this.currentOpdTab;
	}

	setvisitCompleteReasonList(visitCompleteReasonList: AutoCompleteOption<IMasterData>[]) {
		this._visitCompleteReasonList$.next(visitCompleteReasonList);
	}

	setPatientListFilter(filters: ICommonFilters) {
		this._patientListFilter.next(filters);
	}

	setDepositAmount(amount: number) {
		this.depositAmount$.next(amount);
	}

	setOutStandingAmount(amount: number) {
		this.outStandingAmount$.next(amount);
	}

	get outStandingAmount(): number | null {
		return this.outStandingAmount$.value;
	}

	get depositAmount() {
		return this.depositAmount$.value;
	}

	get currentBillingPatient(): PatientViewModel | null {
		return this._currentBillingPatient$.value ?? null;
	}

	setCurrentBillingPatient(patientData: PatientViewModel) {
		this._currentBillingPatient$.next(patientData);
	}

	get currentTransactionBill(): ITransactionsBill | null {
		return this._currentTransactionBill$.value;
	}

	setCurrentTransactionBill(billingData: ITransactionsBill) {
		this._currentTransactionBill$.next(billingData);
	}

	setCurrentBillingVisitDetail(visitDetail: VisitViewModel) {
		this._currentBillingVisitDetail$.next(visitDetail);
	}

	get currentBillingVisitDetail() {
		return this._currentBillingVisitDetail$.value;
	}

	setCurrentStationName(stationName: string | null) {
		this._currentStationName.next(stationName);
	}

	get currentStationName() {
		return this._currentStationName.value;
	}

	get currentStationName$() {
		return this._currentStationName.asObservable();
	}
	setSecondaryDoctorUuids(uuids: string[]) {
		this.secondaryDoctorUuids$.next(uuids);
	}
	get secondaryDoctorUuids(): string[] {
		return this.secondaryDoctorUuids$.value;
	}
	setDoctorUuids(uuids: string[]) {
		this.DoctorUuids$.next(uuids);
	}
	get DoctorUuids(): string[] {
		return this.DoctorUuids$.value;
	}
  setSaveAll(data: boolean) {
		this.saveAll$.next(data);
	}

	get getSaveAll() {
		return this.saveAll$.value;
	}
  setCurrentConsultVisit(currentOPDVisit: VisitViewModel | null) {
		this._currentConsultVisit$.next(currentOPDVisit);
	}
  get currentConsultVisit(): VisitViewModel | null {
		return this._currentConsultVisit$.value;
	}

}
