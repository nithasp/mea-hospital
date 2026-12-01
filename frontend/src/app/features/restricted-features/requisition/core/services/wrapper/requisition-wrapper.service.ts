import { map, Observable } from "rxjs";
import { IRequisitionFilters } from "src/app/features/restricted-features/setting/core/interfaces/base/IFilters";
import { AutocompleteService } from "src/app/features/restricted-features/setting/core/services/base/autocomplete.service";
import { IPaginationFilters } from "src/app/features/restricted-features/social-work/core/interfaces/base/IFilters";

import { Injectable } from "@angular/core";

import { IDevice } from "../../interfaces/http/IDevice";
import { IMedical } from "../../interfaces/http/IMedical";
import { IReceipt } from "../../interfaces/http/IReceipt";
import { IPageableData, ISubTableData } from "../../interfaces/IBase";
import { CheckDevicePayload } from "../../models/payloads/add-device-modal.payload";
import { RequisitionPayload } from "../../models/payloads/requisition.payload";
import { RequisitionViewModel } from "../../views/requisition.view";
import { RequisitionHttpService } from "../http/requisition-http.service";

@Injectable()
export class RequisitionWrapperService {
	constructor(private httpService: RequisitionHttpService, private autocompleteService: AutocompleteService) {}

	getAllRequisitionList(filters: IRequisitionFilters = {}): Observable<IPageableData<RequisitionViewModel>> {
		return this.httpService.getAllRequisitionList(filters).pipe(
			map(response => {
				const { items, ...pagination } = response;
				const data = items.map(item => RequisitionViewModel.mapFromHttpModel(item));
				return { items: data, ...pagination };
			})
		);
	}

	createRequisition(payload: RequisitionPayload): Observable<any> {
		return this.httpService.createRequisition(payload).pipe(map(response => response));
	}

	updateRequisition(payload: RequisitionPayload): Observable<any> {
		return this.httpService.updateRequisition(payload).pipe(map(response => response));
	}

	deleteRequisition(id: number): Observable<{}> {
		return this.httpService.deleteRequisition(id).pipe(map(response => response));
	}

	getRequisitionDetail(requisitionId: number): Observable<RequisitionViewModel> {
		return this.httpService
			.getRequisitionDetail(requisitionId)
			.pipe(map(response => RequisitionViewModel.mapFromHttpModel(response)));
	}

	getReceiptListById(requisitionId: number): Observable<ISubTableData<IReceipt>> {
		return this.httpService.getReceiptListById(requisitionId).pipe(
			map(response => {
				const { items, total } = response;
				const data = items.map(item => item);
				return { items: data, total };
			})
		);
	}

	getMedicalListById(requisitionId: number): Observable<ISubTableData<IMedical>> {
		return this.httpService.getMedicalListById(requisitionId).pipe(
			map(response => {
				const { items, total } = response;
				const data = items.map(item => item);
				return { items: data, total };
			})
		);
	}

	getDeviceListById(requisitionId: number): Observable<ISubTableData<IDevice>> {
		return this.httpService.getDeviceListById(requisitionId).pipe(
			map(response => {
				const { items, total } = response;
				const data = items.map(item => item);
				return { items: data, total };
			})
		);
	}

	checkRequisitionRight(employeeCode: string): Observable<any> {
		return this.httpService.checkRequisitionRight(employeeCode).pipe(map(response => response));
	}

	getHistoryMedicalList(employeeCode: string, filters: IPaginationFilters = {}): Observable<IPageableData<IMedical>> {
		return this.httpService.getHistoryMedicalList(employeeCode, filters).pipe(
			map(response => {
				const { items, ...pagination } = response;
				const data = items.map(item => item);
				// const data = items.map(item => CapabilityViewModel.mapFromHttpModel(item));
				return { items: data, ...pagination };
			})
		);
	}

	getHistoryDeviceList(employeeCode: string, filters: IPaginationFilters = {}): Observable<IPageableData<IDevice>> {
		return this.httpService.getHistoryDeviceList(employeeCode, filters).pipe(
			map(response => {
				const { items, ...pagination } = response;
				const data = items.map(item => item);
				// const data = items.map(item => CapabilityViewModel.mapFromHttpModel(item));
				return { items: data, ...pagination };
			})
		);
	}

	checkRequisitionDevice(patientCode: string, payload: CheckDevicePayload): Observable<any> {
		return this.httpService.checkRequisitionDevice(patientCode, payload).pipe(map(response => response));
	}
}
