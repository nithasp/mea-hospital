import { BehaviorSubject, Observable, Subject } from "rxjs";

import { Injectable } from "@angular/core";
import { TranslocoService } from "@jsverse/transloco";
import { IRadio } from "@ui/controls/input-radio/input-radio.interfaces";

@Injectable()
export class RegistrationReportHelper {
	public bedList: any;

	public readonly dateChoicesRadioData: Array<IRadio> = [
		{
			value: "Current Date",
			label$: this.translocoService.selectTranslate("exact_date", {}, "report")
		},
		{
			value: "Date Range",
			label$: this.translocoService.selectTranslate("date_range", {}, "report")
		}
	];

	private _generateTriggerSubject$: Subject<REPORT_OPTIONS> = new Subject();
	private _isGeneratingBehaviorSubject$: BehaviorSubject<boolean> = new BehaviorSubject(false);

	constructor(private translocoService: TranslocoService) {}

	get generateReportTrigger$(): Observable<REPORT_OPTIONS> {
		return this._generateTriggerSubject$.asObservable();
	}

	generateReport(option: REPORT_OPTIONS): void {
		this._generateTriggerSubject$.next(option);
	}

	get isGenerating$() {
		return this._isGeneratingBehaviorSubject$.asObservable();
	}

	setIsGenerating(value: boolean) {
		this._isGeneratingBehaviorSubject$.next(value);
	}
}

export enum REPORT_OPTIONS {
	ALL_REGISTERED_PATIENT_REPORT = "ALL_REGISTERED_PATIENT_REPORT",
	MEDICAL_RECORD_BORROW_AND_RETURN_REPORT = "MEDICAL_RECORD_BORROW_AND_RETURN_REPORT",
	APPOINTMENT_REPORT = "APPOINTMENT_REPORT",
	APPOINTMENT_STATISTICS = "APPOINTMENT_STATISTICS",
	VN_REPORT = "VN_REPORT",
	ICD_DETAILS_REPORT = "ICD_DETAILS_REPORT",
	ICD_SUMMARY_REPORT = "ICD_SUMMARY_REPORT",
	AN_REPORT = "AN_REPORT",
	BED_OCCUPANCY_REPORT = "BED_OCCUPANCY_REPORT",
	ADMIT_STATISTICS_REPORT = "ADMIT_STATISTICS_REPORT",
	ORDER_ITEM_DETAILS_REPORT = "ORDER_ITEM_DETAILS_REPORT",
	ORDER_ITEM_SUMMARY_REPORT = "ORDER_ITEM_SUMMARY_REPORT",
	VISIT_STATISTICS_REPORT = "VISIT_STATISTICS_REPORT",
	PATIENT_WAIT_TIME_REPORT = "PATIENT_WAIT_TIME_REPORT",
	PATIENT_MANAGEMENT_REPORT = "PATIENT_MANAGEMENT_REPORT",
	OR_REQUEST_REPORT = "OR_REQUEST_REPORT",
	DOCTOR_ORDER_ITEM_TYPE_STATISTICS = "DOCTOR_ORDER_ITEM_TYPE_STATISTICS",
	BILLING_STATISTICS_REPORT = "BILLING_STATISTICS_REPORT",
	SUMMARY_OF_OPERATIONS_AND_EXPENSES_REPORT = "SUMMARY_OF_OPERATIONS_AND_EXPENSES_REPORT",
	VN_DETAIL_REPORT = "VN_DETAIL_REPORT",
	APPOINTMENT_DETAIL_REPORT = "APPOINTMENT_DETAIL_REPORT",
	OPD_CHECKUP_PACKAGE = "OPD_CHECKUP_PACKAGE",
	ADT_REPORT = "ADT_REPORT",
	PRE_ORDER_REPORT = "PRE_ORDER_REPORT"
}
