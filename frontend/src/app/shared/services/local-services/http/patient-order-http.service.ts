import { Observable, of } from "rxjs";
import { catchError, map } from "rxjs/operators";

import { Injectable } from "@angular/core";
import { setFilter } from "@shared/functions/form.functions";
import { IBaseV2, IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import {
	IPatientOrderFavoriteFilter,
	IPlacedOrderSheetFilter
} from "@shared/models/interfaces/filters/IPatientOrderFilter";
import { IWorkListPatientOrderFilters } from "@shared/models/interfaces/filters/IWorkListFilters";
import { ICorpCatalogPrescriptionCode } from "@shared/models/interfaces/http/ICorpCatalogPrescriptionCode";
import { ICorpLabItem } from "@shared/models/interfaces/http/ICorpLabItem";
import { ICorpNutritionItem } from "@shared/models/interfaces/http/ICorpNutritionItem";
import { ICorpPharmacyItem } from "@shared/models/interfaces/http/ICorpPharmacyItem";
import { ICorpRadiologyItem } from "@shared/models/interfaces/http/ICorpRadiologyItem";
import { ICorpServiceItem } from "@shared/models/interfaces/http/ICorpServiceItem";
import { ICorpSupplyItem } from "@shared/models/interfaces/http/ICorpSupplyItem";
import { IPatientWorkListOrder } from "@shared/models/interfaces/http/IOrderList";
import { IPatientOrder } from "@shared/models/interfaces/http/IPatientOrder";
import {
	IPatientOrderAlert,
	IPatientOrderCheckHistory
} from "@shared/models/interfaces/http/IPatientOrderCheckHistory";
import { IPatientOrderFavorite } from "@shared/models/interfaces/http/IPatientOrderFavorite";
import { IPatientOrderNote } from "@shared/models/interfaces/http/IPatientOrderNote";
import { IPatientOrderOutlet } from "@shared/models/interfaces/http/IPatientOrderOutlet";
import { ISearchOrder } from "@shared/models/interfaces/http/ISearchOrder";
import { IpdOrderSheetPayload } from "@shared/models/payload/ipd-order-sheet.payload";
import { PatientOrderPayload } from "@shared/models/payload/patient-order.payload";
import { PatientOrderFavoritePayload } from "@shared/models/payload/patient-order-favorite.payload";
import { MedicationCheckMaxAlertPayload } from "@shared/models/payload/patient-order-medication.payload";
import { PatientOrderNoteViewModel } from "@shared/models/view/patient-order-note.view";
import { BaseGatewayHttpService } from "@shared/services/global-services/base/base-gateway-http.service";
import { BaseHttpService } from "@shared/services/global-services/base/base-http.service";
import { IEmarList, SkippedUpdatePayload } from "@shared/models/interfaces/http/IEmarList";
import { IPatientOrderItemPricing } from "@shared/models/interfaces/http/IPatientOrderPrice";
import { IPricePayload } from "@shared/components/feature/price-info/price-info.component";
import { PatientOrderCancelPayload } from "@shared/models/payload/patient-order-cancel.payload";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { IMedicalPackage, IPatientMedicalPackage } from "@shared/models/interfaces/http/IPatientMedicalPackage";
import { PatientOrderSelectMedicalPackagePayload } from "@shared/models/payload/patient-order-select-medical-package.payload";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import { IPatientActiveMedicalPackage } from "@shared/models/interfaces/http/IPatientActiveMedicalPackage";
import { IActiveMedicalPackageFilter } from "@shared/models/interfaces/filters/IActiveMedicalPackageFilter";
import { INurseStationJava } from "@shared/models/interfaces/http/INurseStation";
import { IInventoryBatchNo } from "@shared/models/interfaces/http/IInventoryBatchNo";


@Injectable()
export class PatientOrderHttpService {
	constructor(private baseHttpService: BaseHttpService, private baseGatewayHttpService: BaseGatewayHttpService) {}

	getInvestigationNameOptions(filters: any): Observable<IDataV2<ICorpLabItem>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<ICorpLabItem>>>(`lab_group/lab_items`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	getRadiologyItemList(filters: any): Observable<IDataV2<ICorpRadiologyItem>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<ICorpRadiologyItem>>>(`radiology_item`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	getSearchOrder(filters: any): Observable<any> {
		let formattedContent: any = {
			content: [],
			total_pages: 0,
			total_elements: 0
		};

		if (!filters.search_text) {
			filters.search_text = "";
		}

		return this.baseGatewayHttpService
			.get<IBaseV2<{ data: ISearchOrder[] }>>("patient_order/orders", setFilter(filters))
			.pipe(
				map((response: any) => {
					if (response?.data && Array.isArray(response.data)) {
						response.data.forEach((orderData: any) => {
							formattedContent.content.push({
								value: orderData.order_item_id,
								id: orderData.type,
								data: orderData
							});
						});
						formattedContent.total_pages = response.total_pages; // Set total_pages
						formattedContent.total_elements = response.total_elements; // Set total_elements
					}
					return formattedContent; // Return formattedContent
				}),
				catchError(error => {
					console.error("Error in getSearchOrder:", error);
					return of(formattedContent); // Return formattedContent in case of error
				})
			);
	}

	getProcedureItemList(filters: any): Observable<IDataV2<ICorpServiceItem>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<ICorpServiceItem>>>(`service`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	savePatientOrder(payload: PatientOrderPayload | IpdOrderSheetPayload): Observable<IBaseV2<string>> {
		return this.baseGatewayHttpService.post<IBaseV2<string>>(`patient_order`, payload).pipe(map(response => response));
	}

	checkPatientOrderHistory(
		itemId: number,
		patientUuId: string,
		module: string = ""
	): Observable<IBaseV2<IPatientOrderCheckHistory>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IPatientOrderCheckHistory>>(
				`patient_order/${itemId}/check_history/${patientUuId}${module != "" ? `/${module}` : ""}`
			)
			.pipe(map(response => response));
	}

	checkPatientOrderHistoryLab(itemId: number, patientUuId: string): Observable<IBaseV2<IPatientOrderCheckHistory>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IPatientOrderCheckHistory>>(`patient_order/${itemId}/check_history/${patientUuId}/lab`)
			.pipe(map(response => response));
	}

	getPlacedPatientOrders(visitId: string, filters: any): Observable<IBaseV2<IPatientOrder[]>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IPatientOrder[]>>(`patient_order/${visitId}/visit`, setFilter(filters))
			.pipe(map(response => response));
	}

	getOutletOptions(filters: any): Observable<IDataV2<IPatientOrderOutlet>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<IPatientOrderOutlet>>>(`patient_order/outlet`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	getOutletListOptions(payload: any): Observable<IDataV2<IPatientOrderOutlet>> {
		return this.baseGatewayHttpService
			.post<IBaseV2<IDataV2<IPatientOrderOutlet>>>(`patient_order/outlet/list`, payload)
			.pipe(map(response => response.data));
	}

	updatePatientOrder(orderNo: number, payload: PatientOrderPayload): Observable<IBaseV2<string>> {
		return this.baseGatewayHttpService
			.patch<IBaseV2<string>>(`patient_order/${orderNo}`, payload)
			.pipe(map(response => response));
	}

	deletePatientOrderItem(payload: PatientOrderCancelPayload): Observable<IBaseV2<string>> {
		return this.baseGatewayHttpService.delete<IBaseV2<string>>(`patient_order/cancel/items`, payload);
	}

	cancelPreOrder(orderNo: number): Observable<IBaseV2<any>> {
		return this.baseGatewayHttpService
			.patch<IBaseV2<any>>(`admission/cancel/pre-orders/${orderNo}`, {})
			.pipe(map(response => response));
	}

	createPatientOrderNote(payload: PatientOrderPayload): Observable<IBaseV2<IPatientOrderNote>> {
		return this.baseGatewayHttpService
			.post<IBaseV2<IPatientOrderNote>>(`patient_order/note`, payload)
			.pipe(map(response => response));
	}

	getPatientOrderNoteList(filters: any): Observable<IDataV2<PatientOrderNoteViewModel>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<PatientOrderNoteViewModel>>>(`patient_order/note`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	getPatientOrderNote(noteId: string, filters: any): Observable<IBaseV2<IPatientOrderNote>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IPatientOrderNote>>(`patient_order/note/${noteId}`, setFilter(filters))
			.pipe(map(response => response));
	}

	updatePatientOrderNote(noteId: number, payload: PatientOrderPayload): Observable<IBaseV2<string>> {
		return this.baseGatewayHttpService
			.patch<IBaseV2<string>>(`patient_order/note/${noteId}`, payload)
			.pipe(map(response => response));
	}

	getSupplyItemList(filters: any): Observable<IDataV2<ICorpSupplyItem>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<ICorpSupplyItem>>>(`supply`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	getMedicationItemList(filters: any): Observable<IDataV2<ICorpPharmacyItem>> {
		return this.baseGatewayHttpService
			.post<IBaseV2<IDataV2<ICorpPharmacyItem>>>(`pharmacy/drug_item_list`, filters)
			.pipe(map(response => response.data));
	}

	getPrescriptionCodeList(filters: any): Observable<IDataV2<ICorpCatalogPrescriptionCode>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<ICorpCatalogPrescriptionCode>>>(`prescription_code`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	deletePrescriptionTemplate(id: number): Observable<IBaseV2<string>> {
		return this.baseGatewayHttpService.delete<IBaseV2<string>>(`patient_order/${id}/template_orders`);
	}

	getAlertConditionForChildSex(drugID: number, patientId: string, filters: any = {}): Observable<IPatientOrderAlert> {
		const url = `patient_order/check_alerts/${drugID}/${patientId}`;
		return this.baseGatewayHttpService
			.get<IBaseV2<IPatientOrderAlert>>(url, setFilter(filters)) // Updated this line
			.pipe(map(response => response.data));
	}

	getAlertForDrugInteraction(patientId: string, visitId: string, drugIDs: number[]): Observable<IPatientOrderAlert> {
		const url = `patient_order/check_alerts/drug_interaction/${visitId}/${patientId}`;
		return this.baseGatewayHttpService
			.post<IBaseV2<IPatientOrderAlert>>(url, { ids: drugIDs })
			.pipe(map(response => response.data));
	}

	checkMedicationAlert(payload: MedicationCheckMaxAlertPayload): Observable<IPatientOrderAlert> {
		return this.baseGatewayHttpService
			.post<IBaseV2<IPatientOrderAlert>>(`patient_order/check_alerts/max`, payload)
			.pipe(map(response => response.data));
	}

	getDuePDFReport(filters: {
		patient_uuid: string;
		visit_uuid: string;
		order_no: number;
		item_id: string;
	}): Observable<IBaseV2<{ pdf: any }>> {
		return this.baseGatewayHttpService.getPDFReport(`patient_order/due_form/print`, setFilter(filters));
	}

	getDrugConsentPDFReport(
		filters: { visit_uuid: string; order_no: number; item_id: string | [string] },
		module: any
	): any {
		return this.baseGatewayHttpService.getPDFReport(`patient_order/${module}/print`, setFilter(filters));
	}

	getHadPDFReport(filters: {
		visit_uuid: string;
		patient_uuid: string;
		medication_name: string;
		prescription_template: string;
		quantity: string;
		item_id: string | [string];
	}): any {
		return this.baseGatewayHttpService.getPDFReport(`patient_order/had_form/print`, setFilter(filters));
	}

	getNonFormularityPrint(filters: {
		patient_id: number;
		patient_name: string;
		prescription_number: string;
		medical_license_no: string;
		total_price: number;
		total_price_name: string;
		order_no: number;
		item_id: string | [string];
	}): any {
		return this.baseGatewayHttpService.getPDFReport(`patient_order/nonformularydrugs/print`, setFilter(filters));
	}

	getAllPatientOrderFavorite(filters: IPatientOrderFavoriteFilter): Observable<IDataV2<IPatientOrderFavorite>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<IPatientOrderFavorite>>>(`patient_order/favorite`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	getPatientOrderFavoriteById(favoriteId: number): Observable<IPatientOrderFavorite> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IPatientOrderFavorite>>(`patient_order/${favoriteId}`)
			.pipe(map(response => response.data));
	}

	savePatientOrderFavorite(payload: PatientOrderFavoritePayload): Observable<IBaseV2<string>> {
		return this.baseGatewayHttpService.post<IBaseV2<string>>(`patient_order/favorite`, payload);
	}

	editPatientOrderFavorite(payload: PatientOrderFavoritePayload): Observable<IBaseV2<string>> {
		return this.baseGatewayHttpService.patch<IBaseV2<string>>(`patient_order/favorite/${payload.order_no}`, payload);
	}

	deletePatientOrderFavorite(favoriteId: number): Observable<IBaseV2<string>> {
		return this.baseGatewayHttpService.delete<IBaseV2<string>>(`patient_order/favorite/${favoriteId}`);
	}

	getNutritionItemList(filters: any): Observable<IDataV2<ICorpNutritionItem>> {
		return this.baseGatewayHttpService
			.post<IBaseV2<IDataV2<ICorpNutritionItem>>>(`nutrition_item/nutrition_item_list`, filters)
			.pipe(map(response => response.data));
	}

	getPlacedPatientOrdersSheet(filters: Partial<IPlacedOrderSheetFilter>): Observable<IDataV2<IPatientOrder>> {
		return this.baseGatewayHttpService
			.post<IBaseV2<IDataV2<IPatientOrder>>>(`patient_order/work_list/list`, filters)
			.pipe(map(response => response.data));
	}

	deletePatientOrderById(orderId: number, type: string): Observable<IBaseV2<string>> {
		return this.baseGatewayHttpService.delete<IBaseV2<string>>(`patient_order/${orderId}/${type}`);
	}

	handleContinueOffMode(payload: any): Observable<IBaseV2<string>> {
		return this.baseGatewayHttpService.post<IBaseV2<string>>(`order_sheet/off`, payload);
	}

	editPatientOrderById(id: number, payload: any): Observable<IBaseV2<any>> {
		return this.baseGatewayHttpService.patch<IBaseV2<string>>(`patient_order/${id}`, payload);
	}

	getPatientOrderWorkList(payload: IWorkListPatientOrderFilters): Observable<IDataV2<IPatientWorkListOrder>> {
		return this.baseGatewayHttpService
			.post<IBaseV2<IDataV2<IPatientWorkListOrder>>>(`patient_order/work_list/list`, payload)
			.pipe(map(response => response.data));
	}

	getEMARList(payload: any): Observable<any> {
		return this.baseGatewayHttpService
			.post<IBaseV2<IDataV2<IPatientWorkListOrder>>>(`patient_order/emar/list`, payload)
			.pipe(map(response => response.data));
	}

	updateEmarSkippedUpdate(payload: SkippedUpdatePayload): Observable<IBaseV2<any>> {
		return this.baseGatewayHttpService.patch<IBaseV2<string>>(`patient_order/emar/skipped`, payload);
	}

	updateEmarTaken(payload: SkippedUpdatePayload): Observable<IBaseV2<any>> {
		return this.baseGatewayHttpService.patch<IBaseV2<string>>(`patient_order/emar/taken`, payload);
	}

	updateEmarComplete(payload: SkippedUpdatePayload): Observable<IBaseV2<any>> {
		return this.baseGatewayHttpService.patch<IBaseV2<string>>(`patient_order/emar/on_going_end`, payload);
	}

	medicationCheck(payload: {
		item_id: number;
		patient_uuid: string;
		staff_uuid: string;
		order_date: string;
	}): Observable<string> {
		return this.baseGatewayHttpService
			.patch<IBaseV2<string>>(`patient_order/work_list/medication/check-in`, payload)
			.pipe(map(response => response.data));
	}

	//item_id
	cancelItemByIds(payload: any): Observable<any> {
		return this.baseGatewayHttpService.patch<IBaseV2<string>>(`patient_order/work_list/cancel`, payload);
	}

	sendAcknowledgments(payload: {
		staff_uuid: string;
		staff_name: string;
		work_list_request: any[];
	}): Observable<string> {
		return this.baseGatewayHttpService
			.post<IBaseV2<string>>(`patient_order/work_list/acknowledge`, payload)
			.pipe(map(response => response.data));
	}

	getMedicationPrint(filters: { visit_id: string; th_lang: boolean }): any {
		const { visit_id, ...payload } = filters;
		return this.baseGatewayHttpService.getPDFReport(`patient-order/pharmacy/${visit_id}/print`, setFilter(payload));
	}

	checkPreviousVisitMedicationAlert(payload: {
		patient_uuid: string;
		type: "OPD" | "IPD";
		admission_no?: string;
	}): Observable<IBaseV2<IPatientOrderCheckHistory | string>> {
		return this.baseGatewayHttpService.get<IBaseV2<IPatientOrderCheckHistory | string>>(
			`patient-order/pharmacy/check/previous-visit`,
			setFilter(payload)
		);
	}

	getPriceForItem(payload: IPricePayload): Observable<IPatientOrderItemPricing> {
		return this.baseGatewayHttpService
			.post<IBaseV2<IPatientOrderItemPricing>>(`patient_order/opd/pricing`, payload)
			.pipe(map(response => response.data));
	}

	getMedicalPackage(
		id: number,
		patientUuid: string,
		visitUuid: string,
		patientType: "OPD" | "IPD" = "OPD"
	): Observable<IPatientMedicalPackage> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IPatientMedicalPackage>>(
				`patient-medical-package/${id}`,
				setFilter({
					patient_uuid: patientUuid,
					visit_uuid: visitUuid,
					patient_type: patientType
				})
			)
			.pipe(map(res => res.data));
	}

	getActiveMedicalPackageList(
		filters: IActiveMedicalPackageFilter = {}
	): Observable<IDataV2<IPatientActiveMedicalPackage>> {
		return this.baseGatewayHttpService
			.postWrapper<IBaseV2<IDataV2<IPatientActiveMedicalPackage>>>(
				`patient-medical-package/get-all-orders`,
				filters,
				ErrorHandlerEnum.PATIENT_ORDER_ACTIVE_MEDICAL_PACKAGE_LIST
			)
			.pipe(
				map(response => {
					return response.data;
				})
			);
	}

	selectMedicalPackage(payload: PatientOrderSelectMedicalPackagePayload): Observable<IBaseV2<string>> {
		return this.baseGatewayHttpService.patch<IBaseV2<string>>(`patient-medical-package`, payload);
	}

	removeActiveMedicalPackage(id: number): Observable<IBaseV2<string>> {
		return this.baseGatewayHttpService.post<IBaseV2<string>>(`patient-medical-package/reject/${id}`, {});
	}

	cancelMedicalPackage(id: number, reason: string): Observable<IBaseV2<string>> {
		return this.baseGatewayHttpService.post<IBaseV2<string>>(`patient-medical-package/cancel`, {
			order_no: id,
			cancel_reason: reason
		});
	}

	deleteMasterMedicalPacakge(id: number, type: string): Observable<IBaseV2<string>> {
		return this.baseGatewayHttpService.delete<IBaseV2<string>>(`medical-package/${id}?type=${type}`);
	}

	completeActiveMedicalPackage(id: number): Observable<IBaseV2<string>> {
		return this.baseGatewayHttpService.get<IBaseV2<string>>(`patient-medical-package/complete-status/${id}`);
	}

  getOutletsList(filters: ICommonFiltersV2){
    return this.baseGatewayHttpService.post<IBaseV2<IDataV2<INurseStationJava>>>(`patient_order/outlet/station`, filters)
    .pipe(map(response => response.data));
  }


  getBatch(filters: any){
    return this.baseGatewayHttpService.post<IBaseV2<IInventoryBatchNo>>(`patient_order/batch`, filters)
    .pipe(map(response => response));
  }
}
