import { EMPTY, Observable } from "rxjs";
import { map } from "rxjs/operators";

import { Injectable } from "@angular/core";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { StaffTypeEnum } from "@shared/enums/staff-type.enum";
import { IDeletableEntity, IPageableData } from "@shared/models/interfaces/base/IBase";
import { ICommonFilters, ICustomFilters } from "@shared/models/interfaces/base/IFilters";
import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import { IConfiguration } from "@shared/models/interfaces/http/IConfiguration";
import { IDoctorInfo } from "@shared/models/interfaces/http/IStaff";
import {
	StaffAssignPayload,
	StaffIdentificationPayload,
	StaffPayload,
	StaffQualificationPayload
} from "@shared/models/payload/staff.payload";
import {
	StaffAssignViewModel,
	StaffBasicInfoViewModel,
	StaffIdentificationViewModel,
	StaffListViewModel,
	StaffQualificationViewModel
} from "@shared/models/view/staff.view";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { StaffHttpService } from "@shared/services/local-services/http/staff-http.service";
import { ProgressStatusWrapperService } from "@shared/services/local-services/wrapper/progress-status-wrapper.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

@Injectable()
export class StaffWrapperService {
	constructor(
		private staffHttpService: StaffHttpService,
		private masterDataService: MasterDataService,
		private progressStatusWrapperService: ProgressStatusWrapperService,
		private autocompleteService: AutocompleteService
	) {}

	getOrganizationStaffs(id: string, filters: ICustomFilters = {}): Observable<IPageableData<StaffListViewModel>> {
		return this.staffHttpService.getOrganizationStaffs(id, filters).pipe(
			map(response => {
				const { items, ...pagination } = response;
				const data = items.map(item => StaffListViewModel.mapFromHttpModel(item));
				return { items: data, ...pagination };
			})
		);
	}

	getOrganizationStaffsForAutocomplete(id: string, filters: any) : Observable<Array<AutoCompleteOption<IDoctorInfo>>> {
		return this.autocompleteService.getAutocompleteOptions<any>(
			this.staffHttpService.getOrganizationStaffsAutoComplete(id, filters),
			item => AutoCompleteOption.mapData<IDoctorInfo>(item, ["idUlid"], ["fullNameWithInitial"])
		);
	}

	getOrganizationStaffCount(id: string, filters: ICustomFilters = {}): Observable<number> {
		return this.staffHttpService.getOrganizationStaffCount(id, filters);
	}

	getStaff(organizationId: string, staffId: string): Observable<StaffBasicInfoViewModel> {
		return this.staffHttpService
			.getStaff(organizationId, staffId)
			.pipe(map(response => StaffBasicInfoViewModel.mapFromHttpModel(response)));
	}

	getAllDoctorListForAutocomplete(
		organizationId: string,
		pageConfig: ICommonFilters
	): Observable<Array<AutoCompleteOption<IDoctorInfo>>> {
		if (!organizationId && !pageConfig.q.filters?.department) {
			return EMPTY;
		}
		return this.autocompleteService.getAutocompleteOptions<IDoctorInfo>(
			this.staffHttpService.getAllDoctors(organizationId, pageConfig),
			item =>
				AutoCompleteOption.mapData<IDoctorInfo>(item, ["idUlid"], ["fullNameWithInitial"], ["fullNameWithInitialTH"])
		);
	}


	getAllDoctorListForForwardToDoctor(
		organizationId: string,
		pageConfig: ICommonFilters
	): Observable<Array<AutoCompleteOption<IDoctorInfo>>> {
		if (!organizationId) {
			return EMPTY;
		}
		return this.autocompleteService.getAutocompleteOptions<IDoctorInfo>(
			this.staffHttpService.getAllDoctors(organizationId, pageConfig),
			item =>
				AutoCompleteOption.mapData<IDoctorInfo>(item, ["idUlid"], ["fullNameWithInitial"], ["fullNameWithInitialTH"])
		);
	}

	getAllDoctors(organizationId: string, pageConfig: ICommonFilters = {} as ICommonFilters) {
		return this.staffHttpService.getAllDoctors(organizationId, pageConfig).pipe(map(response => response));
	}

	getAllStaffAutoComplete(
		organizationId: string,
		filters: ICustomFilters = {}
	): Observable<Array<AutoCompleteOption<StaffListViewModel>>> {
		return this.autocompleteService.getAutocompleteOptions<StaffListViewModel>(
			this.getOrganizationStaffs(organizationId, filters),
			item => AutoCompleteOption.mapData<StaffListViewModel>(item, ["idUlid"], ["fullName"])
		);
	}

	addStaff(organizationId: string, payload: StaffPayload): Observable<StaffBasicInfoViewModel> {
		return this.staffHttpService
			.addStaff(organizationId, payload)
			.pipe(map(response => StaffBasicInfoViewModel.mapFromHttpModel(response)));
	}

	getStaffQualificationDetails(organizationId: string, staffId: string): Observable<StaffQualificationViewModel> {
		return this.staffHttpService
			.getStaffQualificationDetails(organizationId, staffId)
			.pipe(map(response => StaffQualificationViewModel.mapFromHttpModel(response)));
	}

	addStaffQualificationDetails(
		organizationId: string,
		staffId: string,
		payload: StaffQualificationPayload
	): Observable<StaffQualificationViewModel> {
		return this.staffHttpService
			.addStaffQualificationDetails(organizationId, staffId, payload)
			.pipe(map(response => StaffQualificationViewModel.mapFromHttpModel(response)));
	}

