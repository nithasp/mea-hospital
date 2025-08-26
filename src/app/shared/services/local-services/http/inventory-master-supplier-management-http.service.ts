import { map, Observable } from "rxjs";

import { Injectable } from "@angular/core";
import { IBaseV2, IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import { IInventoryMasterSupplierFilters } from "@shared/models/interfaces/filters/IInventoryMasterSupplierFilters";
import { IInventoryMasterContactPerson } from "@shared/models/interfaces/http/IInventoryMasterContactPerson";
import { IInventoryMasterSupplier } from "@shared/models/interfaces/http/IInventoryMasterSupplier";
import { IInventoryMasterSupplierManagementItemList } from "@shared/models/interfaces/http/IInventoryMasterSupplierManagmentItemList";
import { IInventoryMasterVendor } from "@shared/models/interfaces/http/IInventoryMasterVendor";
import { InventoryMasterSupplierPayload } from "@shared/models/payload/inventory-master-supplier.payload";
import { InventoryMasterSupplierManagementContactPersonPayload } from "@shared/models/payload/inventory-master-supplier-management-contact-person.payload";
import { InventoryMasterSupplierManagementVendorPayload } from "@shared/models/payload/inventory-master-supplier-management-vendor.payload";
import { BaseGatewayHttpService } from "@shared/services/global-services/base/base-gateway-http.service";

@Injectable()
export class InventoryMasterSupplierManagementHttpServices {
	constructor(private baseHttpService: BaseGatewayHttpService) {}

	getVendorList(filters: any): Observable<IDataV2<IInventoryMasterVendor>> {
		return this.baseHttpService
			.post<IBaseV2<IDataV2<IInventoryMasterVendor>>>(`inventory/vendor`, filters)
			.pipe(map(response => response.data));
	}

	createInventoryMasterVendor(payload: InventoryMasterSupplierManagementVendorPayload): Observable<IBaseV2<string>> {
		return this.baseHttpService.patch<IBaseV2<string>>(`inventory/vendor`, payload).pipe(map(response => response));
	}

	getInventoryMasterVendorById(vendorId: number): Observable<any> {
		return this.baseHttpService.get<IBaseV2<any>>(`inventory/vendor/${vendorId}`).pipe(map(response => response.data));
	}

	getInventoryMasterSupplierList(
		filters: IInventoryMasterSupplierFilters
	): Observable<IDataV2<IInventoryMasterSupplier>> {
		return this.baseHttpService
			.post<IBaseV2<IDataV2<IInventoryMasterSupplier>>>(`inventory/supplier`, filters)
			.pipe(map(response => response.data));
	}

	getInventoryMasterSupplierByID(supplierID: number): Observable<IInventoryMasterSupplier> {
		return this.baseHttpService
			.get<IBaseV2<IInventoryMasterSupplier>>(`inventory/supplier/${supplierID}`)
			.pipe(map(response => response.data));
	}

	saveInventoryMasterSupplier(payload: InventoryMasterSupplierPayload): Observable<IInventoryMasterSupplier> {
		return this.baseHttpService
			.patch<IBaseV2<IInventoryMasterSupplier>>(`inventory/supplier`, payload)
			.pipe(map(response => response.data));
	}

	getContactPersonList(filters: any = {}): Observable<IDataV2<IInventoryMasterContactPerson>> {
		return this.baseHttpService
			.get<IBaseV2<IDataV2<IInventoryMasterContactPerson>>>(`inventory/contact_person`, filters)
			.pipe(map(response => response.data));
	}

	getInventoryMasterVendorItemList(filters: any) {
		return this.baseHttpService
			.post<IBaseV2<IDataV2<IInventoryMasterSupplierManagementItemList>>>(`inventory/item-info/supplier`, filters)
			.pipe(map(response => response.data));
	}
	saveContactPerson(
		payload: InventoryMasterSupplierManagementContactPersonPayload
	): Observable<IInventoryMasterContactPerson> {
		return this.baseHttpService
			.patch<IBaseV2<IInventoryMasterContactPerson>>(`inventory/contact_person`, payload)
			.pipe(map(response => response.data));
	}

	deleteContactPerson(Id: number): Observable<any> {
		return this.baseHttpService
			.delete<IBaseV2<any>>(`inventory/contact_person/${Id}`)
			.pipe(map(response => response.data));
	}

	deleteContactPersonInfo(Id: number): Observable<any> {
		return this.baseHttpService
			.delete<IBaseV2<any>>(`inventory/contact_person/contact_details/${Id}`)
			.pipe(map(response => response.data));
	}

	deleteContactPersonImage(Id: number): Observable<any> {
		return this.baseHttpService
			.delete<IBaseV2<any>>(`inventory/contact_person/contact_images/${Id}`)
			.pipe(map(response => response.data));
	}

	savePinedContactPerson(payload: any): Observable<any> {
		return this.baseHttpService
			.patch<IBaseV2<string>>(`inventory/contact_person/pin`, payload)
			.pipe(map(response => response.data));
	}

	deletePrincipalManefactureByIds(Id: number, type: string): Observable<any> {
		return this.baseHttpService
			.delete<IBaseV2<any>>(`inventory/vendor/${type}/${Id}`)
			.pipe(map(response => response.data));
	}
}
