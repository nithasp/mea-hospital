import { map, Observable } from "rxjs";

import { Injectable } from "@angular/core";
import { setFilter } from "@shared/functions";
import { IBaseV2, IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { IProjectSetupCheckUpListFilter } from "@shared/models/interfaces/filters/ICheckUpProjectSetupFilter";
import { IPreparedCheckList } from "@shared/models/interfaces/http/ICheckUpPatientList";
import {
	ICheckUpListDataV2,
	IcheckupProjectSetup,
	IProjectSetupCheckUpList
} from "@shared/models/interfaces/http/IcheckupProjectSetup";
import {
	ISapCLevel,
	ISapDepartment,
	ISapEmployee,
	ISapEmployeeGender,
	ISapEmployeeList,
	ISapPosition
} from "@shared/models/interfaces/http/ISapEmployees";
import { IXRayBulkUpload } from "@shared/models/interfaces/http/IXRayBulkUpload";
import {
	addEmployeeToMedicalPackagePayload,
	checkupProjectSetupPayload
} from "@shared/models/payload/checkup-project-setup.payload";
import { ProjectSetupStatisticResultPayload } from "@shared/models/payload/project-checkup-statistic-result.payload";
import { BaseGatewayHttpService } from "@shared/services/global-services/base/base-gateway-http.service";
import { IProjectSetupEmployee } from "@shared/models/interfaces/http/ICheckUpProjectSetupEmployee";

@Injectable()
export class CheckupProjectSetupHttpService {
	constructor(private _baseGatewayHttpService: BaseGatewayHttpService) {}

	createProject(payload: checkupProjectSetupPayload) {
		return this._baseGatewayHttpService
			.patch<IBaseV2<string>>(`project-setup`, payload)
			.pipe(map(response => response.data));
	}

	getProjectById(id: number) {
		return this._baseGatewayHttpService
			.get<IBaseV2<IcheckupProjectSetup>>(`project-setup/${id}`)
			.pipe(map(response => response.data));
	}

	getProjectList(filters: ICommonFiltersV2 | any): Observable<IDataV2<IcheckupProjectSetup>> {
		return this._baseGatewayHttpService
			.post<IBaseV2<IDataV2<IcheckupProjectSetup>>>(`project-setup`, filters)
			.pipe(map(response => response.data));
	}

	getCheckUpList(filters: IProjectSetupCheckUpListFilter): Observable<ICheckUpListDataV2<IProjectSetupCheckUpList>> {
		return this._baseGatewayHttpService
			.post<IBaseV2<ICheckUpListDataV2<IProjectSetupCheckUpList>>>(
				`check-up/medical-package-employee/check-up-summary`,
				filters
			)
			.pipe(map(response => response.data));
	}

	deleteBulkUploadedFile(fileId: number) {
		return this._baseGatewayHttpService
			.delete<IBaseV2<string>>(`bulk_upload/appointment/temp/${fileId}`)
			.pipe(map(response => response.data));
	}

	getXRayUploadedRecords(filters: any, fileId: number): Observable<IDataV2<IXRayBulkUpload>> {
		return this._baseGatewayHttpService
			.get<IBaseV2<IDataV2<IXRayBulkUpload>>>(`check-up/bulk_upload/${fileId}/list`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	deleteUploadedRecords(tempIds: number[]): Observable<any> {
		return this._baseGatewayHttpService
			.delete<IBaseV2<any>>(`check-up/bulk_upload`, { ids: tempIds })
			.pipe(map(response => response.data));
	}

	deleteAllUploadedRecords(fileId: number): Observable<any> {
		return this._baseGatewayHttpService
			.delete<IBaseV2<any>>(`check-up/bulk_upload/delete_all_errors/${fileId}`)
			.pipe(map(response => response.data));
	}

	migrateXRayUploadedRecordsToMain(tempIds: number[]): Observable<any> {
		return this._baseGatewayHttpService
			.post<IBaseV2<any>>(`check-up/bulk_upload/complete`, { ids: tempIds })
			.pipe(map(response => response));
	}

	migrateInBodyUploadedRecordsToMain(fileIds: number[]): Observable<any> {
		return this._baseGatewayHttpService
			.post<IBaseV2<any>>(`bulk_upload/appointment/temp/complete`, { ids: fileIds })
			.pipe(map(response => response));
	}

	postXlsx(language: string, projectId: number) {
		return this._baseGatewayHttpService
			.postXlsx(`check-up/medical-package-employee/excel/employee-result/${projectId}/${language}`, {})
			.pipe(map(response => response));
	}

	getEmployeesDepartment(filters: ICommonFiltersV2 | any): Observable<IDataV2<ISapDepartment>> {
		return this._baseGatewayHttpService
			.post<IBaseV2<IDataV2<ISapDepartment>>>(`check-up/sap/department-list`, filters)
			.pipe(map(response => response.data));
	}

	getEmployeesPositon(filters: ICommonFiltersV2 | any): Observable<IDataV2<ISapPosition>> {
		return this._baseGatewayHttpService
			.post<IBaseV2<IDataV2<ISapPosition>>>(`check-up/sap/position-list`, filters)
			.pipe(map(response => response.data));
	}

	getEmployeesCLevel(filters: ICommonFiltersV2 | any): Observable<IDataV2<ISapCLevel>> {
		return this._baseGatewayHttpService
			.post<IBaseV2<IDataV2<ISapCLevel>>>(`check-up/sap/clevel-list`, filters)
			.pipe(map(response => response.data));
	}

	getEmployeesGender(filters: ICommonFiltersV2 | any): Observable<IDataV2<ISapEmployeeGender>> {
		return this._baseGatewayHttpService
			.post<IBaseV2<IDataV2<ISapEmployeeGender>>>(`check-up/sap/gender-list`, filters)
			.pipe(map(response => response.data));
	}

	getEmployeesList(filters: ICommonFiltersV2 | any): Observable<IDataV2<ISapEmployee>> {
		return this._baseGatewayHttpService
			.post<IBaseV2<IDataV2<ISapEmployee>>>(`check-up/sap/employee-list`, filters)
			.pipe(map(response => response.data));
	}

	getEmployeesListAdded(filters: ICommonFiltersV2 | any): Observable<IDataV2<ISapEmployeeList>> {
		return this._baseGatewayHttpService
			.post<IBaseV2<IDataV2<ISapEmployeeList>>>(`check-up/medical-package-employee/list`, filters)
			.pipe(map(response => response.data));
	}

	addEmployeesToMedicalPackage(payload: addEmployeeToMedicalPackagePayload) {
		return this._baseGatewayHttpService
			.post<IBaseV2<string>>(`check-up/medical-package-employee/add-to-package`, payload)
			.pipe(map(response => response.data));
	}

	deleteEmployees(payload: { ids: number[] }) {
		return this._baseGatewayHttpService
			.post<IBaseV2<string>>(`check-up/medical-package-employee/delete-employees`, payload)
			.pipe(map(response => response.data));
	}

	getEmployeeUploadedRecords(filters: any, fileId: number): Observable<IDataV2<IProjectSetupEmployee>> {
		return this._baseGatewayHttpService
			.get<IBaseV2<IDataV2<IProjectSetupEmployee>>>(`check-up/employee/bulk_upload/${fileId}`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	deleteBulkUploadedEmployeeFile(fileId: number) {
		return this._baseGatewayHttpService
			.delete<IBaseV2<string>>(`check-up/employee/bulk_upload/${fileId}`)
			.pipe(map(response => response.data));
	}

	generateStatisticResult(payload: ProjectSetupStatisticResultPayload) {
		return this._baseGatewayHttpService
			.post<IBaseV2<string>>(`check-up/medical-package-employee/statistic-result`, payload)
			.pipe(map(response => response));
	}

  deleteUploadedEmployeesRecords(fileId: number, payload:any) {
    payload.all_data = 1;
		return this._baseGatewayHttpService
			.delete<IBaseV2<string>>(`check-up/employee/bulk_upload/${fileId}/data`, payload)
			.pipe(map(response => response.data));
	}
}
