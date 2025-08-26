import { Observable } from "rxjs";
import { map } from "rxjs/operators";

import { HttpParams } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { APP_SETTINGS } from "@shared/constants/app-settings";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import { UploadImageEnum } from "@shared/enums/upload-file.enum";
import { setFilter } from "@shared/functions/form.functions";
import { IBase, IData, IPageableData, IRecordCount } from "@shared/models/interfaces/base/IBase";
import { IBaseV2 } from "@shared/models/interfaces/base/IBaseV2";
import { ICommonFilters, ICustomFilters } from "@shared/models/interfaces/base/IFilters";
import { IAttachment } from "@shared/models/interfaces/http/IAttachment";
import { IPatient, IPatientCounts, IPatientSyncStatus } from "@shared/models/interfaces/http/IPatient";
import { IPersonMinified } from "@shared/models/interfaces/http/IPersonDetail";
import { IStaff } from "@shared/models/interfaces/http/IStaff";
import { PatientInfoPayload } from "@shared/models/payload/patient.payload";
import { PatientSyncPayload } from "@shared/models/payload/patient-sync.payload";
import { BaseGatewayHttpService } from "@shared/services/global-services/base/base-gateway-http.service";
import { BaseHttpService } from "@shared/services/global-services/base/base-http.service";
import { ExternalHttpService } from "@shared/services/global-services/base/external-http.service";
import { PaymentTypePayload } from "@shared/models/payload/payment-type.payload";
import { IVisit } from "@shared/models/interfaces/http/IVisit";

@Injectable()
export class PatientHttpService {
	private baseUrl = APP_SETTINGS.gateway_api_url;
	private APiPrefix = APP_SETTINGS.gateway_api_v1;

	constructor(
		private baseHttpService: BaseHttpService,
		private externalHttpService: ExternalHttpService,
		private baseGatewayHttp: BaseGatewayHttpService
	) {}

