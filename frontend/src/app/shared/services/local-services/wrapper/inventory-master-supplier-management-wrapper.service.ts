import { map, Observable } from "rxjs";

import { Injectable } from "@angular/core";
import { IBaseV2, IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import { IInventoryMasterSupplierFilters } from "@shared/models/interfaces/filters/IInventoryMasterSupplierFilters";
import { InventoryMasterSupplierPayload } from "@shared/models/payload/inventory-master-supplier.payload";
import { InventoryMasterSupplierManagementContactPersonPayload } from "@shared/models/payload/inventory-master-supplier-management-contact-person.payload";
import { InventoryMasterSupplierManagementVendorPayload } from "@shared/models/payload/inventory-master-supplier-management-vendor.payload";
import { InventoryMasterContactPersonViewModel } from "@shared/models/view/inventory-master-contact-person.view";
import { InventoryMasterSupplierViewModel } from "@shared/models/view/inventory-master-supplier.view";
import { InventoryMasterSupplierManagementItemListViewModel } from "@shared/models/view/inventory-master-supplier-management-item-list.view";
import { InventoryMasterSupplierManagementVendorViewModel } from "@shared/models/view/inventory-master-supplier-management-vendor.view";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

import { InventoryMasterSupplierManagementHttpServices } from "../http/inventory-master-supplier-management-http.service";

@Injectable()
export class InventoryMasterSupplierManagementWrapperServices {
	constructor(
		private supplierManagementHttpServices: InventoryMasterSupplierManagementHttpServices,
		private autocompleteService: AutocompleteService
	) {}

	getVendorList(filters: any): Observable<IDataV2<InventoryMasterSupplierManagementVendorViewModel>> {
		return this.supplierManagementHttpServices.getVendorList(filters).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item =>
						InventoryMasterSupplierManagementVendorViewModel.mapFromHttpModel(item)
					);
					return { ...response, content: formattedContent };
				} else return response;
			})
		);
	}

	createInventoryMasterVendor(payload: InventoryMasterSupplierManagementVendorPayload): Observable<IBaseV2<string>> {
		return this.supplierManagementHttpServices.createInventoryMasterVendor(payload);
	}

	getInventoryMasterVendorById(vendorId: number): Observable<any> {
		return this.supplierManagementHttpServices.getInventoryMasterVendorById(vendorId).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content;
					return { ...response, content: formattedContent };
				} else return response as any;
			})
		);
	}

	getInventoryMasterSupplierList(
		filters: IInventoryMasterSupplierFilters = {}
	): Observable<IDataV2<InventoryMasterSupplierViewModel>> {
		return this.supplierManagementHttpServices.getInventoryMasterSupplierList(filters).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item => InventoryMasterSupplierViewModel.mapFromHttpModel(item));
					return { ...response, content: formattedContent };
				} else return response as any;
			})
		);
	}

	getInventoryMasterSupplierByID(supplierID: number): Observable<InventoryMasterSupplierViewModel> {
		return this.supplierManagementHttpServices
			.getInventoryMasterSupplierByID(supplierID)
			.pipe(map(response => InventoryMasterSupplierViewModel.mapFromHttpModel(response)));
	}

	saveInventoryMasterSupplier(payload: InventoryMasterSupplierPayload): Observable<InventoryMasterSupplierViewModel> {
		return this.supplierManagementHttpServices
			.saveInventoryMasterSupplier(payload)
			.pipe(map(response => InventoryMasterSupplierViewModel.mapFromHttpModel(response)));
	}

	getContactPersonList(filters: any = {}): Observable<any> {
		return this.supplierManagementHttpServices.getContactPersonList(filters).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item =>
						InventoryMasterContactPersonViewModel.mapFromHttpModel(item)
					);
					return { ...response, content: formattedContent };
				} else return response as any;
			})
		);
	}

	deleteContactPerson(Id: number): Observable<any> {
		return this.supplierManagementHttpServices.deleteContactPerson(Id).pipe(map(response => response));
	}

	deleteContactPersonInfo(Id: number): Observable<any> {
		return this.supplierManagementHttpServices.deleteContactPersonInfo(Id).pipe(map(response => response));
	}

	deleteContactPersonImage(Id: number): Observable<any> {
		return this.supplierManagementHttpServices.deleteContactPersonImage(Id).pipe(map(response => response));
	}

	saveInventoryMasterContactPerson(payload: InventoryMasterSupplierManagementContactPersonPayload): Observable<any> {
		return this.supplierManagementHttpServices.saveContactPerson(payload).pipe(map(response => response));
	}


	getVendorListAutoCompeleteOptionsByName(
		filters: any
	): Observable<Array<AutoCompleteOption<InventoryMasterSupplierManagementVendorViewModel>>> {
		return this.autocompleteService.getAutocompleteOptionsV2<InventoryMasterSupplierManagementVendorViewModel>(
			this.supplierManagementHttpServices.getVendorList(filters),
			(item: InventoryMasterSupplierManagementVendorViewModel) => {
				const mappedItem = AutoCompleteOption.mapData<InventoryMasterSupplierManagementVendorViewModel>(
					item,
					["id"],
					["vendor_name"]
				);
				return mappedItem;
			}
		);
	}

	getVendorListAutoCompeleteOptionsById(
		filters: any
	): Observable<Array<AutoCompleteOption<InventoryMasterSupplierManagementVendorViewModel>>> {
		return this.autocompleteService.getAutocompleteOptionsV2<InventoryMasterSupplierManagementVendorViewModel>(
			this.supplierManagementHttpServices.getVendorList(filters),
			(item: InventoryMasterSupplierManagementVendorViewModel) => {
				const mappedItem = AutoCompleteOption.mapData<InventoryMasterSupplierManagementVendorViewModel>(
					item,
					["id"],
					["vendor_id"]
				);
				return mappedItem;
			}
		);
	}

	getSupplierListAutoCompeleteOptionsById(filters: any): Observable<Array<AutoCompleteOption<any>>> {
		return this.autocompleteService.getAutocompleteOptionsV2<any>(
			this.supplierManagementHttpServices.getInventoryMasterSupplierList(filters),
			(item: any) => {
				const mappedItem = AutoCompleteOption.mapData<InventoryMasterSupplierViewModel>(item, ["id"], ["supplier_id"]);
				return mappedItem;
			}
		);
	}

  getSupplierListAutoCompeleteOptionsByName(filters: any): Observable<Array<AutoCompleteOption<any>>> {
		return this.autocompleteService.getAutocompleteOptionsV2<any>(
			this.supplierManagementHttpServices.getInventoryMasterSupplierList(filters),
			(item: any) => {
				const mappedItem = AutoCompleteOption.mapData<InventoryMasterSupplierViewModel>(
					item,
					["id"],
					["supplier_name"]
				);
				return mappedItem;
			}
		);
	}


	getInventoryMasterVendorItemList(filters: any) {
		return this.supplierManagementHttpServices.getInventoryMasterVendorItemList(filters).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item =>
						InventoryMasterSupplierManagementItemListViewModel.mapFromHttpModel(item)
					);
					return { ...response, content: formattedContent };
				} else return response as any;
			})
		);
	}

	savePinedContactPerson(payload: any): Observable<any> {
		return this.supplierManagementHttpServices.savePinedContactPerson(payload).pipe(map(response => response));
	}

	deletePrincipalManefactureByIds(Id: number, type: string): Observable<any> {
		return this.supplierManagementHttpServices
			.deletePrincipalManefactureByIds(Id, type)
			.pipe(map(response => response));
	}
}
