import { Observable } from "rxjs";
import { map } from "rxjs/operators";

import { Injectable } from "@angular/core";
import { IBaseV2, IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import { InventoryMasterBusinessCategoryPayload } from "@shared/models/payload/inventory-master-business-category.payload";
import { InventoryMasterCategoryPayload } from "@shared/models/payload/inventory-master-category.payload";
import { InventoryMasterCompanyRemarkPayload } from "@shared/models/payload/inventory-master-company-remark.payload";
import { InventoryMasterCompanyTypePayload } from "@shared/models/payload/inventory-master-company-type.payload";
import { InventoryMasterItemStatusPayload } from "@shared/models/payload/inventory-master-item-status.payload";
import { InventoryMasterPONumberPayload } from "@shared/models/payload/inventory-master-po-number.payload";
import { InventoryMasterProjectPayload } from "@shared/models/payload/inventory-master-project.payload";
import { InventoryMasterPurchaseTypePayload } from "@shared/models/payload/inventory-master-purchase-type.payload";
import { InventoryMasterSettingPayload } from "@shared/models/payload/inventory-master-setting.payload";
import { InventoryMasterStockCategoryPayload } from "@shared/models/payload/inventory-master-stock-category.payload";
import { InventoryMasterUnitPayload } from "@shared/models/payload/inventory-master-unit.payload";
import { InventoryMasterBusinessCategoryViewModel } from "@shared/models/view/inventory-master-business-category.view";
import {
	InventoryMasterCategoryViewModel,
	InventoryMasterSubCategoryViewModel
} from "@shared/models/view/inventory-master-category.view";
import { InventoryMasterCompanyRemarkViewModel } from "@shared/models/view/inventory-master-company-remark";
import { InventoryMasterCompanyTypeViewModel } from "@shared/models/view/inventory-master-company-type.view";
import { InventoryMasterItemStatusViewModel } from "@shared/models/view/inventory-master-item-status.view";
import { InventoryMasterPONumberViewModel } from "@shared/models/view/inventory-master-po-number.view";
import { InventoryMasterProjectViewModel } from "@shared/models/view/inventory-master-project.view";
import { InventoryMasterPurchaseTypeViewModel } from "@shared/models/view/inventory-master-purchase-type.view";
import { InventoryMasterSettingViewModel } from "@shared/models/view/inventory-master-setting.view";
import { InventoryMasterStockCategoryViewModel } from "@shared/models/view/inventory-master-stock-category";
import { InventoryMasterUnitViewModel } from "@shared/models/view/inventory-master-unit.view";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

import { InventoryMasterOtherSetupHttpService } from "../http/inventory-master-other-setup-http.service";

@Injectable()
export class InventoryMasterOtherSetupWrapperService {
	constructor(
		private otherSetupHttpService: InventoryMasterOtherSetupHttpService,
		private autocompleteService: AutocompleteService
	) {}


	saveCategories(payload: InventoryMasterCategoryPayload[]): Observable<IBaseV2<string>> {
		return this.otherSetupHttpService.saveCategories(payload);
	}

	deleteCategories(categoriesId: number[]): Observable<IBaseV2<string>> {
		return this.otherSetupHttpService.deleteCategories(categoriesId);
	}

	deleteSubCategories(subCategoriesId: number[]): Observable<IBaseV2<string>> {
		return this.otherSetupHttpService.deleteSubCategories(subCategoriesId);
	}

	getItemStatusList(filters: any): Observable<IDataV2<InventoryMasterItemStatusViewModel>> {
		return this.otherSetupHttpService.getItemStatusList(filters).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item =>
						InventoryMasterItemStatusViewModel.mapFromHttpModel(item)
					);
					return { ...response, content: formattedContent };
				} else return response as any;
			})
		);
	}

	getAutoCompleteItemStatusListName(filter: any): Observable<AutoCompleteOption<InventoryMasterItemStatusViewModel>[]> {
		return this.autocompleteService.getAutocompleteOptionsV2<InventoryMasterItemStatusViewModel>(
			this.otherSetupHttpService.getItemStatusList(filter),
			item =>
				AutoCompleteOption.mapData<InventoryMasterItemStatusViewModel>(
					item,
					["id"],
					["item_status_name"],
					["item_status_id"]
				)
		);
	}

	saveItemStatus(payload: InventoryMasterItemStatusPayload[]): Observable<IBaseV2<string>> {
		return this.otherSetupHttpService.saveItemStatus(payload);
	}

	deleteItemStatus(itemStatusID: number): Observable<IBaseV2<string>> {
		return this.otherSetupHttpService.deleteItemStatus(itemStatusID);
	}


	saveUnits(payload: InventoryMasterUnitPayload[]): Observable<IBaseV2<string>> {
		return this.otherSetupHttpService.saveUnits(payload);
	}

	deleteUnit(unitID: number): Observable<IBaseV2<string>> {
		return this.otherSetupHttpService.deleteUnit(unitID);
	}

	getSettingData(filters: any): Observable<InventoryMasterSettingViewModel> {
		return this.otherSetupHttpService.getSettingData(filters).pipe(
			map(response => {
				if (response) {
					let formattedContent = InventoryMasterSettingViewModel.mapFromHttpModel(response);
					return { ...formattedContent };
				} else return response;
			})
		);
	}

	saveSettingData(payload: InventoryMasterSettingPayload): Observable<IBaseV2<string>> {
		return this.otherSetupHttpService.saveSettingData(payload);
	}

	getCompanyTypeList(filters: any): Observable<IDataV2<InventoryMasterCompanyTypeViewModel>> {
		return this.otherSetupHttpService.getCompanyTypeList(filters).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item =>
						InventoryMasterCompanyTypeViewModel.mapFromHttpModel(item)
					);
					return { ...response, content: formattedContent };
				} else return response;
			})
		);
	}

	saveCompanyTypes(payload: InventoryMasterCompanyTypePayload[]): Observable<IBaseV2<string>> {
		return this.otherSetupHttpService.saveCompanyTypes(payload);
	}

	deleteCompanyType(companyTypeId: number): Observable<IBaseV2<string>> {
		return this.otherSetupHttpService.deleteCompanyType(companyTypeId);
	}

	getBusinessCategoryList(filters: any): Observable<IDataV2<InventoryMasterBusinessCategoryViewModel>> {
		return this.otherSetupHttpService.getBusinessCategoryList(filters).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item =>
						InventoryMasterBusinessCategoryViewModel.mapFromHttpModel(item)
					);
					return { ...response, content: formattedContent };
				} else return response;
			})
		);
	}

	saveBusinessCategories(payload: InventoryMasterBusinessCategoryPayload[]): Observable<IBaseV2<string>> {
		return this.otherSetupHttpService.saveBusinessCategories(payload);
	}

	deleteBusinessCategory(businessCategoryId: number): Observable<IBaseV2<string>> {
		return this.otherSetupHttpService.deleteBusinessCategory(businessCategoryId);
	}

	getCompanyRemarkList(filters: any): Observable<IDataV2<InventoryMasterCompanyRemarkViewModel>> {
		return this.otherSetupHttpService.getCompanyRemarkList(filters).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item =>
						InventoryMasterCompanyRemarkViewModel.mapFromHttpModel(item)
					);
					return { ...response, content: formattedContent };
				} else return response;
			})
		);
	}

	saveCompanyRemark(payload: InventoryMasterCompanyRemarkPayload[]): Observable<IBaseV2<string>> {
		return this.otherSetupHttpService.saveCompanyRemark(payload);
	}

	deleteCompanyRemark(companyRemarkId: number): Observable<IBaseV2<string>> {
		return this.otherSetupHttpService.deleteCompanyRemark(companyRemarkId);
	}

	getStockCategoryList(filters: any): Observable<IDataV2<InventoryMasterStockCategoryViewModel>> {
		return this.otherSetupHttpService.getStockCategoryList(filters).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item =>
						InventoryMasterStockCategoryViewModel.mapFromHttpModel(item)
					);
					return { ...response, content: formattedContent };
				} else return response;
			})
		);
	}

	getStockCategoryListComboFilter(filters: any): Observable<Array<AutoCompleteOption<any>>> {
		return this.otherSetupHttpService.getStockCategoryList(filters).pipe(
			map(response => {
				let formattedContent: Array<any> = [];
				if (response?.content && Array.isArray(response.content)) {
					response.content.map(data => {
						formattedContent.push({
							label: data.stock_category_name,
							value: data.id,
							checked: false
						});
					});
				}
				return formattedContent as any;
			})
		);
	}

	saveStockCategories(payload: InventoryMasterStockCategoryPayload[]): Observable<IBaseV2<string>> {
		return this.otherSetupHttpService.saveStockCategories(payload);
	}

	deleteStockCategory(stockCategoryId: number): Observable<IBaseV2<string>> {
		return this.otherSetupHttpService.deleteStockCategory(stockCategoryId);
	}

	getPurchaseTypeList(filters: any): Observable<IDataV2<InventoryMasterPurchaseTypeViewModel>> {
		return this.otherSetupHttpService.getPurchaseTypeList(filters).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item =>
						InventoryMasterPurchaseTypeViewModel.mapFromHttpModel(item)
					);
					return { ...response, content: formattedContent };
				} else return response;
			})
		);
	}

	getPurchaseTypeListAutoComplete(
		filters: any
	): Observable<AutoCompleteOption<InventoryMasterPurchaseTypeViewModel>[]> {
		return this.autocompleteService.getAutocompleteOptionsV2<InventoryMasterPurchaseTypeViewModel>(
			this.getPurchaseTypeList(filters),
			item =>
				AutoCompleteOption.mapData<InventoryMasterPurchaseTypeViewModel>(
					item,
					["id"],
					["purchase_type_name"]
				)
		);
	}

	savePurchaseTypes(payload: InventoryMasterPurchaseTypePayload[]): Observable<IBaseV2<string>> {
		return this.otherSetupHttpService.savePurchaseTypes(payload);
	}

	deletePurchaseType(purchaseTypeId: number): Observable<IBaseV2<string>> {
		return this.otherSetupHttpService.deletePurchaseType(purchaseTypeId);
	}

	getProjectList(filters: any): Observable<IDataV2<InventoryMasterProjectViewModel>> {
		return this.otherSetupHttpService.getProjectList(filters).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item => InventoryMasterProjectViewModel.mapFromHttpModel(item));
					return { ...response, content: formattedContent };
				} else return response;
			})
		);
	}

	getProjectListAutoComplete(filters: any): Observable<AutoCompleteOption<InventoryMasterProjectViewModel>[]> {
		return this.autocompleteService.getAutocompleteOptionsV2<InventoryMasterProjectViewModel>(
			this.getProjectList(filters),
			item => AutoCompleteOption.mapData<InventoryMasterProjectViewModel>(item, ["id"], ["project_name"])
		);
	}

	saveProjects(payload: InventoryMasterProjectPayload[]): Observable<IBaseV2<string>> {
		return this.otherSetupHttpService.saveProjects(payload);
	}

	deleteProject(projectId: number): Observable<IBaseV2<string>> {
		return this.otherSetupHttpService.deleteProject(projectId);
	}

	getPONumberList(filters: any): Observable<IDataV2<InventoryMasterPONumberViewModel>> {
		return this.otherSetupHttpService.getPONumberList(filters).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item => InventoryMasterPONumberViewModel.mapFromHttpModel(item));
					return { ...response, content: formattedContent };
				} else return response;
			})
		);
	}

	getPONumberListAutoComplete(filters: any): Observable<AutoCompleteOption<InventoryMasterPONumberViewModel>[]> {
		return this.autocompleteService.getAutocompleteOptionsV2<InventoryMasterPONumberViewModel>(
			this.getPONumberList(filters),
			item => AutoCompleteOption.mapData<InventoryMasterPONumberViewModel>(item, ["id"], ["prefix"])
		);
	}

	savePONumber(payload: InventoryMasterPONumberPayload[]): Observable<IBaseV2<string>> {
		return this.otherSetupHttpService.savePONumber(payload);
	}

	deletePONumber(poNumberId: number): Observable<IBaseV2<string>> {
		return this.otherSetupHttpService.deletePONumber(poNumberId);
	}

	getCompanyTypeAutoCompeleteOptions(
		filters: any
	): Observable<Array<AutoCompleteOption<InventoryMasterCompanyTypeViewModel>>> {
		return this.autocompleteService.getAutocompleteOptionsV2<InventoryMasterCompanyTypeViewModel>(
			this.otherSetupHttpService.getCompanyTypeList(filters),
			item => {
				const mappedItem = AutoCompleteOption.mapData<InventoryMasterCompanyTypeViewModel>(
					item,
					["id"],
					["company_type_name"]
				);
				return mappedItem;
			}
		);
	}

	getBusinessCategoryTypeAutoCompeleteOptions(
		filters: any
	): Observable<Array<AutoCompleteOption<InventoryMasterBusinessCategoryViewModel>>> {
		return this.autocompleteService.getAutocompleteOptionsV2<InventoryMasterBusinessCategoryViewModel>(
			this.otherSetupHttpService.getBusinessCategoryList(filters),
			item => {
				const mappedItem = AutoCompleteOption.mapData<InventoryMasterBusinessCategoryViewModel>(
					item,
					["id"],
					["business_category_name"]
				);
				return mappedItem;
			}
		);
	}

	getCompanyRemarkAutoCompeleteOptions(
		filters: any
	): Observable<Array<AutoCompleteOption<InventoryMasterCompanyRemarkViewModel>>> {
		return this.autocompleteService.getAutocompleteOptionsV2<InventoryMasterCompanyRemarkViewModel>(
			this.otherSetupHttpService.getCompanyRemarkList(filters),
			item => {
				const mappedItem = AutoCompleteOption.mapData<InventoryMasterCompanyRemarkViewModel>(
					item,
					["id"],
					["company_remark_name"]
				);
				return mappedItem;
			}
		);
	}

	getStockCategoryListAutoCompeleteOptions(
		filters: any
	): Observable<Array<AutoCompleteOption<InventoryMasterStockCategoryViewModel>>> {
		return this.autocompleteService.getAutocompleteOptionsV2<InventoryMasterStockCategoryViewModel>(
			this.otherSetupHttpService.getStockCategoryList(filters),
			item => {
				const mappedItem = AutoCompleteOption.mapData<InventoryMasterStockCategoryViewModel>(
					item,
					["id"],
					["stock_category_name"]
				);
				return mappedItem;
			}
		);
	}

	getInventoryStockCategoryListAutoCompeleteOptions(
		filters: any
	): Observable<Array<AutoCompleteOption<InventoryMasterCategoryViewModel>>> {
		return this.autocompleteService.getAutocompleteOptionsV2<InventoryMasterCategoryViewModel>(
			this.otherSetupHttpService.getInventoryStockCategoryList(filters),
			item => {
				const mappedItem = AutoCompleteOption.mapData<InventoryMasterCategoryViewModel>(
					item,
					["id"],
					["category_name"]
				);
				return mappedItem;
			}
		);
	}

	getInventoryProjectyListAutoCompeleteOptions(
		filters: any
	): Observable<Array<AutoCompleteOption<InventoryMasterProjectViewModel>>> {
		return this.autocompleteService.getAutocompleteOptionsV2<InventoryMasterProjectViewModel>(
			this.otherSetupHttpService.getProjectList(filters),
			item => {
				const mappedItem = AutoCompleteOption.mapData<InventoryMasterProjectViewModel>(
					item,
					["project_id"],
					["project_name"]
				);
				return mappedItem;
			}
		);
	}
}
