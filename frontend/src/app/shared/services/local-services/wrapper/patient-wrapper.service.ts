import { BehaviorSubject, EMPTY, Observable } from "rxjs";
import { map } from "rxjs/operators";

import { Injectable } from "@angular/core";
import { getFullName } from "@shared/functions/translation.functions";
import { IPageableData } from "@shared/models/interfaces/base/IBase";
import { ICommonFilters, ICustomFilters } from "@shared/models/interfaces/base/IFilters";
import { IAttachment } from "@shared/models/interfaces/http/IAttachment";
import { IPatient, IPatientCounts, IPatientSyncStatus } from "@shared/models/interfaces/http/IPatient";
import { IPersonMinified } from "@shared/models/interfaces/http/IPersonDetail";
import { PatientInfoPayload } from "@shared/models/payload/patient.payload";
import { PatientSyncPayload } from "@shared/models/payload/patient-sync.payload";
import { PatientViewModel } from "@shared/models/view/patient.view";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { PatientHttpService } from "@shared/services/local-services/http/patient-http.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { DeepestPaths } from "@ui/shared-resources/computed-types/generic-entity";
import { HttpParams } from "@angular/common/http";
import { IBaseV2 } from "@shared/models/interfaces/base/IBaseV2";
import { PaymentTypePayload } from "@shared/models/payload/payment-type.payload";

@Injectable()
export class PatientWrapperService {
	cardCountUpdate$: BehaviorSubject<null> = new BehaviorSubject<null>(null);

	constructor(
		private patientHttpService: PatientHttpService,
		private autocompleteService: AutocompleteService,
		private masterDataService: MasterDataService
	) {}

	updatePatientCardCount() {
		this.cardCountUpdate$.next(null);
	}

	getAllPatients(organizationId: string, filters: ICustomFilters = {}): Observable<IPageableData<PatientViewModel>> {
		return this.patientHttpService.getAllPatients(organizationId, filters).pipe(
			map(response => {
				const { items, ...pagination } = response;
				const data = items.map(item => PatientViewModel.mapFromHttpModel(item));
				return { items: data, ...pagination };
			})
		);
	}

	getPatientCount(organizationId: string, filters: ICustomFilters = {}): Observable<number> {
		return this.patientHttpService.getPatientCount(organizationId, filters);
	}

	getPatient(patientId: string): Observable<PatientViewModel> {
		return this.patientHttpService
			.getPatient(patientId)
			.pipe(map(response => PatientViewModel.mapFromHttpModel(response)));
	}

	deletePatient(patientId: string, payload: { deletionReason: string }): Observable<string> {
		return this.patientHttpService.deletePatient(patientId, payload);
	}

	addUpdatePatient(payload: PatientInfoPayload): Observable<PatientViewModel> {
		return this.patientHttpService
			.addPatient(payload)
			.pipe(map(response => PatientViewModel.mapFromHttpModel(response)));
	}

	updatePatientStatus(patientId: string, payload: { patientStatus: number }): Observable<PatientViewModel> {
		return this.patientHttpService
			.updatePatientStatus(patientId, payload)
			.pipe(map(response => PatientViewModel.mapFromHttpModel(response)));
	}

	/*citizenIdAndPassportNumExists(organizationId: string, filters: ICustomFilters = {}): Observable<IPersonMinified[]> {
		return this.patientHttpService
			.citizenIdAndPassportNumExists(organizationId, filters)
			.pipe(map(response => response?.items));
	}*/

	checkPatientDuplicates(organizationId: string, filters: ICustomFilters = {}): Observable<IPersonMinified[]> {
		return this.patientHttpService
			.checkPatientDuplicates(organizationId, filters)
			.pipe(map(response => response?.items));
	}

	getPatientWithIds(
		organizationId: string,
		filters: ICustomFilters = {}
	): Observable<Array<AutoCompleteOption<{ identification: string }>>> {
		if (!organizationId) {
			return EMPTY;
		}
		return this.autocompleteService.getAutocompleteOptions<{ identification: string }>(
			this.patientHttpService.getPatientsFromCitizenOrPassportId(organizationId, filters),
			item => AutoCompleteOption.mapData<{ identification: string }>(item, ["identification"], ["identification"])
		);
	}

	getCitizenIds(
		organizationId: string,
		filters: ICustomFilters
	): Observable<Array<AutoCompleteOption<{ citizenId: string }>>> {
		if (!organizationId) {
			return EMPTY;
		}
		return this.autocompleteService.getAutocompleteOptions<{ citizenId: string }>(
			this.patientHttpService.getCitizenIds(organizationId, filters),
			item => AutoCompleteOption.mapData<{ citizenId: string }>(item, ["citizenId"], ["citizenId"])
		);
	}

	getPassports(
		organizationId: string,
		filters: ICustomFilters
	): Observable<Array<AutoCompleteOption<{ passport: string }>>> {
		if (!organizationId) {
			return EMPTY;
		}
		return this.autocompleteService.getAutocompleteOptions<{ passport: string }>(
			this.patientHttpService.getPassports(organizationId, filters),
			item => AutoCompleteOption.mapData<{ passport: string }>(item, ["passport"], ["passport"])
		);
	}

	getNonThaiIds(
		organizationId: string,
		filters: ICustomFilters
	): Observable<Array<AutoCompleteOption<{ nonThaiId: string }>>> {
		if (!organizationId) {
			return EMPTY;
		}
		return this.autocompleteService.getAutocompleteOptions<{ nonThaiId: string }>(
			this.patientHttpService.getNonThaiIds(organizationId, filters),
			item => AutoCompleteOption.mapData<{ nonThaiId: string }>(item, ["nonThaiId"], ["nonThaiId"])
		);
	}

