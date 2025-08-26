import { map, Observable } from "rxjs";
import { IReferralFilters } from "src/app/features/restricted-features/setting/core/interfaces/base/IFilters";
import { AutocompleteService } from "src/app/features/restricted-features/setting/core/services/base/autocomplete.service";

import { Injectable } from "@angular/core";

import { IPageableData, ISubTableData } from "../../interfaces/IBase";
import { IPaginationFilters } from "../../interfaces/IFilters";
import { ReferralPayload } from "../../models/payloads/referral.payload";
import { ReferralReportPayload } from "../../models/payloads/referral-report.payload";
import { EmployeeViewModel } from "../../models/views/employee.view";
import { PatientReferralViewModel } from "../../models/views/patient-referral.view";
import { PatientSearchViewModel } from "../../models/views/patient-search.view";
import { ReferralViewModel } from "../../models/views/referral.view";
import { ReferralByPatientViewModel } from "../../models/views/referral-by-patient.view";
import { ReferralHttpService } from "../http/referral-http.service";

@Injectable()
export class PatientReferralWrapperService {
	constructor(private httpService: ReferralHttpService, private autocompleteService: AutocompleteService) {}

	getAllReferralList(filters: IReferralFilters = {}): Observable<IPageableData<PatientReferralViewModel>> {
		return this.httpService.getAllReferralList(filters).pipe(
			map(response => {
				const { items, ...pagination } = response;
				const data = items.map(item => PatientReferralViewModel.mapFromHttpModel(item));
				return { items: data, ...pagination };
			})
		);
	}

	getEmployeeList(search: string): Observable<ISubTableData<EmployeeViewModel>> {
		return this.httpService.getEmployeeList(search).pipe(
			map(response => {
				const { items, total, page, page_size } = response;
				const data = items.map(item => EmployeeViewModel.mapFromHttpModel(item));
				return { items: data, total, page, page_size };
			})
		);
	}

	getPatientList(filters: IPaginationFilters = {}): Observable<ISubTableData<PatientSearchViewModel>> {
		return this.httpService.getPatientList(filters).pipe(
			map(response => {
				const { items, total_record, total, page, page_size } = response;
				const data = items.map(item => PatientSearchViewModel.mapFromHttpModel(item));
				return { items: data, total_record, total, page, page_size };
			})
		);
	}

	getReferralByPatient(
		patientCode: string,
		filters: IPaginationFilters = {}
	): Observable<ISubTableData<ReferralByPatientViewModel>> {
		return this.httpService.getReferralByPatient(patientCode, filters).pipe(
			map(response => {
				const { items, total, page, page_size } = response;
				const data = items.map(item => ReferralByPatientViewModel.mapFromHttpModel(item));
				return { items: data, total, page, page_size };
			})
		);
	}

	addReferral(payload: ReferralPayload): Observable<ReferralViewModel> {
		return this.httpService.addReferral(payload).pipe(map(response => ReferralViewModel.mapFromHttpModel(response)));
	}

	updatedReferral(payload: ReferralPayload, referralId: string): Observable<ReferralViewModel> {
		return this.httpService
			.updatedReferral(payload, referralId)
			.pipe(map(response => ReferralViewModel.mapFromHttpModel(response)));
	}

	getReferralDetail(referralId: string): Observable<ReferralViewModel> {
		return this.httpService
			.getReferralDetail(referralId)
			.pipe(map(response => ReferralViewModel.mapFromHttpModel(response)));
	}

	cancelStatusReferral(referralId: string): Observable<ReferralViewModel> {
		return this.httpService
			.cancelStatusReferral(referralId)
			.pipe(map(response => ReferralViewModel.mapFromHttpModel(response)));
	}

	getReportPdf(referralId: string): Observable<any> {
		return this.httpService.getReportPdf(referralId);
	}

	getReportPdfByFilter(payload: ReferralReportPayload): Observable<any> {
		return this.httpService.getReportPdfByFilter(payload);
	}
}