	getStaffIdentificationDetails(organizationId: string, staffId: string): Observable<StaffIdentificationViewModel> {
		return this.staffHttpService
			.getStaffIdentificationDetails(organizationId, staffId)
			.pipe(map(response => StaffIdentificationViewModel.mapFromHttpModel(response)));
	}

	addStaffIdentificationDetails(
		organizationId: string,
		staffId: string,
		payload: StaffIdentificationPayload
	): Observable<StaffIdentificationViewModel> {
		return this.staffHttpService
			.addStaffIdentificationDetails(organizationId, staffId, payload)
			.pipe(map(response => StaffIdentificationViewModel.mapFromHttpModel(response)));
	}

	getStaffAssignDetails(organizationId: string, staffId: string): Observable<Array<StaffAssignViewModel>> {
		return this.staffHttpService
			.getStaffAssignDetails(organizationId, staffId)
			.pipe(map(response => response.items.map(items => StaffAssignViewModel.mapFromHttpModel(items))));
	}

  getStaffAssignDetailsInfo(organizationId: string, staffId: string): Observable<Array<StaffAssignViewModel>> {
		return this.staffHttpService
			.getStaffAssignDetailsInfo(organizationId, staffId)
			.pipe(map(response => response.items.map(items => StaffAssignViewModel.mapFromHttpModel(items))));
	}

	addStaffAssignDetails(
		organizationId: string,
		staffId: string,
		payload: IDeletableEntity<StaffAssignPayload, string>
	): Observable<Array<StaffAssignViewModel>> {
		return this.staffHttpService
			.addStaffAssignDetails(organizationId, staffId, payload)
			.pipe(map(response => response.items.map(items => StaffAssignViewModel.mapFromHttpModel(items))));
	}

	getStaffType(isMedicalParty: boolean, staffType: StaffTypeEnum): Observable<IMasterData | undefined> {
		let obs$ = isMedicalParty
			? this.masterDataService.getMasterTypes(MasterDataEnum.MEDICAL_PARTY_TYPE)
			: this.masterDataService.getMasterTypes(MasterDataEnum.NON_MEDICAL_PARTY_TYPE);
		return obs$.pipe(
			map(response => {
				const type =
					staffType === StaffTypeEnum.NON_MEDICAL_STAFF || staffType === StaffTypeEnum.OTHER_MEDICAL_STAFF
						? StaffTypeEnum.OTHER
						: staffType;
				return response.items?.find(item => item.label === type);
			})
		);
	}

	getAllStaffType(isMedicalParty: boolean): Observable<IMasterData[] | undefined> {
		let obs$ = isMedicalParty
			? this.masterDataService.getMasterTypes(MasterDataEnum.MEDICAL_PARTY_TYPE)
			: this.masterDataService.getMasterTypes(MasterDataEnum.NON_MEDICAL_PARTY_TYPE);
		return obs$.pipe(
			map(response => {
				return response.items;
			})
		);
	}

	getAffiliation(
		organizationId: string,
		filters: ICustomFilters = {}
	): Observable<Array<AutoCompleteOption<IConfiguration>>> {
		return this.autocompleteService.getAutocompleteOptions<IConfiguration>(
			this.staffHttpService.getAffiliation(organizationId, filters),
			item => AutoCompleteOption.mapData<IConfiguration>(item, ["idUlid"], ["staffAttributeValue"])
		);
	}

	getPosition(
		organizationId: string,
		filters: ICustomFilters = {}
	): Observable<Array<AutoCompleteOption<IConfiguration>>> {
		return this.autocompleteService.getAutocompleteOptions<IConfiguration>(
			this.staffHttpService.getPosition(organizationId, filters),
			item => AutoCompleteOption.mapData<IConfiguration>(item, ["idUlid"], ["staffAttributeValue"])
		);
	}

	getLevels(
		organizationId: string,
		filters: ICustomFilters = {}
	): Observable<Array<AutoCompleteOption<IConfiguration>>> {
		return this.autocompleteService.getAutocompleteOptions<IConfiguration>(
			this.staffHttpService.getLevels(organizationId, filters),
			item => AutoCompleteOption.mapData<IConfiguration>(item, ["idUlid"], ["staffAttributeValue"])
		);
	}

	getSpecialization(
		organizationId: string,
		filters: ICustomFilters = {}
	): Observable<Array<AutoCompleteOption<IConfiguration>>> {
		return this.autocompleteService.getAutocompleteOptions<IConfiguration>(
			this.staffHttpService.getSpecialization(organizationId, filters),
			item => AutoCompleteOption.mapData<IConfiguration>(item, ["idUlid"], ["staffAttributeValue"])
		);
	}

	updateStaffNote(organizationId: string, payload: StaffPayload): Observable<StaffBasicInfoViewModel> {
		return this.staffHttpService
			.updateStaffNote(organizationId, payload)
			.pipe(map(response => StaffBasicInfoViewModel.mapFromHttpModel(response)));
	}

  updateStaffPreferredLocation(organizationId: string, staffId: string, payload: any): Observable<Array<StaffAssignViewModel>> {
    return this.staffHttpService
      .updateStaffPreferredLocation(organizationId, staffId, payload)
      .pipe(map(response => response.items.map(items => StaffAssignViewModel.mapFromHttpModel(items))));
  }

	isMedicalParty(staffType: StaffTypeEnum): boolean {
		return (
			staffType === StaffTypeEnum.DOCTOR ||
			staffType === StaffTypeEnum.NURSE ||
			staffType === StaffTypeEnum.OTHER_MEDICAL_STAFF
		);
	}
}
