import { Injectable } from "@angular/core";
import { BaseGatewayHttpService } from "@shared/services/global-services/base/base-gateway-http.service";
import { setFilter } from "@shared/functions/form.functions";
import { IBaseV2, IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import { ICorpPharmacyItem } from "@shared/models/interfaces/http/ICorpPharmacyItem";
import { CorpPharmacyItemPayload } from "@shared/models/payload/corp-pharmacy-item.payload";
import { CorpPharmacyItemPermissionControlPayload } from "@shared/models/payload/corp-pharmacy-item-permission-control.payload";
import { ICorpPharmacyItemPermissionControl } from "@shared/models/interfaces/http/ICorpPharmacyItemPermissionControl";
import { Observable } from "rxjs";
import { map } from "rxjs/operators";
import { ICorpPharmacyItemAuthorizedUser } from "@shared/models/interfaces/http/ICorpPharmacyItemAuthorizedUser";
import { CorpPharmacyPermissionUserPayload } from "@shared/models/payload/corp-pharmacy-auth-user.payload";
import { ICorpPharmacyItemAuthorizedPatient } from "@shared/models/interfaces/http/ICorpPharmacyItemAuthorizedPatient";
import { CorpPharmacyPermissionPatientPayload } from "@shared/models/payload/corp-pharmacy-auth-patient.payload";
import { CorpCatalogPricingPayload } from "@shared/models/payload/corp-catalog-pricing.payload";

@Injectable()
export class CorpPharmacyItemHttpService {
	constructor(private baseGatewayHttpService: BaseGatewayHttpService) {}

	getPharmacyItemList(filters: any): Observable<IDataV2<ICorpPharmacyItem>> {
		return this.baseGatewayHttpService
			.post<IBaseV2<IDataV2<ICorpPharmacyItem>>>(`pharmacy/drug_item_list`, filters)
			.pipe(map(response => response.data));
	}

	getPharmacyItemForAutocomplete(filters: any): Observable<IDataV2<ICorpPharmacyItem>> {
		return this.baseGatewayHttpService
			.post<IBaseV2<IDataV2<ICorpPharmacyItem>>>(`pharmacy/drug_item_list`, filters)
			.pipe(map(response => response.data));
	}

	getPharmacyItemById(pharmacyItemId: number): Observable<ICorpPharmacyItem> {
		return this.baseGatewayHttpService
			.get<IBaseV2<ICorpPharmacyItem>>(`pharmacy/drug_item/${pharmacyItemId}`)
			.pipe(map(response => response.data));
	}

	createPharmacyItem(payload: CorpPharmacyItemPayload): Observable<IBaseV2<string>> {
		return this.baseGatewayHttpService.post<IBaseV2<string>>(`pharmacy/drug_item`, payload);
	}

	updatePharmacyItem(pharmacyItemId: number, payload: CorpPharmacyItemPayload): Observable<IBaseV2<string>> {
		return this.baseGatewayHttpService.patch<IBaseV2<string>>(`pharmacy/drug_item/${pharmacyItemId}`, payload);
	}

	getPharmacyItemHistoryLogs(pharmacyItemID: number): Observable<IDataV2<ICorpPharmacyItem>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<ICorpPharmacyItem>>>(`pharmacy_item/logs/${pharmacyItemID}`)
			.pipe(map(response => response.data));
	}

	getPharmacyItemUploadedRecords(filters: any, file_id: number): Observable<IDataV2<ICorpPharmacyItem>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<ICorpPharmacyItem>>>(`bulk_upload/pharmacy_item/${file_id}`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	getPharmacyItemPermission(filters: any) {
		return this.baseGatewayHttpService
			.get<IBaseV2<ICorpPharmacyItemPermissionControl>>(`permission_control`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	getAuthorizedUserList(filters: any) {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<ICorpPharmacyItemAuthorizedUser>>>(`authorized_user`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	updatePharmacyItemPermission(
		itemPermissionId: number,
		payload: CorpPharmacyItemPermissionControlPayload
	): Observable<IBaseV2<string>> {
		return this.baseGatewayHttpService.patch<IBaseV2<string>>(`permission_control/${itemPermissionId}`, payload);
	}

	removePharmacyItemUser(userId: number): Observable<IBaseV2<string>> {
		return this.baseGatewayHttpService
			.delete<IBaseV2<string>>(`authorized_user/${userId}`, {})
			.pipe(map(response => response));
	}

	createPharmacyPermissionUser(payload: CorpPharmacyPermissionUserPayload): Observable<IBaseV2<string>> {
		return this.baseGatewayHttpService.patch<IBaseV2<string>>(`authorized_user`, payload);
	}

	getAuthorizedPatientList(filters: any) {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<ICorpPharmacyItemAuthorizedPatient>>>(`authorized_patient`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	removePharmacyItemPatient(patientId: number): Observable<IBaseV2<string>> {
		return this.baseGatewayHttpService
			.delete<IBaseV2<string>>(`authorized_patient/${patientId}`, {})
			.pipe(map(response => response));
	}

	createPharmacyPermissionPatient(payload: CorpPharmacyPermissionPatientPayload): Observable<IBaseV2<string>> {
		return this.baseGatewayHttpService.patch<IBaseV2<string>>(`authorized_patient`, payload);
	}

	createPricing(payload: CorpCatalogPricingPayload): Observable<string> {
		return this.baseGatewayHttpService
			.post<IBaseV2<string>>(`pharmacy/drug_pricing`, payload)
			.pipe(map(response => response.data));
	}

	updatePricing(id: number, payload: CorpCatalogPricingPayload): Observable<string> {
		return this.baseGatewayHttpService
			.patch<IBaseV2<string>>(`pharmacy/drug_pricing/${id}`, payload)
			.pipe(map(response => response.data));
	}
}
