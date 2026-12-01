import { Observable } from "rxjs";
import { map } from "rxjs/operators";
import queryString from "query-string";

import { Injectable } from "@angular/core";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import { TranslationLanguageEnum } from "@shared/enums/translation-language.enum";
import { cleanObj } from "@shared/functions";
import { setFilter } from "@shared/functions/form.functions";
import { translateFullName } from "@shared/functions/translation.functions";
import { IBase, IData, IPageableData, IRecordCount } from "@shared/models/interfaces/base/IBase";
import { IBaseV2, IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import { ICommonFilters, ICustomFilters } from "@shared/models/interfaces/base/IFilters";
import { ICommonFiltersV2, ICommonORFiltersV2, IDentalFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { IDentalFavoritesFilters } from "@shared/models/interfaces/filters/IDentalFavorites";
import {
	IScheduleMasterStaffFilters,
	ISchedulePlanFilters
} from "@shared/models/interfaces/filters/IScheduleMasterStaffFilters";
import { IAdmitRequest } from "@shared/models/interfaces/http/IAdmitRequest";
import {
	IOpdAppointment,
	IOpdOrderCount,
	IOpdPatientCounts,
	IPatientJourney,
	IPatientNewVisitStatus,
	IVisitStatus
} from "@shared/models/interfaces/http/IAppointment";
import {
	IChiefComplaintAndPresentIllness,
	IDiagnosis,
	IIcdCode,
	IPhysicalExaminationTemplate
} from "@shared/models/interfaces/http/IChiefComplaint";
import { IConsultSameVisit } from "@shared/models/interfaces/http/IConsultSameVisit";
import { IDentalFavorites } from "@shared/models/interfaces/http/IDentalFavorites";
import { IDentalTreatment } from "@shared/models/interfaces/http/IDentalTreatment";
import { IDepartment } from "@shared/models/interfaces/http/IDepartment";
import { IDiagnosisVisitHistory } from "@shared/models/interfaces/http/IDiagnosisVisitHistory";
import { IExaminationNote } from "@shared/models/interfaces/http/IExaminationNote";
import { INurseStation } from "@shared/models/interfaces/http/INurseStation";
import { IOpdCheckup } from "@shared/models/interfaces/http/IOpdCheckup";
import { IORRequest } from "@shared/models/interfaces/http/IORRequest";
import { IRoomInfo } from "@shared/models/interfaces/http/IOrRoom";
import { IPatientMedicalRecord } from "@shared/models/interfaces/http/IPatientMedicalRecord";
import { ICommonNote, IVitalBase } from "@shared/models/interfaces/http/IPatientVisitData";
import { IScheduleAppointment } from "@shared/models/interfaces/http/IScheduleAppointment";
import { IDoctorInfo } from "@shared/models/interfaces/http/IStaff";
import { ChiefComplaintPayload } from "@shared/models/payload/chief-complaint.payload";
import { ConsultSameVisitPayload, ConsultTransferPayload } from "@shared/models/payload/consult-same-visit.payload";
import { DentalTreatmentPayload } from "@shared/models/payload/dental-treatment.payload";
import { DiagnosisPayload } from "@shared/models/payload/diagnosis.payload";
import { ExaminationNotePayload } from "@shared/models/payload/examination-note.payload";
import { FavoritesDentalTreatmentPayload } from "@shared/models/payload/favorites-dental-treatment.payload";
import { IOpdDoctorAdmitRequestPayload } from "@shared/models/payload/opd-doctor-admit-request.payload";
import { IOpdDoctorAdmitRequestCancelPayload } from "@shared/models/payload/opd-doctor-admit-request-cancel.payload";
import { ORRequestPayload } from "@shared/models/payload/or-request.payload";
import { CommonNotePayload, VitalsPayload } from "@shared/models/payload/patient-data.payload";
import { PatientMedicalRecordPayload } from "@shared/models/payload/patient-medical-record.payload";
import { ReDiagnosisViewModel } from "@shared/models/view/chief-complaint.view";
import { Person } from "@shared/models/view/person.view";
import { BaseGatewayHttpService } from "@shared/services/global-services/base/base-gateway-http.service";
import { BaseHttpService } from "@shared/services/global-services/base/base-http.service";
import { NonFormularyPayload } from "@shared/models/payload/non-formulary.payload";
import { OpdCheckupPayload } from "@shared/models/payload/opd-checkup.payload";
import { INonFormularyForm } from "@shared/models/interfaces/http/INonFormularyForm";

@Injectable()
export class OpdHttpService {
	constructor(private baseHttpService: BaseHttpService, private baseGatewayHttpService: BaseGatewayHttpService) {}

	getOpdPatientListCount(
		organizationIdUlid: string,
		staffRole: string,
		filters: ICustomFilters = {}
	): Observable<number> {
		return this.baseHttpService
			.get<IBase<IRecordCount>>(
				`organizations/${organizationIdUlid}/opd-${staffRole}-patients-count`,
				setFilter(filters)
			)
			.pipe(map(response => response.data?.count || 0));
	}

	getOpdPatientList(organizationId: string, staffRole: string, filters: ICustomFilters) {
		return this.baseHttpService
			.get<IBase<IPageableData<IOpdAppointment>>>(
				`organizations/${organizationId}/opd-${staffRole}-patients`,
				setFilter(filters)
			)
			.pipe(map(response => response.data));
	}

	checkInPatient(appointmentId: string): Observable<IOpdAppointment> {
		return this.baseHttpService
			.post<IBase<IOpdAppointment>>(`appointment/${appointmentId}/check-in`, null)
			.pipe(map(response => response.data));
	}

	getCardCount(
		staffRole: string,
		organizationIdUlid: string,
		filter: ICustomFilters = {}
	): Observable<IBase<IOpdPatientCounts>> {
		return this.baseHttpService.get<IBase<IOpdPatientCounts>>(
			`organizations/${organizationIdUlid}/opd-${staffRole}-visit-count`,
			setFilter(filter)
		);
	}

	getVisitOrderCount(filters: { visit_uuids: string[] }): Observable<IBaseV2<IOpdOrderCount[]>> {
		return this.baseGatewayHttpService.post<IBaseV2<IOpdOrderCount[]>>(`order-report/count`, filters);
	}

	getNewExistingPatientTag(filters: ICustomFilters): Observable<IData<IPatientNewVisitStatus>> {
		return this.baseHttpService
			.get<IBase<IData<IPatientNewVisitStatus>>>(`patients-is-new`, setFilter(filters))
			.pipe(map(response => response?.data));
	}

	forwardToDoctor(
		visitId: string,
		payload: { doctorStaffIdUlid: string | null; doctorStationQueueIdUlid: string }
	): Observable<IVisitStatus> {
		return this.baseHttpService
			.post<IBase<IVisitStatus>>(`patient-visit/${visitId}/forward-to-doctor`, payload)
			.pipe(map(response => response?.data));
	}

	changeDoctor(visitId: string, payload: { doctorStaffIdUlid: string }): Observable<IVisitStatus> {
		return this.baseHttpService
			.post<IBase<IVisitStatus>>(`patient-visit/${visitId}/change-doctor`, payload)
			.pipe(map(response => response?.data));
	}

	patientCheckInn(visitId: string, staffRole: string, nurseStationQueueIdUlid?: string) {
		return this.baseHttpService
			.post<IBase<IVisitStatus>>(`patient-visit/${visitId}/${staffRole}-check-in`, {
				nurseStationQueueIdUlid: nurseStationQueueIdUlid
			})
			.pipe(map(response => response?.data));
	}

	mapQueueTovisit(patientId: string, visitId: string, queueId: number) {
		return this.baseHttpService
			.post<IBase<IVisitStatus>>(`patient/${patientId}/visits-queue`, {
				visitIdUlid: visitId,
				queueId: queueId
			})
			.pipe(map(response => response?.data));
	}

	getPatientJourney(visitId: string, filter: ICustomFilters = {}): Observable<IPageableData<IPatientJourney>> {
		return this.baseHttpService
			.get<IBase<IPageableData<IPatientJourney>>>(`patient-visit/${visitId}/patient-journey`, setFilter(filter))
			.pipe(map(response => response?.data));
	}

	getPatientReview(filter: ICommonFilters): Observable<IPageableData<any>> {
		return this.baseHttpService.get<IBase<IPageableData<any>>>(`patient-review`, setFilter(filter)).pipe(
			map(response => {
				const { items, ...pagination } = response.data;
				return { ...pagination, items: items };
			})
		);
	}

	getPatientVitals(patientId: string, visitId: string): Observable<IData<IVitalBase>> {
		return this.baseHttpService
			.get<IBase<IData<IVitalBase>>>(`patients/${patientId}/visits/${visitId}/vitals`)
			.pipe(map(response => response.data));
	}

	addPatientVitals(
		patientId: string,
		visitId: string,
		payload: {
			groups: VitalsPayload[];
			deletedGroups: string[];
		}
	): Observable<IData<IVitalBase>> {
		return this.baseHttpService
			.post<IBase<IData<IVitalBase>>>(`patients/${patientId}/visits/${visitId}/vitals`, payload)
			.pipe(map(response => response.data));
	}

	getAllNotes(patientId: string, visitId: string): Observable<ICommonNote[]> {
		return this.baseHttpService
			.get<IBase<ICommonNote[]>>(`patients/${patientId}/visits/${visitId}/pmd-note`)
			.pipe(map(response => response.data));
	}

	addNote(patientId: string, visitId: string, payload: CommonNotePayload): Observable<ICommonNote[]> {
		return this.baseHttpService
			.post<IBase<ICommonNote[]>>(`patients/${patientId}/visits/${visitId}/pmd-note`, payload)
			.pipe(map(response => response.data));
	}

	getNotesByType(patientId: string, visitId: string, noteType: number): Observable<ICommonNote[]> {
		return this.baseHttpService
			.get<IBase<ICommonNote[]>>(`patients/${patientId}/visits/${visitId}/pmd-note/${noteType}`)
			.pipe(map(response => response.data));
	}

	getChiefComplaintAndPresentIllness(visitIdUlid: string): Observable<IChiefComplaintAndPresentIllness> {
		return this.baseHttpService
			.get<IBase<IChiefComplaintAndPresentIllness>>(`visit/${visitIdUlid}/chief-complaint`)
			.pipe(map(response => response?.data));
	}

	addChiefComplaintAndPresentIllness(
		visitIdUlid: string,
		payload: ChiefComplaintPayload
	): Observable<IChiefComplaintAndPresentIllness> {
		return this.baseHttpService
			.post<IBase<IChiefComplaintAndPresentIllness>>(`visit/${visitIdUlid}/chief-complaint`, payload)
			.pipe(map(response => response?.data));
	}

	getRediagnosisData() {
		return this.baseHttpService.get<IBase<ReDiagnosisViewModel[]>>(`re-diagnosis`).pipe(map(response => response));
	}

	getPhysicalExaminationTemplates(orgId: string): Observable<IPageableData<IPhysicalExaminationTemplate>> {
		return this.baseHttpService
			.get<IBase<IPageableData<IPhysicalExaminationTemplate>>>(`organizations/${orgId}/physical-exm-templates`)
			.pipe(map(response => response.data));
	}

	completeVisit(visitId: string, staffRole: string, checkPendingOrders: boolean): Observable<IVisitStatus> {
		return this.baseHttpService
			.post<IBase<IVisitStatus>>(`patient-visit/${visitId}/${staffRole}-complete`, { checkPendingOrders })
			.pipe(map(response => response.data));
	}

	addDiagnosisData(visitId: string, payload: DiagnosisPayload) {
		return this.baseHttpService
			.post<IBase<{ status: boolean }>>(`patient-visits/${visitId}/diagnoses`, payload)
			.pipe(map(response => response));
	}

	getDiagnosisData(
		patientId: string,
		filters: ICommonFilters = {} as ICommonFilters
	): Observable<IPageableData<IDiagnosis>> {
		return this.baseHttpService
			.get<IBase<IPageableData<IDiagnosis>>>(`patients/${patientId}/diagnoses`, setFilter(filters))
			.pipe(map(response => response?.data));
	}

	// icd codes
	getIcdCodes(filters: ICommonFilters = {} as ICommonFilters): Observable<IPageableData<IIcdCode>> {
		return this.baseHttpService
			.get<IBase<IPageableData<IIcdCode>>>(`icd-codes`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	addFavouriteIcdCode(payload: { icdId: number }): Observable<{ status: boolean }> {
		return this.baseHttpService
			.post<IBase<{ status: true }>>(`favourite-icd-code`, payload)
			.pipe(map(response => response.data));
	}

	getFavoriteIcdCodes(filters: ICommonFilters = {} as ICommonFilters): Observable<IPageableData<IIcdCode>> {
		return this.baseHttpService
			.get<IBase<IPageableData<IIcdCode>>>(`favourite-icd-code`, setFilter(filters))
			.pipe(map(response => response?.data));
	}

	deleteFavoriteIcdCode(icdId: number): Observable<{ status: boolean }> {
		return this.baseHttpService
			.delete<IBase<{ status: true }>>(`favourite-icd-code/${icdId}`)
			.pipe(map(response => response.data));
	}

	getAllStaffs(filters: ICustomFilters = {}): Observable<IPageableData<IDepartment>> {
		return this.baseHttpService
			.getWrapper<IBase<IPageableData<IDepartment>>>(
				`staffs`,
				ErrorHandlerEnum.CORP_SETUP_DEPARTMENT_LIST,
				setFilter(filters)
			)
			.pipe(map(response => response.data));
	}

	getAllInstitutions(filters: ICustomFilters = {}): Observable<IPageableData<IDepartment>> {
		return this.baseHttpService
			.getWrapper<IBase<IPageableData<IDepartment>>>(
				`hospitals`,
				ErrorHandlerEnum.CORP_SETUP_HOSPITAL_LIST,
				setFilter(filters)
			)
			.pipe(map(response => response.data));
	}

	getAllDepartments(filters: ICustomFilters = {}): Observable<IPageableData<IDepartment>> {
		return this.baseHttpService
			.getWrapper<IBase<IPageableData<IDepartment>>>(
				`departments`,
				ErrorHandlerEnum.CORP_SETUP_DEPARTMENT_LIST,
				setFilter(filters)
			)
			.pipe(map(response => response.data));
	}

	getAllNurseStationsOverview(filters: ICustomFilters = {}): Observable<IPageableData<INurseStation>> {
		return this.baseHttpService
			.get<IBase<IPageableData<INurseStation>>>(`stations/overview`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	getAllDoctors(organizationId: string, pageConfig: ICommonFilters): Observable<IPageableData<IDoctorInfo>> {
		return this.baseHttpService
			.get<IBase<IPageableData<IDoctorInfo>>>(
				`corp-company/${organizationId}/staffs/doctors/overview`,
				setFilter(pageConfig)
			)
			.pipe(
				map(response => {
					response.data.items.map(item => {
						item.fullNameWithInitial = translateFullName(item as Person, TranslationLanguageEnum.ENGLISH);
						item.fullNameWithInitialTH = translateFullName(item as Person, TranslationLanguageEnum.THAI);
					});
					return response?.data;
				})
			);
	}

	getAllDoctorsOnDuty(payload: any): Observable<any> {
		return this.baseGatewayHttpService
			.post(`appointment/list-doctors`, payload)
			.pipe(map((response: any) => response.data));
	}

	getORFormCategories(filters: ICommonORFiltersV2) {
		return this.baseGatewayHttpService.get(`category`, setFilter(filters)).pipe(map((response: any) => response.data));
	}

	getORFormSubCategories(filters: ICommonORFiltersV2) {
		return this.baseGatewayHttpService
			.get(`sub_category`, setFilter(filters))
			.pipe(map((response: any) => response.data));
	}

	getORFormSurgeryNames(filters: ICommonORFiltersV2) {
		return this.baseGatewayHttpService
			.get(`or_request/surgery`, setFilter(filters))
			.pipe(map((response: any) => response.data));
	}

	getAllConsultTransferList(filters: ICommonORFiltersV2 | any): Observable<IDataV2<IConsultSameVisit>> {
		return this.baseGatewayHttpService
			.post<IBaseV2<IDataV2<IConsultSameVisit>>>(`consult_transfer/list`, filters)
			.pipe(map(response => response.data));
	}

	updateConsultTransfer(id: number, visitId: string, payload: ConsultSameVisitPayload): Observable<IConsultSameVisit> {
		return this.baseGatewayHttpService
			.patch<IBaseV2<IConsultSameVisit>>(`consult_transfer/${id}/${visitId}`, payload)
			.pipe(map(response => response.data));
	}

	createConsultTransfer(visitId: string, payload: ConsultTransferPayload): Observable<IConsultSameVisit> {
		return this.baseGatewayHttpService
			.post<IBaseV2<IConsultSameVisit>>(`consult_transfer/${visitId}`, payload)
			.pipe(map(response => response.data));
	}

	getORFormAnesType(filters: ICommonORFiltersV2) {
		return this.baseGatewayHttpService
			.get(`anesthesia_type`, setFilter(filters))
			.pipe(map((response: any) => response.data));
	}

	getORRoomList(filters: ICommonORFiltersV2): Observable<IDataV2<IRoomInfo>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<IRoomInfo>>>(`or_request/rooms`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	getAllORReviewList(filters: any): Observable<any> {
		return this.baseGatewayHttpService.post<any>(`or_request/or_review`, filters).pipe(map(response => response.data));
	}

	createORRequestSameVisit(payload: ORRequestPayload): Observable<IORRequest> {
		return this.baseGatewayHttpService.post<IORRequest>(`or_request`, payload).pipe(map(response => response));
	}

	deleteORequest(id: string) {
		return this.baseGatewayHttpService.delete<string>(`or_request/${id}`).pipe(map(response => response));
	}

	deleteConsultTransfer(id: string) {
		return this.baseGatewayHttpService.delete<string>(`consult_transfer/${id}/delete`).pipe(map(response => response));
	}

	updateORRequestSameVisit(id: number, payload: ORRequestPayload): Observable<string> {
		return this.baseGatewayHttpService.patch<string>(`or_request/${id}`, payload).pipe(map(response => response));
	}

	deleteExaminationImage(imageId: number): Observable<IBaseV2<string>> {
		return this.baseGatewayHttpService
			.delete<IBaseV2<string>>(`patient_order/patient_bucket/${imageId}`, {})
			.pipe(map(response => response));
	}

	getExaminationNote(visitUlid: string): Observable<{ examination_note: IExaminationNote }> {
		return this.baseGatewayHttpService
			.get<IBaseV2<{ examination_note: IExaminationNote }>>(`patient-profile/visit/${visitUlid}/examination-note`)
			.pipe(map(response => response.data));
	}

	getDiagnosis(visitUlid: string) {
		return this.baseGatewayHttpService
			.get<IBaseV2<{ examination_note: IExaminationNote }>>(`patient-profile/diagnosis/${visitUlid}`)
			.pipe(map(response => response.data));
	}

	saveExaminationNote(
		visitUlid: string,
		payload: { examination_note: ExaminationNotePayload }
	): Observable<{
		examination_note: IExaminationNote;
	}> {
		return this.baseGatewayHttpService
			.post<
				IBaseV2<{
					examination_note: IExaminationNote;
				}>
			>(`patient-profile/visit/${visitUlid}/examination-note`, payload)
			.pipe(map(response => response.data));
	}

	updateExaminationNote(
		visitUlid: string,
		payload: ExaminationNotePayload
	): Observable<{
		examination_note: IExaminationNote;
	}> {
		return this.baseGatewayHttpService
			.patch<
				IBaseV2<{
					examination_note: IExaminationNote;
				}>
			>(`patient-profile/visit/${visitUlid}/examination-note`, payload)
			.pipe(map(response => response.data));
	}

	createMedicalRecord(payload: PatientMedicalRecordPayload): Observable<IBaseV2<IPatientMedicalRecord>> {
		return this.baseGatewayHttpService
			.post<IBaseV2<IPatientMedicalRecord>>(`patient-data/medical-records`, payload)
			.pipe(map(response => response));
	}

	getAllMedicalRecords(filters: ICommonFiltersV2 | any): Observable<IDataV2<IPatientMedicalRecord>> {
		return this.baseGatewayHttpService
			.post<IBaseV2<IDataV2<IPatientMedicalRecord>>>(`patient-data/medical-records/list`, filters)
			.pipe(map(response => response.data));
	}

	getAllMedicalRecordById(recordId: number): Observable<IPatientMedicalRecord> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IPatientMedicalRecord>>(`patient-data/medical-records/${recordId}`)
			.pipe(map(response => response.data));
	}

	updatePinMedicalRecord(pinData: string, recordId: number): Observable<string> {
		return this.baseGatewayHttpService
			.patch<string>(`patient-data/medical-records/${recordId}/${pinData}`, "")
			.pipe(map(response => response));
	}

	updateMedicalRecord(id: number, payload: PatientMedicalRecordPayload): Observable<string> {
		return this.baseGatewayHttpService
			.patch<string>(`patient-data/medical-records/${id}`, payload)
			.pipe(map(response => response));
	}

	deleteMedicalRecord(recordId: number): Observable<IBaseV2<string>> {
		return this.baseGatewayHttpService
			.delete<IBaseV2<string>>(`patient-data/medical-records/${recordId}`, {})
			.pipe(map(response => response));
	}

	// *diagnosis note* //
	getDiagnosisByPatientUUID(
		patientUUID: string,
		filters: {
			search?: string;
			visit_uuid?: string;
		}
	): Observable<IDiagnosisVisitHistory[]> {
		const query = queryString.stringify(cleanObj(filters));
		return this.baseGatewayHttpService
			.get<IBaseV2<IDiagnosisVisitHistory[]>>(`patient-profile/${patientUUID}/diagnoses?${query}`)
			.pipe(map(response => response.data));
	}

	getAllFavorites(): Observable<any> {
		return this.baseGatewayHttpService
			.get<IBaseV2<any>>(`patient-profile/diagnosis-favourites`)
			.pipe(map(response => response));
	}

	postFavoritesByitem(diagnosisId: any, isFavourite: any): Observable<any> {
		return this.baseGatewayHttpService
			.post<IBase<any>>(`patient-profile/diagnosis-favourites/${diagnosisId}/?is_favourite=${isFavourite}`, {})
			.pipe(map(response => response));
	}

	patchDiagnosisLock(visitUuid: string, diagnosisId: any, isLocked: boolean): Observable<any> {
		return this.baseGatewayHttpService
			.patch<IBaseV2<any>>(`patient-profile/visit/${visitUuid}/diagnosis-lock/${diagnosisId}`, { is_locked: isLocked })
			.pipe(map(response => response));
	}

	deleteDiagnosis(visitUUID: string, diagnosisId: any): Observable<any> {
		return this.baseGatewayHttpService.delete<IBaseV2<string>>(
			`patient-profile/visit/${visitUUID}/examination-note/diagnosis/${diagnosisId}`,
			{}
		);
	}

	saveAllDentalTreatment(dentalTreatments: DentalTreatmentPayload): Observable<IBaseV2<string>> {
		return this.baseGatewayHttpService.patch<IBaseV2<string>>(`dental/treatment`, dentalTreatments);
	}

	getAllDentalTreatment(filters: IDentalFiltersV2): Observable<IDataV2<IDentalTreatment>> {
		return this.baseGatewayHttpService
			.post<IBaseV2<IDataV2<IDentalTreatment>>>(`dental/treatment`, filters)
			.pipe(map(response => response.data));
	}

	deleteDentalTreatmentById(DentalTreatmentrecordId: number): Observable<IDentalTreatment> {
		return this.baseGatewayHttpService
			.delete<IBaseV2<IDentalTreatment>>(`dental/treatment?id=${DentalTreatmentrecordId}`)
			.pipe(map(response => response.data));
	}

	getDentalAllFavorite(filters: IDentalFavoritesFilters): Observable<IDataV2<IDentalFavorites>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<IDentalFavorites>>>(`dental/favorite`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	createFavoritesForDental(
		payload: FavoritesDentalTreatmentPayload
	): Observable<IBaseV2<FavoritesDentalTreatmentPayload>> {
		return this.baseGatewayHttpService
			.patch<IBaseV2<FavoritesDentalTreatmentPayload>>(`dental/favorite`, payload)
			.pipe(map(response => response));
	}

	unDentalFavorites(filters: ICommonFiltersV2): Observable<string> {
		return this.baseGatewayHttpService
			.deleteWrapper<IBaseV2<string>>(`dental/favorite`, "", setFilter(filters))
			.pipe(map(response => response.data));
	}

	getFavoritesForDentalById(id: number): Observable<IDentalFavorites> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDentalFavorites>>(`dental/favorite/${id}`)
			.pipe(map(response => response.data));
	}

	getVitalRangeData(filters: any): Observable<IDataV2<any>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<any>>>(`or_request/vital`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	setDoctorCompleteVisit(visitId: string, payload: any) {
		return this.baseHttpService.post<IBase<string>>(`patient-visit/${visitId}/doctor-complete`, payload);
	}

	setNurseCompleteVisit(visitId: string, payload: any) {
		return this.baseHttpService.post<IBase<string>>(`patient-visit/${visitId}/nurse-complete`, payload);
	}

	printVisitSummaryReport(filters: { visitUUID: string }): Observable<IBaseV2<{ pdf: any }>> {
		return this.baseGatewayHttpService.getPDFReport(`patient_order/visitsummary/print`, setFilter(filters));
	}

	printAdmitRequest(filters: { id: number; language: number }): Observable<IBaseV2<{ pdf: any }>> {
		return this.baseGatewayHttpService.getPDFReport(`admission/print/admit-request`, setFilter(filters));
	}

	addAdmitRequest(payload: IOpdDoctorAdmitRequestPayload): Observable<number> {
		return this.baseGatewayHttpService
			.post<IBaseV2<number>>(`patient_order/admit_request`, payload)
			.pipe(map(response => response.data));
	}

	updateAdmitRequest(
		visitorUuid: string,
		admitRequestId: number,
		payload: IOpdDoctorAdmitRequestPayload
	): Observable<number> {
		return this.baseGatewayHttpService
			.patch<IBaseV2<number>>(`patient_order/admit_request/${visitorUuid}/${admitRequestId}`, payload)
			.pipe(map(response => response.data));
	}

	cancelAdmitRequest(
		visitorUuid: string,
		admitRequestId: number,
		payload: IOpdDoctorAdmitRequestCancelPayload
	): Observable<void> {
		return this.baseGatewayHttpService
			.patch<IBaseV2<void>>(`patient_order/admit_request/cancel/${visitorUuid}/${admitRequestId}`, payload)
			.pipe(map(response => response.data));
	}

	billAdmitRequest(payload: any): Observable<any> {
		return this.baseGatewayHttpService
			.patch<IBaseV2<any>>(`admission/convert`, payload)
			.pipe(map(response => response.data));
	}

	getAdmitRequests(visitUuid: string): Observable<IDataV2<IAdmitRequest>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<IAdmitRequest>>>(`patient_order/admit_requests/${visitUuid}`)
			.pipe(map(response => response.data));
	}

	getScheduledAppointmentList(filters: IScheduleMasterStaffFilters): Observable<Array<IScheduleAppointment>> {
		return this.baseGatewayHttpService
			.post<IBaseV2<Array<IScheduleAppointment>>>(`schedule-appointment/view`, filters)
			.pipe(map(response => response.data));
	}

	getScheduledStation(filters: ISchedulePlanFilters): Observable<Array<IScheduleAppointment>> {
		return this.baseGatewayHttpService
			.post<IBaseV2<Array<IScheduleAppointment>>>(`schedule-station-appointment/view`, filters)
			.pipe(map(response => response.data));
	}

	updateToOffService(patient_uuid: string, status_id: number): Observable<any> {
		return this.baseGatewayHttpService.patch<any>(`consult_transfer/update/status/${patient_uuid}/${status_id}`, {});
	}

	getCheckUpExamineDetails(payload: {
		patient_uuid: string;
		visit_uuid: string;
		check_up_type: string;
	}): Observable<IOpdCheckup> {
		return this.baseGatewayHttpService
			.post<IBaseV2<IOpdCheckup>>(`check-up/get-by-type`, payload)
			.pipe(map(response => response.data));
	}

  saveCheckUpExamineDetails(payload: OpdCheckupPayload): Observable<string> {
		return this.baseGatewayHttpService
			.patch<IBaseV2<string>>(`check-up`, payload)
			.pipe(map(response => response.data));
	}

	getOPDVisitStatusCount(organizationIdUlid: string, filters: ICommonFilters) {
		return this.baseHttpService
			.get(`organizations/${organizationIdUlid}/opd-nurse-visit-status-count/`, setFilter(filters))
			.pipe(map((response: any) => response.data));
	}
  createNonFormulary(
		payload: NonFormularyPayload
	): Observable<IBaseV2<NonFormularyPayload>> {
		return this.baseGatewayHttpService
			.post<IBaseV2<NonFormularyPayload>>(`patient_order/non-formulary`, payload)
			.pipe(map(response => response));
	}

  getFormulary(itemId: number): Observable<INonFormularyForm> {
		return this.baseGatewayHttpService
			.get(`patient_order/non-formulary/get/${itemId}`)
			.pipe(map((response: any) => response.data));
	}

  updateNonFormulary(
		payload: NonFormularyPayload
	): Observable<IBaseV2<NonFormularyPayload>> {
		return this.baseGatewayHttpService
			.patch<IBaseV2<NonFormularyPayload>>(`patient_order/non-formulary/update`, payload)
			.pipe(map(response => response));
	}
  printNonFormularyReport(filters:any): Observable<IBaseV2<{ pdf: any }>> {
		const filter = { th_lang: filters.th_lang };
		return this.baseGatewayHttpService.getPDFReport(`patient_order/non-formulary/print/${filters.id}`, setFilter(filter));
	}
}
