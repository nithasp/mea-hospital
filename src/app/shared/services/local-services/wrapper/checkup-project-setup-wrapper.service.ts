import { map, Observable } from "rxjs";

import { Injectable } from "@angular/core";
import { IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { IProjectSetupCheckUpListFilter } from "@shared/models/interfaces/filters/ICheckUpProjectSetupFilter";
import { ICheckUpListDataV2 } from "@shared/models/interfaces/http/IcheckupProjectSetup";
import {
	addEmployeeToMedicalPackagePayload,
	checkupProjectSetupPayload
} from "@shared/models/payload/checkup-project-setup.payload";
import { ProjectSetupStatisticResultPayload } from "@shared/models/payload/project-checkup-statistic-result.payload";
import { CheckUpPatientListViewModel } from "@shared/models/view/check-up-patient-list.view";
import {
	checkupProjectSetupViewModel,
	ProjectSetupCheckUpListViewModel
} from "@shared/models/view/checkup-project-setup.view";
import {
	SapCLevelViewModel,
	SapDepartmentViewModel,
	SapEmployeeListViewModel,
	SapEmployeeViewModel,
	SapGenderViewModel,
	SapPositionViewModel
} from "@shared/models/view/sap-employee-view";
import { XRayBulkUploadViewModel } from "@shared/models/view/x-ray-bulk-upload.view";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

import { CheckupProjectSetupHttpService } from "../http/checkup-project-setup-http.service";
import { CheckupProjectSetupEmployeeViewModel } from "@shared/models/view/check-up-project-setup-employee.view";

@Injectable()
export class CheckupProjectSetupWrapperService {
	constructor(private _httpService: CheckupProjectSetupHttpService, private autocompleteService: AutocompleteService) {}

	createProject(payload: checkupProjectSetupPayload) {
		return this._httpService.createProject(payload);
	}

	getProjectById(id: number) {
		return this._httpService
			.getProjectById(id)
			.pipe(map(response => checkupProjectSetupViewModel.mapFromHttpModel(response)));
	}

	getProjectList(filters: ICommonFiltersV2 | any): Observable<IDataV2<checkupProjectSetupViewModel>> {
		return this._httpService.getProjectList(filters).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item => checkupProjectSetupViewModel.mapFromHttpModel(item));
					return { ...response, content: formattedContent };
				} else return response as any;
			})
		);
	}

	getCheckUpList(
		filters: IProjectSetupCheckUpListFilter
	): Observable<ICheckUpListDataV2<ProjectSetupCheckUpListViewModel>> {
		return this._httpService.getCheckUpList(filters).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item => ProjectSetupCheckUpListViewModel.mapFromHttpModel(item));
					return { ...response, content: formattedContent };
				} else return response as any;
			})
		);
	}

	deleteBulkUploadedFile(fileId: number) {
		return this._httpService.deleteBulkUploadedFile(fileId);
	}

	getXRayUploadedRecords(filters: any, fileId: number): Observable<IDataV2<XRayBulkUploadViewModel>> {
		return this._httpService.getXRayUploadedRecords(filters, fileId).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item => XRayBulkUploadViewModel.mapFromHttpModel(item));
					return { ...response, content: formattedContent };
				} else return response as any;
			})
		);
	}

	exportXLSX(language: string, projectId: number) {
		return this._httpService.postXlsx(language, projectId);
	}

	getDepartmentAutocompleteOptions(filters: ICommonFiltersV2) {
		return this.autocompleteService.getAutocompleteOptionsV2<SapDepartmentViewModel>(
			this._httpService.getEmployeesDepartment(filters).pipe(
				map(response => {
					if (!(response?.content ?? []).length) return response as any;

					const formattedContent = response?.content.map(item => SapDepartmentViewModel.mapFromHttpModel(item));
					return { ...response, content: formattedContent };
				})
			),
			item =>
				AutoCompleteOption.mapData<SapDepartmentViewModel>(
					item,
					["department_code"],
					["department_name_eng"],
					["department_name"]
				)
		);
	}

	getPositionAutoCompleteOptionsV2(filters: ICommonFiltersV2) {
		return this.autocompleteService.getAutocompleteOptionsV2<SapPositionViewModel>(
			this._httpService.getEmployeesPositon(filters).pipe(
				map(response => {
					if (!(response?.content ?? []).length) return response as any;

					const formattedContent = response?.content.map(item => SapPositionViewModel.mapFromHttpModel(item));
					return { ...response, content: formattedContent };
				})
			),
			item =>
				AutoCompleteOption.mapData<SapPositionViewModel>(
					item,
					["position_code_c"],
					["position_name_c"],
					["position_name_c"]
				)
		);
	}

	getCLevelAutoCompleteOptionsV2(filters: ICommonFiltersV2) {
		return this.autocompleteService.getAutocompleteOptionsV2<SapCLevelViewModel>(
			this._httpService.getEmployeesCLevel(filters).pipe(
				map(response => {
					if (!(response?.content ?? []).length) return response as any;

					const formattedContent = response?.content.map(item => SapCLevelViewModel.mapFromHttpModel(item));
					return { ...response, content: formattedContent };
				})
			),
			item => AutoCompleteOption.mapData<SapCLevelViewModel>(item, ["clevel"], ["clevel"], ["clevel"])
		);
	}

	getGenderAutoCompleteOptionsV2(filters: ICommonFiltersV2) {
		return this.autocompleteService.getAutocompleteOptionsV2<SapGenderViewModel>(
			this._httpService.getEmployeesGender(filters).pipe(
				map(response => {
					if (!(response?.content ?? []).length) return response as any;

					const formattedContent = response?.content.map(item => SapGenderViewModel.mapFromHttpModel(item));
					return { ...response, content: formattedContent };
				})
			),
			item => AutoCompleteOption.mapData<SapGenderViewModel>(item, ["gender_code"], ["value"], ["value"])
		);
	}

	getEmployeesList(filters: ICommonFiltersV2 | any): Observable<IDataV2<SapEmployeeViewModel>> {
		return this._httpService.getEmployeesList(filters).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item => SapEmployeeViewModel.mapFromHttpModel(item));
					return { ...response, content: formattedContent };
				} else return response as any;
			})
		);
	}

	deleteUploadedRecords(tempIds: number[]): Observable<any> {
		return this._httpService.deleteUploadedRecords(tempIds);
	}

	deleteAllUploadedRecords(fileId: number): Observable<any> {
		return this._httpService.deleteAllUploadedRecords(fileId);
	}

	migrateXRayUploadedRecordsToMain(tempIds: number[]): Observable<any> {
		return this._httpService.migrateXRayUploadedRecordsToMain(tempIds);
	}

	migrateInBodyUploadedRecordsToMain(fileIds: number[]): Observable<any> {
		return this._httpService.migrateInBodyUploadedRecordsToMain(fileIds);
	}

	getEmployeesListAdded(filters: ICommonFiltersV2 | any) {
		return this._httpService.getEmployeesListAdded(filters).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item => SapEmployeeListViewModel.mapFromHttpModel(item));
					return { ...response, content: formattedContent };
				} else return response as any;
			})
		);
	}

	addEmployeesToMedicalPackage(payload: addEmployeeToMedicalPackagePayload) {
		return this._httpService.addEmployeesToMedicalPackage(payload);
	}

	deleteEmployees(payload: { ids: number[] }) {
		return this._httpService.deleteEmployees(payload);
	}

	getEmployeeUploadedRecords(filters: any, fileId: number): Observable<IDataV2<CheckupProjectSetupEmployeeViewModel>> {
		return this._httpService.getEmployeeUploadedRecords(filters, fileId).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item => CheckupProjectSetupEmployeeViewModel.mapFromHttpModel(item));
					return { ...response, content: formattedContent };
				} else return response as any;
			})
		);
	}

	deleteBulkUploadedEmployeeFile(fileId: number) {
		return this._httpService.deleteBulkUploadedEmployeeFile(fileId);
	}

	generateStatisticResult(payload: ProjectSetupStatisticResultPayload) {
		return this._httpService.generateStatisticResult(payload);
	}
  
  deleteUploadedEmployeesRecords(fileId: number, payload: any){
    return this._httpService.deleteUploadedEmployeesRecords(fileId, payload);
	}
}
