import { EMPTY, Observable } from "rxjs";
import { map } from "rxjs/operators";

import { Injectable } from "@angular/core";
import { StaffTypeEnum } from "@shared/enums/staff-type.enum";
import { IPageableData } from "@shared/models/interfaces/base/IBase";
import { IBaseV2, IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import { ICommonFilters, ICustomFilters } from "@shared/models/interfaces/base/IFilters";
import { ICommonFiltersV2, ICommonORFiltersV2, IDentalFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { IDentalFavoritesFilters } from "@shared/models/interfaces/filters/IDentalFavorites";
import {
	IScheduleMasterStaffFilters,
	ISchedulePlanFilters
} from "@shared/models/interfaces/filters/IScheduleMasterStaffFilters";
import { IOpdOrderCount, IOpdPatientCounts, IVisitStatus } from "@shared/models/interfaces/http/IAppointment";
import { ICategory, ISubCategory } from "@shared/models/interfaces/http/ICategory";
import { IIcdCode, IPhysicalExaminationTemplate } from "@shared/models/interfaces/http/IChiefComplaint";
import { IConsultSameVisit } from "@shared/models/interfaces/http/IConsultSameVisit";
import { IDepartment } from "@shared/models/interfaces/http/IDepartment";
import { IDoctorDutySchedule } from "@shared/models/interfaces/http/IDoctorDutySchedule";
import { INurseStation } from "@shared/models/interfaces/http/INurseStation";
import { IORRequest, ORAnesType, ORSurgeryName } from "@shared/models/interfaces/http/IORRequest";
import { IORReviews } from "@shared/models/interfaces/http/IORReviews";
import { IRoomInfo } from "@shared/models/interfaces/http/IOrRoom";
import { IDoctorInfo } from "@shared/models/interfaces/http/IStaff";
import { ChiefComplaintPayload } from "@shared/models/payload/chief-complaint.payload";
import { ConsultSameVisitPayload, ConsultTransferPayload } from "@shared/models/payload/consult-same-visit.payload";
import { DentalTreatmentPayload } from "@shared/models/payload/dental-treatment.payload";
import { ExaminationNotePayload } from "@shared/models/payload/examination-note.payload";
import { FavoritesDentalTreatmentPayload } from "@shared/models/payload/favorites-dental-treatment.payload";
import { IOpdDoctorAdmitRequestPayload } from "@shared/models/payload/opd-doctor-admit-request.payload";
import { IOpdDoctorAdmitRequestCancelPayload } from "@shared/models/payload/opd-doctor-admit-request-cancel.payload";
import { ORRequestPayload } from "@shared/models/payload/or-request.payload";
import { CommonNotePayload, VitalsPayload } from "@shared/models/payload/patient-data.payload";
import { PatientMedicalRecordPayload } from "@shared/models/payload/patient-medical-record.payload";
import { OpdAppointmentViewModel, PatientJourneyView } from "@shared/models/view/appointment.view";
import {
	ChiefComplaintViewModel,
	DiagnosisViewModel,
	ReDiagnosisViewModel
} from "@shared/models/view/chief-complaint.view";
import { DentalFavoritesViewModal } from "@shared/models/view/dental-favorites.view";
import { DentalTreatmentViewModel } from "@shared/models/view/dental-treatment.view";
import { ExaminationNoteViewModel } from "@shared/models/view/examination-note.view";
import { CommonNoteView } from "@shared/models/view/nurse-note.view";
import { OpdCheckupViewModel } from "@shared/models/view/opd-checkup.view";
import {
	IOpdDoctorAdmitRequestView,
	OpdDoctorAdmitRequestView
} from "@shared/models/view/opd-doctor-admit-request.view";
import { ORRequestViewModel } from "@shared/models/view/or-request.view";
import { ORReviewsViewModel } from "@shared/models/view/or-reviews.view";
import { PatientViewModel } from "@shared/models/view/patient.view";
import { PatientMedicalRecordViewModel } from "@shared/models/view/patient-medical-record.view";
import { ScheduleAppointmentViewModal } from "@shared/models/view/schedule-appointment.view";
import { VisitViewModel } from "@shared/models/view/visit.view";
import { VitalsBaseView } from "@shared/models/view/vitals.view";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { OpdHttpService } from "@shared/services/local-services/http/opd-http.service";
import { StaffWrapperService } from "@shared/services/local-services/wrapper/staff-wrapper.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

import { CompanyWrapperService } from "./company-wrapper.service";
import { NonFormularyPayload } from "@shared/models/payload/non-formulary.payload";
import { NonFormularyViewModel } from "@shared/models/view/non-formulary.view";
import { OpdCheckupPayload } from "@shared/models/payload/opd-checkup.payload";

@Injectable()
export class OpdWrapperService {
	private currentVisitDetail: VisitViewModel;
	public organizationID: string;
	public filterConfigFilter: ICommonFilters;
	public medicalStaffId: any;

	constructor(
		private opdHttpService: OpdHttpService,
		private autocompleteService: AutocompleteService,
		private companyWrapperService: CompanyWrapperService,
		private masterDataService: MasterDataService,
		private sharedWrapperService: SharedWrapperService,
		private staffWrapperService: StaffWrapperService
	) {}

	setCurrentVisit(visitDetail: VisitViewModel) {
		this.currentVisitDetail = visitDetail;
	}

	getCurrentVisit(): VisitViewModel {
		return this.currentVisitDetail;
	}

	// Note: Do not remove or use below function
	setCurrentPatient(patientDetail: PatientViewModel) {
		const currentPatientDetail = patientDetail;
	}

	getOpdPatientListCount(
		organizationIdUlid: string,
		staffRole: string,
		filters: ICustomFilters = {}
	): Observable<number> {
		return this.opdHttpService.getOpdPatientListCount(organizationIdUlid, staffRole, filters);
	}

	getOpdPatientList(
		organizationId: string,
		staffRole: string,
		filters: ICustomFilters = {}
	): Observable<IPageableData<OpdAppointmentViewModel>> {
		return this.opdHttpService.getOpdPatientList(organizationId, staffRole, filters).pipe(
			map(response => {
				const { items, ...pagination } = response;
				const data = items.map(item => OpdAppointmentViewModel.mapFromHttpModel(item));
				return { items: data, ...pagination };
			})
		);
	}

	getCardCount(staffRole: string, organizationId: string, filter: ICustomFilters = {}): Observable<IOpdPatientCounts> {
		return this.opdHttpService.getCardCount(staffRole, organizationId, filter).pipe(map(response => response?.data));
	}

	checkInPatient(appointmentId: string): Observable<OpdAppointmentViewModel> {
		return this.opdHttpService
			.checkInPatient(appointmentId)
			.pipe(map(response => OpdAppointmentViewModel.mapFromHttpModel(response)));
	}

	getVisitOrderCount(filters: { visit_uuids: string[] }): Observable<IOpdOrderCount[]> {
		return this.opdHttpService.getVisitOrderCount(filters).pipe(map(response => response?.data));
	}

	getNewExistingPatientTag(filters: ICustomFilters = {}) {
		return this.opdHttpService.getNewExistingPatientTag(filters).pipe(map(response => response?.items));
	}

	forwardToDoctor(
		visitId: string,
		payload: { doctorStaffIdUlid: string | null; doctorStationQueueIdUlid: string }
	): Observable<IVisitStatus> {
		return this.opdHttpService.forwardToDoctor(visitId, payload).pipe(map(response => response));
	}

	changeDoctor(visitId: string, payload: { doctorStaffIdUlid: string }): Observable<IVisitStatus> {
		return this.opdHttpService.changeDoctor(visitId, payload).pipe(map(response => response));
	}

	patientCheckInn(visitId: string, staffRole: string, nurseStationQueueIdUlid?: string): Observable<IVisitStatus> {
		return this.opdHttpService
			.patientCheckInn(visitId, staffRole, nurseStationQueueIdUlid)
			.pipe(map(response => response));
	}

	mapQueueTovisit(patientId: string, visitId: string, queueId: number): Observable<any> {
		return this.opdHttpService.mapQueueTovisit(patientId, visitId, queueId).pipe(map(response => response));
	}

	getPatientJourney(visitId: string, filter: ICustomFilters = {}): Observable<IPageableData<PatientJourneyView>> {
		return this.opdHttpService.getPatientJourney(visitId, filter).pipe(
			map(response => {
				const { items, ...pagination } = response;
				const data = items.map(item => PatientJourneyView.mapForViewModel(item));
				return { items: data, ...pagination };
			})
		);
	}

	getPatientReview(filters: ICommonFilters): Observable<IPageableData<any>> {
		return this.opdHttpService.getPatientReview(filters).pipe(
			map(response => {
				const { items, ...pagination } = response;
				const data = items.map(item => PatientJourneyView.mapForViewModel(item));
				return { items: data, ...pagination };
			})
		);
	}

	getChiefComplaintAndPresentIllness(visitId: string): Observable<ChiefComplaintViewModel> {
		return this.opdHttpService
			.getChiefComplaintAndPresentIllness(visitId)
			.pipe(map(response => ChiefComplaintViewModel.mapForViewModel(response)));
	}

	addChiefComplaintAndPresentIllness(visitId: string, payload: ChiefComplaintPayload) {
		return this.opdHttpService
			.addChiefComplaintAndPresentIllness(visitId, payload)
			.pipe(map(response => ChiefComplaintViewModel.mapForViewModel(response)));
	}

	getPatientVitals(patientId: string, visitId: string): Observable<VitalsBaseView[]> {
		return this.opdHttpService
			.getPatientVitals(patientId, visitId)
			.pipe(map(response => response.items.map(item => VitalsBaseView.mapFromHttpModel(item))));
	}

	addPatientVitals(
		patientId: string,
		visitId: string,
		payload: {
			groups: VitalsPayload[];
			deletedGroups: string[];
		}
	): Observable<VitalsBaseView[]> {
		return this.opdHttpService
			.addPatientVitals(patientId, visitId, payload)
			.pipe(map(response => response.items.map(item => VitalsBaseView.mapFromHttpModel(item))));
	}

	getAllNotes(patientId: string, visitId: string): Observable<CommonNoteView[]> {
		return this.opdHttpService
			.getAllNotes(patientId, visitId)
			.pipe(map(response => response.map(item => CommonNoteView.mapFromHttpModel(item))));
	}

	addNote(patientId: string, visitId: string, payload: CommonNotePayload): Observable<CommonNoteView[]> {
		return this.opdHttpService
			.addNote(patientId, visitId, payload)
			.pipe(map(response => response.map(item => CommonNoteView.mapFromHttpModel(item))));
	}

	getNotesByType(patientId: string, visitId: string, noteType: number): Observable<CommonNoteView[]> {
		return this.opdHttpService
			.getNotesByType(patientId, visitId, noteType)
			.pipe(map(response => response.map(item => CommonNoteView.mapFromHttpModel(item))));
	}

	getRediagnosisData(): Observable<ReDiagnosisViewModel[]> {
		return this.opdHttpService.getRediagnosisData().pipe(map(response => response?.data));
	}

	getPhysicalExaminationTemplate(orgId: string): Observable<Array<AutoCompleteOption<IPhysicalExaminationTemplate>>> {
		return this.autocompleteService.getAutocompleteOptions<IPhysicalExaminationTemplate>(
			this.opdHttpService.getPhysicalExaminationTemplates(orgId),
			item => AutoCompleteOption.mapData<IPhysicalExaminationTemplate>(item, ["IdUlid"], ["title"])
		);
	}

	completeVisit(visitId: string, staffRole: string, checkPendingOrders: boolean): Observable<IVisitStatus> {
		return this.opdHttpService.completeVisit(visitId, staffRole, checkPendingOrders);
	}

	addDiagnosisData(visitId: string, payload: any) {
		return this.opdHttpService.addDiagnosisData(visitId, payload).pipe(map(response => response));
	}

	getDiagnosisData(patientId: string, filters: ICommonFilters): Observable<IPageableData<DiagnosisViewModel>> {
		return this.opdHttpService.getDiagnosisData(patientId, filters).pipe(
			map(response => {
				const { items, ...pagination } = response;
				const data = items.map(item => DiagnosisViewModel.mapForViewModel(item));
				return { items: data, ...pagination };
			})
		);
	}

	getDiagnosis(visitId: string): Observable<any> {
		return this.opdHttpService.getDiagnosis(visitId).pipe(map(response => response));
	}

	// icd codes

	getAutocompleteIcd(filters: ICommonFilters): Observable<Array<AutoCompleteOption<IIcdCode>>> {
		return this.autocompleteService.getAutocompleteOptions<IIcdCode>(
			this.opdHttpService.getIcdCodes(filters),
			(
				item // @ts-ignore
			) => AutoCompleteOption.mapData<IIcdCode>(item, ["id"], ["name"])
		);
	}

	addFavouriteIcdCode(payload: { icdId: number }): Observable<{ status: boolean }> {
		return this.opdHttpService.addFavouriteIcdCode(payload);
	}

	getFavoriteIcdCodesAutoComplete(
		filters: ICommonFilters = {} as ICommonFilters
	): Observable<Array<AutoCompleteOption<IIcdCode>>> {
		return this.autocompleteService.getAutocompleteOptions<IIcdCode>(
			this.opdHttpService.getFavoriteIcdCodes(filters),
			(
				item // @ts-ignore
			) => AutoCompleteOption.mapData<IIcdCode>(item, ["id"], ["name"])
		);
	}

	deleteFavoriteIcdCode(icdId: number): Observable<{ status: boolean }> {
		return this.opdHttpService.deleteFavoriteIcdCode(icdId);
	}

	getAllHospitalsForAutoComplete(filters: ICustomFilters = {}): Observable<Array<AutoCompleteOption<IDepartment>>> {
		return this.autocompleteService.getAutocompleteOptions<IDepartment>(
			this.opdHttpService.getAllInstitutions(filters),
			item => AutoCompleteOption.mapData<IDepartment>(item, ["idUlid"], ["title"])
		);
	}

	getDepartmentForAutoComplete(filters: ICustomFilters = {}): Observable<Array<AutoCompleteOption<IDepartment>>> {
		return this.autocompleteService.getAutocompleteOptions<IDepartment>(
			this.opdHttpService.getAllDepartments(filters),
			item => AutoCompleteOption.mapData<IDepartment>(item, ["idUlid"], ["title"])
		);
	}

	getAllNurseStationsForAutoComplete(
		filters: ICustomFilters = {}
	): Observable<Array<AutoCompleteOption<INurseStation>>> {
		return this.autocompleteService.getAutocompleteOptions(
			this.opdHttpService.getAllNurseStationsOverview(filters),
			item => AutoCompleteOption.mapData<INurseStation>(item, ["idUlid"], ["title"])
		);
	}

	getStationAutoCompleteFilter(filters: any = {}) {
		let contenItems: any[] = [];
		this.opdHttpService
			.getAllNurseStationsOverview(filters)
			.pipe(
				map((response: any) => {
					if (response && response.items) {
						response.items.map((item: any) => {
							contenItems.push({
								label: item.title,
								value: item.title,
								id: item.idUlid,
								data: item
							});
						});
					}
				})
			)
			.subscribe();
		return contenItems;
	}

	getStationAutoCompleteAppointMentFilter(filters: any = {}) {
		return this.opdHttpService.getAllNurseStationsOverview(filters);
	}

	getDepartmentAutoCompleteFilter(filters: ICustomFilters = {}) {
		let contenItems: any[] = [];
		this.opdHttpService
			.getAllDepartments(filters)
			.pipe(
				map((response: any) => {
					if (response && response.items) {
						response.items.map((item: any) => {
							contenItems.push({
								label: item.title,
								value: item.title,
								id: item.idUlid,
								data: item
							});
						});
					}
				})
			)
			.subscribe();
		return contenItems;
	}

	getCompanyDetails() {
		this.companyWrapperService.getFirstCompanyDetails().subscribe({
			next: (data: any) => {
				if (!data?.idUlid) {
					return;
				}
				this.organizationID = data?.idUlid;
			},
			complete: () => console.log("organizationID")
		});
	}

	getDoctorAutocompleteFilters(filters: ICommonFilters) {
		this.getCompanyDetails();
		let contenItems: any[] = [];
		this.opdHttpService
			.getAllDoctors(this.organizationID, filters)
			.pipe(
				map((response: any) => {
					if (response && response.items) {
						response.items.map((item: any) => {
							contenItems.push({
								label: item.fullNameWithInitial,
								value: item.fullNameWithInitial,
								id: item.idUlid,
								data: item
							});
						});
					}
				})
			)
			.subscribe();
		return contenItems;
	}

	getAllDoctorListForAutocomplete(
		organizationId: string,
		pageConfig: ICommonFilters
	): Observable<Array<AutoCompleteOption<IDoctorInfo>>> {
		if (!organizationId && !pageConfig.q.filters?.department) {
			return EMPTY;
		}
		return this.autocompleteService.getAutocompleteOptions<IDoctorInfo>(
			this.opdHttpService.getAllDoctors(organizationId, pageConfig),
			item =>
				AutoCompleteOption.mapData<IDoctorInfo>(item, ["idUlid"], ["fullNameWithInitial"], ["fullNameWithInitialTH"])
		);
	}

	getAllDoctorOfDutyListForAutocomplete(payload: any) {
		return this.autocompleteService.getAutocompleteOptionsV2<IDoctorDutySchedule>(
			this.opdHttpService.getAllDoctorsOnDuty(payload),
			item => AutoCompleteOption.mapData<IDoctorDutySchedule>(item, ["doctor_uuid"], ["doctor_name"])
		);
	}

	getAllORReviewsList(searchFilters: any): Observable<any> {
		return this.opdHttpService.getAllORReviewList(searchFilters).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map((item: IORReviews) => ORReviewsViewModel.mapFromHttpModel(item));
					return { ...response, content: formattedContent };
				} else return response as any;
			})
		);
	}

	getAllORRequestList(searchFilters: any): Observable<any> {
		return this.opdHttpService.getAllORReviewList(searchFilters).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map((item: IORRequest) => ORRequestViewModel.mapFromHttpModel(item));
					return { ...response, content: formattedContent };
				} else return response as any;
			})
		);
	}

	getSurgeryCategories(searchFilters: ICommonORFiltersV2): Observable<AutoCompleteOption<ICategory>[]> {
		return this.autocompleteService.getAutocompleteOptionsV2<ICategory>(
			this.opdHttpService.getORFormCategories(searchFilters),
			item => AutoCompleteOption.mapData<ICategory>(item, ["id"], ["category_name"])
		);
	}

	getSurgerySubCategories(searchFilters: ICommonORFiltersV2): Observable<AutoCompleteOption<ISubCategory>[]> {
		return this.autocompleteService.getAutocompleteOptionsV2<ISubCategory>(
			this.opdHttpService.getORFormSubCategories(searchFilters),
			item => AutoCompleteOption.mapData<ISubCategory>(item, ["id"], ["category_name"])
		);
	}

	getAllConsultTransferList(filters: ICommonORFiltersV2 | any): Observable<IDataV2<IConsultSameVisit>> {
		return this.opdHttpService.getAllConsultTransferList(filters).pipe(map(response => response));
	}

	updateConsultTransfer(id: number, visitId: string, payload: ConsultSameVisitPayload): Observable<IConsultSameVisit> {
		return this.opdHttpService.updateConsultTransfer(id, visitId, payload).pipe(map(response => response));
	}

	createConsultTransfer(visitId: string, payload: ConsultTransferPayload): Observable<IConsultSameVisit> {
		return this.opdHttpService.createConsultTransfer(visitId, payload).pipe(map(response => response));
	}

	getAnesType(searchFilters: ICommonORFiltersV2): Observable<AutoCompleteOption<ORAnesType>[]> {
		return this.autocompleteService.getAutocompleteOptionsV2<ORAnesType>(
			this.opdHttpService.getORFormAnesType(searchFilters),
			item => AutoCompleteOption.mapData<ORAnesType>(item, ["id"], ["anes_name"])
		);
	}

	getSurgeryNames(searchFilters: ICommonORFiltersV2): Observable<AutoCompleteOption<ORSurgeryName>[]> {
		return this.autocompleteService.getAutocompleteOptionsV2<ORSurgeryName>(
			this.opdHttpService.getORFormSurgeryNames(searchFilters),
			item => AutoCompleteOption.mapData<ORSurgeryName>(item, ["name"], ["name"])
		);
	}

	createORRequestSameVisit(payload: ORRequestPayload): Observable<IORRequest> {
		return this.opdHttpService.createORRequestSameVisit(payload).pipe(map(response => response));
	}

	deleteORRequest(id: string) {
		return this.opdHttpService.deleteORequest(id).pipe(map(response => response));
	}

	deleteConsultTransfer(id: string) {
		return this.opdHttpService.deleteConsultTransfer(id).pipe(map(response => response));
	}

	getORRoomList(searchFilters: ICommonORFiltersV2): Observable<AutoCompleteOption<IRoomInfo>[]> {
		return this.autocompleteService.getAutocompleteOptionsV2<IRoomInfo>(
			this.opdHttpService.getORRoomList(searchFilters),
			item => AutoCompleteOption.mapData<IRoomInfo>(item, ["id"], ["room_name"])
		);
	}

	updateORRequestSameVisit(requestId: number, payload: ORRequestPayload): Observable<string> {
		return this.opdHttpService.updateORRequestSameVisit(requestId, payload).pipe(map(response => response));
	}

	getRecordTypeFilter(filter: ICommonFiltersV2 = {}): Observable<any> {
		return this.sharedWrapperService.getEnumType(filter).pipe(
			map((response: any) => {
				let formattedContent: Array<any> = [];
				if (response) {
					response.map((recordType: any) => {
						formattedContent.push({
							label: recordType.value,
							value: recordType.id,
							checked: false
						});
					});
				}
				return formattedContent as any;
			})
		);
	}

	private getMedicalStaffType() {
		this.staffWrapperService.getStaffType(true, StaffTypeEnum.OTHER_MEDICAL_STAFF).subscribe({
			next: response => {
				if (!response?.idInt) {
					return;
				}
				this.medicalStaffId = response?.idInt;
			},
			complete: () => console.log("MedicalStaffID")
		});
	}

	getUploadedStaffFilter(filter: ICommonFilters): Observable<any> {
		this.getCompanyDetails();
		this.getMedicalStaffType();
		filter = {
			q: {
				filters: {
					status: true,
					medicalPartyType: this.medicalStaffId
				},
				searches: {},
				pageSize: 15
			},
			page: 1
		};

		return this.staffWrapperService.getOrganizationStaffs(this.organizationID, filter).pipe(
			map((response: any) => {
				let formattedContent: Array<any> = [];
				if (response) {
					response.items.map((staffData: any) => {
						formattedContent.push({
							label: staffData.fullName,
							value: staffData.idUlid,
							checked: false
						});
					});
				}
				return formattedContent as any;
			})
		);
	}

	getMedicalDocument(mimeType: string, domain: string, fileName: string): Observable<Blob> {
		const endPoint = `${domain}`;
		return this.masterDataService.getDocumentV2(mimeType, endPoint);
	}

	getExaminationImage(mimeType: string, domain: string): Observable<Blob> {
		const endPoint = `${domain}`;
		return this.masterDataService.getDocumentV2(mimeType, endPoint);
	}

	deleteExaminationImage(imageId: number): Observable<IBaseV2<string>> {
		return this.opdHttpService.deleteExaminationImage(imageId);
	}

	getExaminationNote(visitUlid: string): Observable<ExaminationNoteViewModel> {
		return this.opdHttpService
			.getExaminationNote(visitUlid)
			.pipe(map(response => ExaminationNoteViewModel.mapFromHttpModel(response?.examination_note ?? {})));
	}

	saveExaminationNote(
		visitUlid: string,
		payload: {
			examination_note: ExaminationNotePayload;
		}
	): Observable<ExaminationNoteViewModel> {
		return this.opdHttpService
			.saveExaminationNote(visitUlid, payload)
			.pipe(map(response => ExaminationNoteViewModel.mapFromHttpModel(response.examination_note ?? {})));
	}

	getAllMedicalRecords(filters: ICommonFiltersV2 | any): Observable<IDataV2<PatientMedicalRecordViewModel>> {
		return this.opdHttpService.getAllMedicalRecords(filters).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item => PatientMedicalRecordViewModel.mapFromHttpModel(item));
					return { ...response, content: formattedContent };
				} else return response as any;
			})
		);
	}

	getAllMedicalRecordById(recordId: number): Observable<PatientMedicalRecordViewModel> {
		return this.opdHttpService
			.getAllMedicalRecordById(recordId)
			.pipe(map(response => PatientMedicalRecordViewModel.mapFromHttpModel(response)));
	}

	updatePinMedicalRecord(pinData: string, recordId: number): Observable<string> {
		return this.opdHttpService.updatePinMedicalRecord(pinData, recordId).pipe(map(response => response));
	}

	createMedicalRecord(payload: PatientMedicalRecordPayload): Observable<any> {
		return this.opdHttpService.createMedicalRecord(payload).pipe(map(response => response));
	}

	updateMedicalRecord(recordId: number, payload: PatientMedicalRecordPayload): Observable<string> {
		return this.opdHttpService.updateMedicalRecord(recordId, payload).pipe(map(response => response));
	}

	deleteMedicalRecord(recordId: number): Observable<IBaseV2<string>> {
		return this.opdHttpService.deleteMedicalRecord(recordId);
	}

	// *diagnosis note* //
	getAllFavorites(): Observable<any> {
		return this.opdHttpService.getAllFavorites().pipe(map(response => response));
	}

	postFavoritesByitem(diagnosisId: any, isFavourite: any): Observable<any> {
		return this.opdHttpService.postFavoritesByitem(diagnosisId, isFavourite).pipe(map(response => response));
	}

	patchDiagnosisLock(visitUuid: any, diagnosisId: any, isLocked: any): Observable<string> {
		return this.opdHttpService.patchDiagnosisLock(visitUuid, diagnosisId, isLocked).pipe(map(response => response));
	}

	deleteDiagnosis(visitUUID: any, diagnosisId: any): Observable<IBaseV2<string>> {
		return this.opdHttpService.deleteDiagnosis(visitUUID, diagnosisId);
	}

	saveAllDentalTreatment(dentalTreatmentPayload: DentalTreatmentPayload): Observable<IBaseV2<string>> {
		return this.opdHttpService.saveAllDentalTreatment(dentalTreatmentPayload);
	}

	getAllDentalTreatment(filters: IDentalFiltersV2): Observable<IDataV2<any>> {
		return this.opdHttpService.getAllDentalTreatment(filters).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item => DentalTreatmentViewModel.mapFromHttpModel(item));
					return { ...response, content: formattedContent };
				} else return response;
			})
		);
	}

	deleteDentalTreatmentRecord(dentalTreatmentRecordId: number): Observable<any> {
		return this.opdHttpService
			.deleteDentalTreatmentById(dentalTreatmentRecordId)
			.pipe(map(response => DentalTreatmentViewModel.mapFromHttpModel(response)));
	}

	getDentalAllFavorite(filters: IDentalFavoritesFilters): Observable<IDataV2<DentalFavoritesViewModal>> {
		return this.opdHttpService.getDentalAllFavorite(filters).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item => DentalFavoritesViewModal.mapFromHttpModel(item));
					return { ...response, content: formattedContent };
				} else return response as any;
			})
		);
	}

	createFavoritesForDental(
		payload: FavoritesDentalTreatmentPayload
	): Observable<IBaseV2<FavoritesDentalTreatmentPayload>> {
		return this.opdHttpService.createFavoritesForDental(payload);
	}

	unDentalFavorites(filters: ICommonFiltersV2): Observable<string> {
		return this.opdHttpService.unDentalFavorites(filters);
	}

	getFavoritesForDentalById(id: number): Observable<DentalFavoritesViewModal> {
		return this.opdHttpService
			.getFavoritesForDentalById(id)
			.pipe(map(response => DentalFavoritesViewModal.mapFromHttpModel(response)));
	}

	getVitalRangeData(filters: any): Observable<IDataV2<any>> {
		return this.opdHttpService.getVitalRangeData(filters).pipe(
			map(response => {
				if (response?.content) {
					return response?.content;
				} else return response as any;
			})
		);
	}

	printVisitSummaryReport(filters: { visitUUID: string }): Observable<IBaseV2<{ pdf: any }>> {
		return this.opdHttpService.printVisitSummaryReport(filters);
	}

	printAdmitRequest(filters: { id: number; language: number }): Observable<IBaseV2<{ pdf: any }>> {
		return this.opdHttpService.printAdmitRequest(filters);
	}

	getDiagnosisByPatientUUID(patientUUID: string, filters: { search?: string; visit_uuid?: string }): Observable<any> {
		return this.opdHttpService.getDiagnosisByPatientUUID(patientUUID, filters);
	}

	onDoctorVisitComplete(visitId: string, payload: any) {
		return this.opdHttpService.setDoctorCompleteVisit(visitId, payload);
	}

	onNurseVisitComplete(visitId: string, payload: any) {
		return this.opdHttpService.setNurseCompleteVisit(visitId, payload);
	}

	addAdmitRequest(payload: IOpdDoctorAdmitRequestPayload): Observable<number> {
		return this.opdHttpService.addAdmitRequest(payload);
	}

	updateAdmitRequest(
		visitorUuid: string,
		admitRequestId: number,
		payload: IOpdDoctorAdmitRequestPayload
	): Observable<number> {
		return this.opdHttpService.updateAdmitRequest(visitorUuid, admitRequestId, payload);
	}

	cancelAdmitRequest(
		visitorUuid: string,
		admitRequestId: number,
		payload: IOpdDoctorAdmitRequestCancelPayload
	): Observable<void> {
		return this.opdHttpService.cancelAdmitRequest(visitorUuid, admitRequestId, payload);
	}

	billStatusAdmitRequest(payload: any): Observable<any> {
		return this.opdHttpService.billAdmitRequest(payload);
	}

	getAdmitRequests(visitUuid: string): Observable<IOpdDoctorAdmitRequestView[]> {
		return this.opdHttpService
			.getAdmitRequests(visitUuid)
			.pipe(map(response => OpdDoctorAdmitRequestView.mapFromHttpModel(response.content)));
	}

	getScheduledAppointmentList(filters: IScheduleMasterStaffFilters): Observable<Array<ScheduleAppointmentViewModal>> {
		return this.opdHttpService.getScheduledAppointmentList(filters).pipe(
			map(res => {
				if (Array.isArray(res)) {
					return res.map(item => ScheduleAppointmentViewModal.mapFromHttpModel(item));
				} else return res as any;
			})
		);
	}

	getScheduledStation(filters: ISchedulePlanFilters): Observable<Array<ScheduleAppointmentViewModal>> {
		return this.opdHttpService.getScheduledStation(filters).pipe(
			map(res => {
				if (Array.isArray(res)) {
					return res.map(item => ScheduleAppointmentViewModal.mapFromHttpModel(item, true));
				} else return res as any;
			})
		);
	}
	UpdateToOffService(patient_uuid: string, statusId: number): Observable<any> {
		return this.opdHttpService.updateToOffService(patient_uuid, statusId);
	}

	getCheckUpExamineDetails(payload: {
		patient_uuid: string;
		visit_uuid: string;
		check_up_type: string;
	}): Observable<OpdCheckupViewModel> {
		return this.opdHttpService
			.getCheckUpExamineDetails(payload)
			.pipe(map(response => OpdCheckupViewModel.mapFromHttpModel(response ?? {})));
	}

  saveCheckUpExamineDetails(payload: OpdCheckupPayload): Observable<string> {
		return this.opdHttpService.saveCheckUpExamineDetails(payload);
	}

	getOPDVisitStatusCount(organizationIdUlid: string, filters: ICommonFilters): Observable<any> {
		return this.opdHttpService.getOPDVisitStatusCount(organizationIdUlid, filters);
	}

  createNonFormulary(
		payload: NonFormularyPayload
	): Observable<IBaseV2<NonFormularyPayload>> {
		return this.opdHttpService.createNonFormulary(payload);
	}

  getFormularyItem(itemId: number): Observable<NonFormularyViewModel> {
		return this.opdHttpService.getFormulary(itemId).pipe(map(response => {
			if (response) {
				return NonFormularyViewModel.mapFromHttpModel(response);
			} else return response as any;
		}));
	}

  updateNonFormulary(
		payload: NonFormularyPayload
	): Observable<IBaseV2<NonFormularyPayload>> {
		return this.opdHttpService.updateNonFormulary(payload);
	}


	printNonFormularyReport(filters: any): Observable<IBaseV2<{ pdf: any }>> {
		return this.opdHttpService.printNonFormularyReport(filters);
	}
}
