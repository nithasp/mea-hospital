import { Observable } from "rxjs";
import { map } from "rxjs/operators";
import { IRequisitionFilters } from "src/app/features/restricted-features/setting/core/interfaces/base/IFilters";
import { IPaginationFilters } from "src/app/features/restricted-features/social-work/core/interfaces/base/IFilters";

import { Injectable } from "@angular/core";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import { setFilter } from "@shared/functions/form.functions";

import { IDevice } from "../../interfaces/http/IDevice";
import { IMedical } from "../../interfaces/http/IMedical";
import { IReceipt } from "../../interfaces/http/IReceipt";
import { IRequisition } from "../../interfaces/http/IRequisition";
import { IRightWithdrawn } from "../../interfaces/http/IRightWithdrawn";
import { IBase, IPageableData, ISubTableData } from "../../interfaces/IBase";
import { CheckDevicePayload } from "../../models/payloads/add-device-modal.payload";
import { RequisitionPayload } from "../../models/payloads/requisition.payload";

import { ModuleHttpService } from "./module-http.service";

@Injectable()
export class RequisitionHttpService {
	constructor(private baseHttpService: ModuleHttpService) {}

	getAllRequisitionList(filters: IRequisitionFilters = {}): Observable<IPageableData<IRequisition>> {
		return this.baseHttpService
			.getWrapper<IBase<IPageableData<IRequisition>>>(
				`requisition`,
				ErrorHandlerEnum.CORP_SETUP_HOSPITAL_LIST,
				setFilter(filters)
			)
			.pipe(map(response => response.data));
	}

	createRequisition(payload: RequisitionPayload): Observable<IRequisition> {
		return this.baseHttpService.post<IBase<IRequisition>>(`requisition`, payload).pipe(map(response => response.data));
	}

	updateRequisition(payload: RequisitionPayload): Observable<IRequisition> {
		return this.baseHttpService
			.post<IBase<IRequisition>>(`requisition/edit`, payload)
			.pipe(map(response => response.data));
	}

	deleteRequisition(id: number): Observable<{}> {
		return this.baseHttpService.delete<IBase<{}>>(`requisition/${id}`);
	}

	getRequisitionDetail(requisitionId: number): Observable<IRequisition> {
		return this.baseHttpService
			.get<IBase<IRequisition>>(`requisition/${requisitionId}`)
			.pipe(map(response => response.data));
	}
	getReceiptListById(requisitionId: number): Observable<ISubTableData<IReceipt>> {
		return this.baseHttpService
			.getWrapper<IBase<ISubTableData<IReceipt>>>(
				`requisition/${requisitionId}/receipt`,
				ErrorHandlerEnum.CORP_SETUP_HOSPITAL_LIST
			)
			.pipe(map(response => response.data));
	}

	getMedicalListById(requisitionId: number): Observable<ISubTableData<IMedical>> {
		return this.baseHttpService
			.getWrapper<IBase<ISubTableData<IMedical>>>(
				`requisition/${requisitionId}/medical`,
				ErrorHandlerEnum.CORP_SETUP_HOSPITAL_LIST
			)
			.pipe(map(response => response.data));
	}

	getDeviceListById(requisitionId: number): Observable<ISubTableData<IDevice>> {
		return this.baseHttpService
			.getWrapper<IBase<ISubTableData<IDevice>>>(
				`requisition/${requisitionId}/device`,
				ErrorHandlerEnum.CORP_SETUP_HOSPITAL_LIST
			)
			.pipe(map(response => response.data));
	}

	checkRequisitionRight(employeeCode: string): Observable<IRightWithdrawn> {
		return this.baseHttpService
			.getWrapper<IBase<IRightWithdrawn>>(
				`requisition/check?employee_code=${employeeCode}`,
				ErrorHandlerEnum.CORP_SETUP_HOSPITAL_LIST
			)
			.pipe(map(response => response.data));
	}

	// for tab history Requisition (ประวัติการเบิกค่ารักษา)
	getHistoryMedicalList(employeeCode: string, filters: IPaginationFilters = {}): Observable<IPageableData<IMedical>> {
		return this.baseHttpService
			.getWrapper<IBase<IPageableData<IMedical>>>(
				`requisition/medical/emp/${employeeCode}`,
				ErrorHandlerEnum.CORP_SETUP_HOSPITAL_LIST,
				setFilter(filters)
			)
			.pipe(map(response => response.data));
	}

	// for tab history Device (ประวัติการเบิกอุปกรณ์)
	getHistoryDeviceList(employeeCode: string, filters: IPaginationFilters = {}): Observable<IPageableData<IDevice>> {
		return this.baseHttpService
			.getWrapper<IBase<IPageableData<IDevice>>>(
				`requisition/device/emp/${employeeCode}`,
				ErrorHandlerEnum.CORP_SETUP_HOSPITAL_LIST,
				setFilter(filters)
			)
			.pipe(map(response => response.data));
	}

	checkRequisitionDevice(patient_code: string, payload: CheckDevicePayload): Observable<any> {
		return this.baseHttpService
			.post<IBase<any>>(`requisition/check/device/${patient_code}`, payload)
			.pipe(map(response => response.data));
	}
}