	getAllPatients(organizationId: string, filters: ICustomFilters = {}): Observable<IPageableData<IPatient>> {
		return this.baseHttpService
			.get<IBase<IPageableData<IPatient>>>(`organizations/${organizationId}/patients`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	getOrganizationStaffList(organizationId: string, filters: ICustomFilters = {}): Observable<IPageableData<IStaff>> {
		return this.baseHttpService
			.getWrapper<IBase<IPageableData<IStaff>>>(
				`corp-company/${organizationId}/staffs`,
				ErrorHandlerEnum.ORGANIZATION_STAFF,
				setFilter(filters)
			)
			.pipe(map(response => response.data));
	}

	getPatientCount(organizationId: string, filters: ICustomFilters = {}): Observable<number> {
		return this.baseHttpService
			.get<IBase<IRecordCount>>(`organizations/${organizationId}/patients-count`, setFilter(filters))
			.pipe(map(response => response.data?.count || 0));
	}

	getPatient(patientId: string): Observable<IPatient> {
		return this.baseHttpService.get<IBase<IPatient>>(`patients/${patientId}`).pipe(map(response => response.data));
	}

	deletePatient(patientId: string, payload: { deletionReason: string }): Observable<string> {
		return this.baseHttpService
			.post<IBase<string>>(`patients/${patientId}/delete`, payload)
			.pipe(map(response => response.data));
	}

	/*citizenIdAndPassportNumExists(
		organizationId: string,
		filters: ICustomFilters = {}
	): Observable<IData<IPersonMinified>> {
		return this.baseHttpService
			.get<IBase<IData<IPersonMinified>>>(
				`organizations/${organizationId}/patients/identifications/validate`,
				setFilter(filters)
			)
			.pipe(map(response => response.data));
	}*/

	checkPatientDuplicates(organizationId: string, filters: ICustomFilters = {}): Observable<IData<IPersonMinified>> {
		return this.baseHttpService
			.get<IBase<IData<IPersonMinified>>>(`organizations/${organizationId}/duplicate-patients`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	getPatientsFromCitizenOrPassportId(
		organizationId: string,
		filters: ICustomFilters = {}
	): Observable<IPageableData<{ identification: string }>> {
		return this.baseHttpService
			.get<IBase<IPageableData<string>>>(`organizations/${organizationId}/patients/identifications`, setFilter(filters))
			.pipe(
				map(response => {
					const { items, ...pagination } = response.data;
					const data = items.map(item => ({ identification: item }));
					return { ...pagination, items: data };
				})
			);
	}

	getCitizenIds(
		organizationId: string,
		filters: ICustomFilters = {}
	): Observable<IPageableData<{ citizenId: string }>> {
		return this.baseHttpService
			.get<IBase<IPageableData<{ citizenId: string }>>>(
				`organizations/${organizationId}/patients/citizen-id`,
				setFilter(filters)
			)
			.pipe(
				map(response => {
					const { items, ...pagination } = response.data;
					const data = items.map(item => ({ citizenId: item.citizenId }));
					return { ...pagination, items: data };
				})
			);
	}

	getPassports(organizationId: string, filters: ICustomFilters = {}): Observable<IPageableData<{ passport: string }>> {
		return this.baseHttpService
			.get<IBase<IPageableData<{ passport: string }>>>(
				`organizations/${organizationId}/patients/passport`,
				setFilter(filters)
			)
			.pipe(
				map(response => {
					const { items, ...pagination } = response.data;
					const data = items.map(item => ({ passport: item.passport }));
					return { ...pagination, items: data };
				})
			);
	}

	getNonThaiIds(
		organizationId: string,
		filters: ICustomFilters = {}
	): Observable<IPageableData<{ nonThaiId: string }>> {
		return this.baseHttpService
			.get<IBase<IPageableData<{ nonThaiId: string }>>>(
				`organizations/${organizationId}/patients/non-thai-id`,
				setFilter(filters)
			)
			.pipe(
				map(response => {
					const { items, ...pagination } = response.data;
					const data = items.map(item => ({ nonThaiId: item.nonThaiId }));
					return { ...pagination, items: data };
				})
			);
	}

	addPatient(payload: PatientInfoPayload): Observable<IPatient> {
		return this.baseHttpService.post<IBase<IPatient>>(`patients`, payload).pipe(map(response => response.data));
	}

	updatePatientStatus(patientId: string, payload: { patientStatus: number }): Observable<IPatient> {
		return this.baseHttpService
			.post<IBase<IPatient>>(`patients/${patientId}/update-patient-status`, payload)
			.pipe(map(response => response.data));
	}

	getMergePatientDetails(filters: ICustomFilters = {}): Observable<IData<IPatient>> {
		return this.baseHttpService
			.get<IBase<IData<IPatient>>>(`patient/merge-details`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	getAllListingCount(organizationId: string, filters: ICustomFilters = {}): Observable<IBase<IPatientCounts>> {
		return this.baseHttpService.get<IBase<IPatientCounts>>(
			`organizations/${organizationId}/registrations-count`,
			setFilter(filters)
		);
	}

	getPatientOccupation(
		organizationId: string,
		filters: ICommonFilters
	): Observable<IPageableData<{ occupation: string }>> {
		return this.baseHttpService
			.get<IBase<IPageableData<{ occupation: string }>>>(
				`organizations/${organizationId}/patients/occupation`,
				setFilter(filters)
			)
			.pipe(
				map(response => {
					const { items, ...pagination } = response.data;
					return { ...pagination, items: items };
				})
			);
	}

	getEmployeePosition(
		organizationId: string,
		filters: ICommonFilters
	): Observable<IPageableData<{ employeePosition: string }>> {
		return this.baseHttpService
			.get<IBase<IPageableData<{ employeePosition: string }>>>(
				`organizations/${organizationId}/patients/employee-position`,
				setFilter(filters)
			)
			.pipe(
				map(response => {
					const { items, ...pagination } = response.data;
					return { ...pagination, items: items };
				})
			);
	}

	getBranchEmployee(
		organizationId: string,
		filters: ICommonFilters
	): Observable<IPageableData<{ branchEmployee: string }>> {
		return this.baseHttpService
			.get<IBase<IPageableData<{ branchEmployee: string }>>>(
				`organizations/${organizationId}/patients/branch-employee`,
				setFilter(filters)
			)
			.pipe(
				map(response => {
					const { items, ...pagination } = response.data;
					return { ...pagination, items: items };
				})
			);
	}

	syncPatientData(payload: PatientSyncPayload): Observable<IPatientSyncStatus> {
		return this.baseGatewayHttp.postV2<IPatientSyncStatus>(`ext/sync/patient-data`, payload);
	}

	uploadProfilePic(formData: any): Observable<IAttachment> {
		const params = new HttpParams().append("fileUpload", "true");
		return this.baseHttpService
			.uploadFile<IAttachment>(UploadImageEnum.PATIENT, formData, params)
			.pipe(map(response => response.data));
	}

	getPatientInfoReport(params: HttpParams): Observable<IBaseV2<{ pdf: any }>> {
		return this.baseGatewayHttp.getPDFReport(`patient-print`, params);
	}

  getDepositAmount(patientId: string): Observable<{amount: number}>{
    return this.baseGatewayHttp.get<IBaseV2<{amount: number}>>(`billing/deposit/patient/${patientId}`)
    .pipe(map(response => response.data));
  }

  getOutstandAmount(patientId: string): Observable<{"Outstanding Amount": number}>{
    return this.baseGatewayHttp.get<IBaseV2<{"Outstanding Amount": number}>>(`billing/outstanding/${patientId}`)
    .pipe(map(response => response.data));
  }

  updatePatientVisitDetails(payload: {deletedItems: string[], paymentData: PaymentTypePayload[] }, patientId: string, visitId: string){
    return this.baseHttpService.post<IBaseV2<IVisit>>(`patients/${patientId}/visits/${visitId}/paymentdata`, payload).
    pipe(map(response => response.data));
  }

  updatePricingForPriorityPlan(patientId: string, visitId: string, filters: any) {
    return this.baseGatewayHttp.patch<IBaseV2<string>>(`patient_order/${patientId}/visit/${visitId}/pricing`, {}, filters)
    .pipe(map(response => response.data));
  }
}
