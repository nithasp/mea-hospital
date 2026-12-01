import { Observable, of } from "rxjs";
import { map } from "rxjs/operators";

import { Injectable } from "@angular/core";
import { IBaseV2, IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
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
import {
	IPatientOrderAlert,
	IPatientOrderCheckHistory
} from "@shared/models/interfaces/http/IPatientOrderCheckHistory";
import { IPatientOrderNote } from "@shared/models/interfaces/http/IPatientOrderNote";
import { IPatientOrderOutlet } from "@shared/models/interfaces/http/IPatientOrderOutlet";
import { ISearchOrder } from "@shared/models/interfaces/http/ISearchOrder";
import { IpdOrderSheetPayload } from "@shared/models/payload/ipd-order-sheet.payload";
import { PatientOrderPayload } from "@shared/models/payload/patient-order.payload";
import { PatientOrderFavoritePayload } from "@shared/models/payload/patient-order-favorite.payload";
import { MedicationCheckMaxAlertPayload } from "@shared/models/payload/patient-order-medication.payload";
import { PatientOrderViewModel } from "@shared/models/view/patient-order.view";
import { PatientOrderCheckHistoryViewModel } from "@shared/models/view/patient-order-check-history.view";
import { PatientOrderFavoriteViewModel } from "@shared/models/view/patient-order-favorite.view";
import { PatientOrderNoteViewModel } from "@shared/models/view/patient-order-note.view";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

import { PatientOrderHttpService } from "../http/patient-order-http.service";
import { IEmarList, SkippedUpdatePayload } from "@shared/models/interfaces/http/IEmarList";
import { IPricePayload } from "@shared/components/feature/price-info/price-info.component";
import { PatientOrderPricingViewModel } from "@shared/models/view/patient-order-price.view";
import { PatientOrderCancelPayload } from "@shared/models/payload/patient-order-cancel.payload";
import { MedicalPackageViewModel } from "@shared/models/view/medical-package.view";
import { PatientMedicalPackageViewModel } from "@shared/models/view/patient-medical-package.view";
import { PatientOrderSelectMedicalPackagePayload } from "@shared/models/payload/patient-order-select-medical-package.payload";
import { PatientActiveMedicalPackageViewModel } from "@shared/models/view/patient-active-medical-package.view";
import { IActiveMedicalPackageFilter } from "@shared/models/interfaces/filters/IActiveMedicalPackageFilter";
import { NurseStationJavaViewModel } from '@shared/models/view/nurse-station.view';
import { InventoryMasterBatchNoViewModel } from "@shared/models/view/inventory-master-batch-no.view";


@Injectable()
export class PatientOrderWrapperService {
	constructor(
		private patientOrderHttpService: PatientOrderHttpService,
		private autocompleteService: AutocompleteService
	) {}

	getRecentSearchOrderCatalog(filter: any): Observable<ISearchOrder[]> {
		return this.patientOrderHttpService.getSearchOrder(filter).pipe(map(response => response.content.slice(0, 5)));
	}

	getInvestigationNameAutoComplete(filters: any): Observable<AutoCompleteOption<ICorpLabItem>[]> {
		return this.autocompleteService.getAutocompleteOptionsV2<ICorpLabItem>(
			this.patientOrderHttpService.getInvestigationNameOptions(filters),
			item => AutoCompleteOption.mapData<ICorpLabItem>(item, ["id"], ["item_name_english"], ["item_name_local"])
		);
	}

	getAuoCompleteRadiology(filter: any): Observable<AutoCompleteOption<ICorpRadiologyItem>[]> {
		return this.autocompleteService.getAutocompleteOptionsV2<ICorpRadiologyItem>(
			this.patientOrderHttpService.getRadiologyItemList(filter),
			item => AutoCompleteOption.mapData<ICorpRadiologyItem>(item, ["id"], ["item_name_english"], ["item_name_local"])
		);
	}

	getAutoCompleteSearchOrder(filter: any): Observable<AutoCompleteOption<ISearchOrder>[]> {
		return this.autocompleteService.getAutocompleteOptionsV2<ISearchOrder>(
			this.patientOrderHttpService.getSearchOrder(filter),
			item => AutoCompleteOption.mapData<ISearchOrder>(item, ["order_item_id"], ["type"])
		);
	}

	getAuoCompleteProcedure(filter: any): Observable<AutoCompleteOption<ICorpServiceItem>[]> {
		return this.autocompleteService.getAutocompleteOptionsV2<ICorpServiceItem>(
			this.patientOrderHttpService.getProcedureItemList(filter),
			item => AutoCompleteOption.mapData<ICorpServiceItem>(item, ["id"], ["item_name_english"], ["item_name_local"])
		);
	}

	placePatientOrder(payload: PatientOrderPayload | IpdOrderSheetPayload): Observable<IBaseV2<string>> {
		return this.patientOrderHttpService.savePatientOrder(payload);
	}

	cancelOrder(orderNo: number): Observable<IBaseV2<any>> {
		return this.patientOrderHttpService.cancelPreOrder(orderNo);
	}

	checkPatientOrderHistory(
		itemId: number,
		patientUuId: string,
		module: string = ""
	): Observable<IPatientOrderCheckHistory> {
		return this.patientOrderHttpService
			.checkPatientOrderHistory(itemId, patientUuId, module)
			.pipe(map(response => PatientOrderCheckHistoryViewModel.mapFromHttpModel(response.data)));
	}

	checkPatientOrderHistoryLab(itemId: number, patientUuId: string): Observable<IPatientOrderCheckHistory> {
		return this.patientOrderHttpService
			.checkPatientOrderHistoryLab(itemId, patientUuId)
			.pipe(map(response => PatientOrderCheckHistoryViewModel.mapFromHttpModel(response.data)));
	}

	getPlacedPatientOrders(visitId: string, filters: any): Observable<IDataV2<PatientOrderViewModel>> {
		return this.patientOrderHttpService.getPlacedPatientOrders(visitId, filters).pipe(
			map(response => {
				if (response?.data) {
					let formattedContent = response.data.map(item => PatientOrderViewModel.mapFromHttpModel(item));
					return { ...response, content: formattedContent };
				} else return response as any;
			})
		);
	}

	getOutletAutoCompeleteOptions(filters: any): Observable<AutoCompleteOption<IPatientOrderOutlet>[]> {
		return this.autocompleteService.getAutocompleteOptionsV2<IPatientOrderOutlet>(
			this.patientOrderHttpService.getOutletOptions(filters),
			item => AutoCompleteOption.mapData<IPatientOrderOutlet>(item, ["id"], ["outlet_id"])
		);
	}

	getOutletListAutoCompeleteOptions(filters: any): Observable<AutoCompleteOption<IPatientOrderOutlet>[]> {
		return this.autocompleteService.getAutocompleteOptionsV2<IPatientOrderOutlet>(
			this.patientOrderHttpService.getOutletListOptions(filters),
			item => AutoCompleteOption.mapData<IPatientOrderOutlet>(item, ["id"], ["outlet_name"])
		);
	}

	updatePatientOrder(orderNo: number, payload: PatientOrderPayload): Observable<IBaseV2<string>> {
		return this.patientOrderHttpService.updatePatientOrder(orderNo, payload);
	}

	deletePatientOrderItem(payload: PatientOrderCancelPayload): Observable<IBaseV2<string>> {
		return this.patientOrderHttpService.deletePatientOrderItem(payload);
	}

	createPatientOrderNote(payload: any): Observable<IBaseV2<IPatientOrderNote>> {
		return this.patientOrderHttpService.createPatientOrderNote(payload);
	}

	getPatientOrderNoteList(filters: any): Observable<IDataV2<PatientOrderNoteViewModel>> {
		return this.patientOrderHttpService.getPatientOrderNoteList(filters).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item => PatientOrderNoteViewModel.mapFromHttpModel(item));
					return { ...response, content: formattedContent };
				} else return response as any;
			})
		);
	}

	getPatientOrderNote(noteId: string, filter: any): Observable<IBaseV2<IPatientOrderNote>> {
		return this.patientOrderHttpService.getPatientOrderNote(noteId, filter);
	}

	updatePatientOrderNote(note_id: number, payload: any): Observable<IBaseV2<string>> {
		return this.patientOrderHttpService.updatePatientOrderNote(note_id, payload);
	}

	getAuoCompleteSupply(filter: any): Observable<AutoCompleteOption<ICorpSupplyItem>[]> {
		return this.autocompleteService.getAutocompleteOptionsV2<ICorpSupplyItem>(
			this.patientOrderHttpService.getSupplyItemList(filter),
			item => AutoCompleteOption.mapData<ICorpSupplyItem>(item, ["id"], ["item_name_english"], ["item_name_local"])
		);
	}

	getAutoCompleteMedication(filter: any): Observable<AutoCompleteOption<ICorpPharmacyItem>[]> {
		return this.autocompleteService.getAutocompleteOptionsV2<ICorpPharmacyItem>(
			this.patientOrderHttpService.getMedicationItemList(filter),
			item => AutoCompleteOption.mapData<ICorpPharmacyItem>(item, ["id"], ["item_name"], ["item_name_local"])
		);
	}

	getAutoCompletePrescriptionCode(filter: any): Observable<AutoCompleteOption<ICorpCatalogPrescriptionCode>[]> {
		return this.autocompleteService.getAutocompleteOptionsV2<ICorpCatalogPrescriptionCode>(
			this.patientOrderHttpService.getPrescriptionCodeList(filter),
			item => AutoCompleteOption.mapData<ICorpCatalogPrescriptionCode>(item, ["id"], ["prescription_code"])
		);
	}

	deletePrescriptionTemplate(id: number): Observable<IBaseV2<string>> {
		return this.patientOrderHttpService.deletePrescriptionTemplate(id);
	}

	getSearchCatalogs(filters: any): Observable<any> {
		let observable: Observable<any> = this.getAuoCompleteRadiology(filters);
		switch (filters.searchList) {
			case "radiology":
				filters.search_in = "item_id,item_name_english,search_keyword,modality_id";
				observable = this.getAuoCompleteRadiology(filters);
				break;

			case "medication":
				filters.search_in =
					"item_id,item_name,generic_name,search_keyword,drug_category,drug_sub_category,drug_family,drug_type";
				observable = this.getAutoCompleteMedication(filters);
				break;

			case "supply":
				filters.search_in = "item_id,item_name_english,search_keyword";
				observable = this.getAuoCompleteSupply(filters);
				break;

			case "favorite":
				observable = of("favorite");
				break;

			case "medical_package":
				observable = of("medical_package");
				break;

			case "lab":
				filters.search_in = "item_id,item_name_english,search_keyword";
				observable = this.getInvestigationNameAutoComplete(filters);
				break;

			case "dentistry":
				observable = of("medical_package");
				break;

			case "procedure_service":
				filters.search_in = "item_id,item_name_english,search_keyword";
				observable = this.getAuoCompleteProcedure(filters);
				break;

			case "blood":
				observable = of("blood");
				break;

			case "nutrition":
				filters.search_in = "item_id,item_name_english,search_keyword";
				observable = this.getAutoCompleteNutrition(filters);
				break;

			default:
				filters.search_in = "item_id,item_name_english,search_keyword,modality_id";
				break;
		}
		return observable;
	}

	getAlertConditionForChildSex(drugID: number, patientId: string, filters: any = {}): Observable<IPatientOrderAlert> {
		return this.patientOrderHttpService.getAlertConditionForChildSex(drugID, patientId, filters);
	}

	getAlertForDrugInteraction(patientId: string, visitId: string, drugIDs: number[]): Observable<IPatientOrderAlert> {
		return this.patientOrderHttpService.getAlertForDrugInteraction(patientId, visitId, drugIDs);
	}

	checkMedicationMaxALert(payload: MedicationCheckMaxAlertPayload): Observable<IPatientOrderAlert> {
		return this.patientOrderHttpService.checkMedicationAlert(payload);
	}

	getDuePDFReport(filters: {
		patient_uuid: string;
		visit_uuid: string;
		order_no: number;
		item_id: string;
	}): Observable<IBaseV2<{ pdf: any }>> {
		return this.patientOrderHttpService.getDuePDFReport(filters);
	}

	getDrugConsentPDFReport(
		filters: {
			visit_uuid: string;
			order_no: number;
			item_id: string | [string];
		},
		module: any
	): any {
		return this.patientOrderHttpService.getDrugConsentPDFReport(filters, module);
	}

	getHadPDFReport(filters: {
		visit_uuid: string;
		patient_uuid: string;
		medication_name: string;
		prescription_template: string;
		quantity: string;
		item_id: string | [string];
	}): any {
		return this.patientOrderHttpService.getHadPDFReport(filters);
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
		return this.patientOrderHttpService.getNonFormularityPrint(filters);
	}

	getAllPatientOrderFavorite(filters: IPatientOrderFavoriteFilter): Observable<IDataV2<PatientOrderFavoriteViewModel>> {
		return this.patientOrderHttpService.getAllPatientOrderFavorite(filters).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item => PatientOrderFavoriteViewModel.mapFromHttpModel(item));
					return { ...response, content: formattedContent };
				} else return response as any;
			})
		);
	}

	getPatientOrderFavoriteById(favoriteId: number): Observable<PatientOrderFavoriteViewModel> {
		return this.patientOrderHttpService
			.getPatientOrderFavoriteById(favoriteId)
			.pipe(map(response => PatientOrderFavoriteViewModel.mapFromHttpModel(response)));
	}

	savePatientOrderFavorite(payload: PatientOrderFavoritePayload): Observable<IBaseV2<string>> {
		return this.patientOrderHttpService.savePatientOrderFavorite(payload);
	}

	editPatientOrderFavorite(payload: PatientOrderFavoritePayload): Observable<IBaseV2<string>> {
		return this.patientOrderHttpService.editPatientOrderFavorite(payload);
	}

	deletePatientOrderFavorite(favoriteId: number): Observable<IBaseV2<string>> {
		return this.patientOrderHttpService.deletePatientOrderFavorite(favoriteId);
	}

	getAutoCompleteNutrition(filter: ICommonFiltersV2): Observable<AutoCompleteOption<ICorpNutritionItem>[]> {
		return this.autocompleteService.getAutocompleteOptionsV2<ICorpNutritionItem>(
			this.patientOrderHttpService.getNutritionItemList(filter),
			item => AutoCompleteOption.mapData<ICorpNutritionItem>(item, ["id"], ["item_name_english"], ["item_name_local"])
		);
	}

	getPlacedPatientOrdersSheet(filters: Partial<IPlacedOrderSheetFilter>): Observable<IDataV2<PatientOrderViewModel>> {
		return this.patientOrderHttpService.getPlacedPatientOrdersSheet(filters).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item => PatientOrderViewModel.mapFromHttpModel(item));
					return { ...response, content: formattedContent };
				} else return response as any;
			})
		);
	}

	deletePatientOrderById(payload: PatientOrderCancelPayload): Observable<IBaseV2<string>> {
		return this.patientOrderHttpService.deletePatientOrderItem(payload);
	}

	handleContinueOffMode(payload: any): Observable<IBaseV2<string>> {
		return this.patientOrderHttpService.handleContinueOffMode(payload);
	}
	editPatientOrderById(id: number, payload: any): Observable<IBaseV2<any>> {
		return this.patientOrderHttpService.editPatientOrderById(id, payload);
	}

	getPatientOrderWorkList(payload: IWorkListPatientOrderFilters): Observable<IDataV2<IPatientWorkListOrder>> {
		return this.patientOrderHttpService.getPatientOrderWorkList(payload);
	}

	getEmarList(payload: any): Observable<IEmarList[]> {
		return this.patientOrderHttpService.getEMARList(payload);
	}

	updateEmarAsSkipped(payload: SkippedUpdatePayload): Observable<IBaseV2<any>> {
		return this.patientOrderHttpService.updateEmarSkippedUpdate(payload);
	}

	updateEmarAsTaken(payload: SkippedUpdatePayload): Observable<IBaseV2<any>> {
		return this.patientOrderHttpService.updateEmarTaken(payload);
	}

	updateEmarAsOngoingComplete(payload: SkippedUpdatePayload): Observable<IBaseV2<any>> {
		return this.patientOrderHttpService.updateEmarComplete(payload);
	}

	medicationCheck(payload: {
		item_id: number;
		patient_uuid: string;
		staff_uuid: string;
		order_date: string;
	}): Observable<string> {
		return this.patientOrderHttpService.medicationCheck(payload);
	}

	cancelItemByIds(payload: any): Observable<IBaseV2<string>> {
		return this.patientOrderHttpService.cancelItemByIds(payload);
	}

	//sendAcknowledgments

	sendAcknowledgments(payload: {
		staff_uuid: string;
		staff_name: string;
		work_list_request: any[];
	}): Observable<string> {
		return this.patientOrderHttpService.sendAcknowledgments(payload);
	}

	getPriceForItem(payload: IPricePayload) {
		return this.patientOrderHttpService
			.getPriceForItem(payload)
			.pipe(map(res => PatientOrderPricingViewModel.mapFromHttpData(res)));
	}

	getMedicalPackage(id: number, patientUuid: string, visitUuid: string): Observable<PatientMedicalPackageViewModel> {
		return this.patientOrderHttpService
			.getMedicalPackage(id, patientUuid, visitUuid)
			.pipe(map(res => PatientMedicalPackageViewModel.mapFromHttpModel(res)));
	}

	getActiveMedicalPackageList(
		filters: IActiveMedicalPackageFilter
	): Observable<IDataV2<PatientActiveMedicalPackageViewModel>> {
		return this.patientOrderHttpService.getActiveMedicalPackageList(filters).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item =>
						PatientActiveMedicalPackageViewModel.mapFromHttpModel(item)
					);
					return { ...response, content: formattedContent };
				} else return response as any;
			})
		);
	}

	selectMedicalPackage(payload: PatientOrderSelectMedicalPackagePayload) {
		return this.patientOrderHttpService.selectMedicalPackage(payload);
	}

	removeActiveMedicalPackage(id: number) {
		return this.patientOrderHttpService.removeActiveMedicalPackage(id);
	}

	cancelMedicalPackage(id: number, reason: string) {
		return this.patientOrderHttpService.cancelMedicalPackage(id, reason);
	}

	getMedicationPrint(filters: { visit_id: string; th_lang: boolean }): any {
		return this.patientOrderHttpService.getMedicationPrint(filters);
	}

	checkPreviousVisitMedicationAlert(payload: {
		patient_uuid: string;
		type: "OPD" | "IPD";
		admission_no?: string;
	}): Observable<Partial<IPatientOrderCheckHistory>> {
		return this.patientOrderHttpService.checkPreviousVisitMedicationAlert(payload).pipe(
			map(res => {
				if (typeof res.data === "string") {
					return { notify: false };
				} else return res.data;
			})
		);
	}

	deleteMasterMedicalPacakge(id: number, type: string): Observable<IBaseV2<string>> {
		return this.patientOrderHttpService.deleteMasterMedicalPacakge(id, type);
	}

  completeActiveMedicalPackage(id: number): Observable<IBaseV2<string>> {
		return this.patientOrderHttpService.completeActiveMedicalPackage(id);
	}

  getAutoCompleteOutlet(filter: ICommonFiltersV2): Observable<AutoCompleteOption<NurseStationJavaViewModel>[]> {
		return this.autocompleteService.getAutocompleteOptionsV2<NurseStationJavaViewModel>(
			this.patientOrderHttpService.getOutletsList(filter),
			item => AutoCompleteOption.mapData<NurseStationJavaViewModel>(item, ["station_id"], ["id"], ["id"])
		);
	}

  getBatch(filters: any): Observable<Array<AutoCompleteOption<InventoryMasterBatchNoViewModel>>> {

    return this.patientOrderHttpService.getBatch(filters).pipe(
			map(response => {
				let formattedContent: Array<AutoCompleteOption<any>> = [];
				if (response?.data && Array.isArray(response.data)) {
					response.data.map((data: any) => {
						formattedContent.push({
							value: data.batch_info?.batch_no,
							id: data.batch_info?.batch_no,
              thaiValue: data?.batch_info?.batch_no,
							data: data
						});
					});
				}
				return formattedContent as Array<AutoCompleteOption<InventoryMasterBatchNoViewModel>>;
			})
		);
	}
}