	getMergePatientDetails(filters: ICustomFilters = {}): Observable<Array<PatientViewModel>> {
		return this.patientHttpService
			.getMergePatientDetails(filters)
			.pipe(map(response => response.items.map(item => PatientViewModel.mapFromHttpModel(item))));
	}

	getAllListingCount(organizationId: string, filters: ICustomFilters = {}): Observable<IPatientCounts> {
		return this.patientHttpService.getAllListingCount(organizationId, filters).pipe(map(response => response?.data));
	}

	getAllPatientsForAutoComplete(organizationId: string, filter: ICustomFilters): Observable<IPageableData<IPatient>> {
		return this.patientHttpService.getAllPatients(organizationId, filter).pipe(
			map(response => {
				response.items.forEach(patient => {
					const { personTitle, firstName, firstName_th, middleName, middleName_th, lastName, lastName_th } =
						patient && patient.patientPersonDetail;
					if (firstName) {
						patient.fullName = patient ? getFullName(personTitle?.label, firstName, middleName, lastName) : "";
					} else {
						patient.fullName = patient ? getFullName(personTitle?.label, firstName_th, middleName_th, lastName_th) : "";
					}
					patient.fullNameNoId = patient.fullName;
					patient.fullName = patient.fullName;
				});
				return response;
			})
		);
	}

	getPatientAutocomplete(
		organizationId: string,
		filters: ICustomFilters,
		idKey: DeepestPaths<IPatient> = ["idUlid"],
		valueKey: DeepestPaths<IPatient> = ["fullName"]
	): Observable<AutoCompleteOption<IPatient>[]> {
		if (!organizationId) {
			return EMPTY;
		}
		return this.autocompleteService.getAutocompleteOptions<IPatient>(
			this.getAllPatientsForAutoComplete(organizationId, filters),
			item => AutoCompleteOption.mapData<IPatient>(item, idKey, valueKey)
		);
	}

	getPatientAutocompletefullNameWithoutID(
		organizationId: string,
		filters: ICustomFilters,
		idKey: DeepestPaths<IPatient> = ["idUlid"],
		valueKey: DeepestPaths<IPatient> = ["fullNameNoId"]
	): Observable<AutoCompleteOption<IPatient>[]> {
		if (!organizationId) {
			return EMPTY;
		}
		return this.autocompleteService.getAutocompleteOptions<IPatient>(
			this.getAllPatientsForAutoComplete(organizationId, filters),
			item => AutoCompleteOption.mapData<IPatient>(item, idKey, valueKey)
		);
	}

	getDocuments(mimeType: string, domain: string, fileName: string): Observable<Blob> {
		const endPoint = `download-document/${domain}/${fileName}`;
		return this.masterDataService.getDocuments(mimeType, endPoint);
	}

	getPatientOccupation(
		organizationId: string,
		filters: ICommonFilters
	): Observable<Array<AutoCompleteOption<{ occupation: string }>>> {
		return this.autocompleteService.getAutocompleteOptions<{ occupation: string }>(
			this.patientHttpService.getPatientOccupation(organizationId, filters),
			item => AutoCompleteOption.mapData<{ occupation: string }>(item, ["occupation"], ["occupation"])
		);
	}

	getEmployeePosition(
		organizationId: string,
		filters: ICommonFilters
	): Observable<Array<AutoCompleteOption<{ employeePosition: string }>>> {
		return this.autocompleteService.getAutocompleteOptions<{ employeePosition: string }>(
			this.patientHttpService.getEmployeePosition(organizationId, filters),
			item => AutoCompleteOption.mapData<{ employeePosition: string }>(item, ["employeePosition"], ["employeePosition"])
		);
	}

	getBranchEmployee(
		organizationId: string,
		filters: ICommonFilters
	): Observable<Array<AutoCompleteOption<{ branchEmployee: string }>>> {
		return this.autocompleteService.getAutocompleteOptions<{ branchEmployee: string }>(
			this.patientHttpService.getBranchEmployee(organizationId, filters),
			item => AutoCompleteOption.mapData<{ branchEmployee: string }>(item, ["branchEmployee"], ["branchEmployee"])
		);
	}

	syncPatientData(payload: PatientSyncPayload): Observable<IPatientSyncStatus> {
		return this.patientHttpService.syncPatientData(payload);
	}

	uploadProfilePic(formData: any): Observable<IAttachment> {
		return this.patientHttpService.uploadProfilePic(formData);
	}

	//	STATIONS/OVERVIEW  DEPARTMENT

  getPatientInfoReport(params: HttpParams): Observable<IBaseV2<{ pdf: any }>> {
		return this.patientHttpService.getPatientInfoReport(params);
	}


  getDepositAmount(patientId: string) {
    return this.patientHttpService.getDepositAmount(patientId);
  }

  getOutstandAmount(patientId: string) {
    return this.patientHttpService.getOutstandAmount(patientId);
  }

  updatePatientVisitDetails(payload: {deletedItems: string[], paymentData: PaymentTypePayload[] }, patientId: string, visitId: string) {
    return this.patientHttpService.updatePatientVisitDetails(payload, patientId, visitId);
  }

  updatePricingForPriorityPlan(patientId: string, visitId: string, filters: any){
    return this.patientHttpService.updatePricingForPriorityPlan(patientId, visitId, filters);
  }


}
