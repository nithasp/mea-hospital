import { Observable } from "rxjs";
import { map } from "rxjs/operators";
import { IReferralFilters } from "src/app/features/restricted-features/setting/core/interfaces/base/IFilters";

import { Injectable } from "@angular/core";
import { PDF_MIME_TYPE } from "@shared/constants/utility";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import { setFilter } from "@shared/functions/form.functions";

import { IEmployee } from "../../interfaces/http/IEmployee";
import { IPatientReferral } from "../../interfaces/http/IPatientReferral";
import { IPatientSearch } from "../../interfaces/http/IPatientSearch";
import { IReferral } from "../../interfaces/http/IReferral";
import { IReferralByPatient } from "../../interfaces/http/IReferralByPatient";
import { IBase, IPageableData, ISubTableData } from "../../interfaces/IBase";
import { IPaginationFilters } from "../../interfaces/IFilters";
import { ReferralPayload } from "../../models/payloads/referral.payload";
import { ReferralReportPayload } from "../../models/payloads/referral-report.payload";

import { ModuleHttpService } from "./module-http.service";

@Injectable()
export class ReferralHttpService {
	constructor(private baseHttpService: ModuleHttpService) {}

	getAllReferralList(filters: IReferralFilters = {}): Observable<IPageableData<IPatientReferral>> {
		return this.baseHttpService
			.getWrapper<IBase<IPageableData<IPatientReferral>>>(
				`list-referral`,
				ErrorHandlerEnum.CORP_SETUP_HOSPITAL_LIST,
				setFilter(filters)
			)
			.pipe(map(response => response.data));
	}

	getEmployeeList(search: string): Observable<ISubTableData<IEmployee>> {
		return this.baseHttpService
			.get<IBase<ISubTableData<IEmployee>>>(`referral/get-employee?search=${search}`)
			.pipe(map(response => response.data));
	}

	getPatientList(filters: IPaginationFilters = {}): Observable<ISubTableData<IPatientSearch>> {
		return this.baseHttpService
			.get<IBase<ISubTableData<IPatientSearch>>>(
				`referral/get-patient`,
        setFilter(filters)
			)
			.pipe(map(response => response.data));
	}

	getReferralByPatient(
		patientCode: string,
		filters: IPaginationFilters = {}
	): Observable<ISubTableData<IReferralByPatient>> {
		return this.baseHttpService
			.getWrapper<IBase<ISubTableData<IReferralByPatient>>>(
				`referral/list-referral/${patientCode}`,
				ErrorHandlerEnum.CORP_SETUP_HOSPITAL_LIST,
				setFilter(filters)
			)
			.pipe(map(response => response.data));
	}

	addReferral(payload: ReferralPayload): Observable<IReferral> {
		return this.baseHttpService
			.post<IBase<IReferral>>(`referral/save-data`, payload)
			.pipe(map(response => response.data));
	}

	updatedReferral(payload: ReferralPayload, referralId: string): Observable<IReferral> {
		return this.baseHttpService
			.post<IBase<IReferral>>(`referral/edit/${referralId}`, payload)
			.pipe(map(response => response.data));
	}

	getReferralDetail(referralId: string): Observable<IReferral> {
		return this.baseHttpService
			.get<IBase<IReferral>>(`referral/view/${referralId}`)
			.pipe(map(response => response.data));
	}

	cancelStatusReferral(referralId: string): Observable<IReferral> {
		return this.baseHttpService
			.get<IBase<IReferral>>(`referral/update-status-referral/${referralId}`)
			.pipe(map(response => response.data));
	}

	getReportPdf(id: string): Observable<any> {
		return this.baseHttpService.getDocument(PDF_MIME_TYPE, `referral/generate-doc/${id}`);
	}

	getReportPdfByFilter(payload: ReferralReportPayload): Observable<any> {
		return this.baseHttpService.postDocument(PDF_MIME_TYPE, `referral/report-referral`, payload);
	}
}
