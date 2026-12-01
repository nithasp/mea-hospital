import { Observable } from "rxjs";
import { map } from "rxjs/operators";

import { Injectable } from "@angular/core";
import { setFilter } from "@shared/functions";
import { IBaseV2, IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import { IInventoryMasterBusinessCategory } from "@shared/models/interfaces/http/IInventoryMasterBusinessCategory";
import {
	IInventoryMasterCategory,
	IInventoryMasterSubCategory
} from "@shared/models/interfaces/http/IInventoryMasterCategory";
import { IInventoryMasterCompanyRemark } from "@shared/models/interfaces/http/IInventoryMasterCompanyRemark";
import { IInventoryMasterCompanyType } from "@shared/models/interfaces/http/IInventoryMasterCompanyType";
import { IInventoryMasterItemStatus } from "@shared/models/interfaces/http/IInventoryMasterItemStatus";
import { IInventoryMasterPONumber } from "@shared/models/interfaces/http/IInventoryMasterPONumber";
import { IInventoryMasterProject } from "@shared/models/interfaces/http/IInventoryMasterProject";
import { IInventoryMasterPurchaseType } from "@shared/models/interfaces/http/IInventoryMasterPurchaseType";
import { IInventoryMasterSetting } from "@shared/models/interfaces/http/IInventoryMasterSetting";
import { IInventoryMasterStockCategory } from "@shared/models/interfaces/http/IInventoryMasterStockCategory";
import { IInventoryMasterUnit } from "@shared/models/interfaces/http/IInventoryMasterUnit";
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
import { BaseGatewayHttpService } from "@shared/services/global-services/base/base-gateway-http.service";
import { BaseHttpService } from "@shared/services/global-services/base/base-http.service";

@Injectable()
export class InventoryMasterOtherSetupHttpService {
	constructor(private baseHttpService: BaseHttpService, private baseGatewayHttpService: BaseGatewayHttpService) {}

	saveCategories(payload: InventoryMasterCategoryPayload[]) {
		return this.baseGatewayHttpService
			.patch<IBaseV2<string>>(`category`, { category_list: payload })
			.pipe(map(response => response));
	}

	deleteCategories(categoriesId: number[]): Observable<IBaseV2<string>> {
		return this.baseGatewayHttpService
			.delete<IBaseV2<string>>(`category`, categoriesId)
			.pipe(map(response => response));
	}

	deleteSubCategories(subCategoriesId: number[]): Observable<IBaseV2<string>> {
		return this.baseGatewayHttpService
			.delete<IBaseV2<string>>(`sub_category`, subCategoriesId)
			.pipe(map(response => response));
	}

	getItemStatusList(filters: any): Observable<IDataV2<IInventoryMasterItemStatus>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<IInventoryMasterItemStatus>>>(`inventory/catalog/item-status`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	saveItemStatus(payload: InventoryMasterItemStatusPayload[]) {
		return this.baseGatewayHttpService.patch<IBaseV2<string>>(`inventory/catalog/item-status`, { item: payload });
	}

	deleteItemStatus(itemStatusID: number): Observable<IBaseV2<string>> {
		return this.baseGatewayHttpService.delete<IBaseV2<string>>(`inventory/catalog/item-status/${itemStatusID}`, {});
	}

	saveUnits(payload: InventoryMasterUnitPayload[]) {
		return this.baseGatewayHttpService
			.patch<IBaseV2<string>>(`unit`, { unit_list: payload })
			.pipe(map(response => response));
	}

	deleteUnit(unitId: number): Observable<IBaseV2<string>> {
		return this.baseGatewayHttpService.delete<IBaseV2<string>>(`unit/${unitId}`, {}).pipe(map(response => response));
	}

	getSettingData(filters: any): Observable<IInventoryMasterSetting> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IInventoryMasterSetting>>(`inventory/setting`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	saveSettingData(payload: InventoryMasterSettingPayload) {
		return this.baseGatewayHttpService
			.patch<IBaseV2<string>>(`inventory/setting`, payload)
			.pipe(map(response => response));
	}

	getCompanyTypeList(filters: any): Observable<IDataV2<IInventoryMasterCompanyType>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<IInventoryMasterCompanyType>>>(`inventory/catalog/company-type`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	saveCompanyTypes(payload: InventoryMasterCompanyTypePayload[]) {
		return this.baseGatewayHttpService
			.patch<IBaseV2<string>>(`inventory/catalog/company-type`, { item: payload })
			.pipe(map(response => response));
	}

	deleteCompanyType(companyTypeId: number): Observable<IBaseV2<string>> {
		return this.baseGatewayHttpService
			.delete<IBaseV2<string>>(`inventory/catalog/company-type/${companyTypeId}`, {})
			.pipe(map(response => response));
	}

	getBusinessCategoryList(filters: any): Observable<IDataV2<IInventoryMasterBusinessCategory>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<IInventoryMasterBusinessCategory>>>(
				`inventory/catalog/business-category`,
				setFilter(filters)
			)
			.pipe(map(response => response.data));
	}

	saveBusinessCategories(payload: InventoryMasterBusinessCategoryPayload[]) {
		return this.baseGatewayHttpService
			.patch<IBaseV2<string>>(`inventory/catalog/business-category`, { item: payload })
			.pipe(map(response => response));
	}

	deleteBusinessCategory(businessCategoryId: number): Observable<IBaseV2<string>> {
		return this.baseGatewayHttpService
			.delete<IBaseV2<string>>(`inventory/catalog/business-category/${businessCategoryId}`, {})
			.pipe(map(response => response));
	}

	getCompanyRemarkList(filters: any): Observable<IDataV2<IInventoryMasterCompanyRemark>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<IInventoryMasterCompanyRemark>>>(`inventory/catalog/company-remark`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	saveCompanyRemark(payload: InventoryMasterCompanyRemarkPayload[]) {
		return this.baseGatewayHttpService
			.patch<IBaseV2<string>>(`inventory/catalog/company-remark`, { item: payload })
			.pipe(map(response => response));
	}

	deleteCompanyRemark(companyRemarkId: number): Observable<IBaseV2<string>> {
		return this.baseGatewayHttpService
			.delete<IBaseV2<string>>(`inventory/catalog/company-remark/${companyRemarkId}`, {})
			.pipe(map(response => response));
	}

	getStockCategoryList(filters: any): Observable<IDataV2<IInventoryMasterStockCategory>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<IInventoryMasterStockCategory>>>(`inventory/catalog/stock-category`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	saveStockCategories(payload: InventoryMasterStockCategoryPayload[]) {
		return this.baseGatewayHttpService
			.patch<IBaseV2<string>>(`inventory/catalog/stock-category`, { item: payload })
			.pipe(map(response => response));
	}

	deleteStockCategory(stockCategoryId: number): Observable<IBaseV2<string>> {
		return this.baseGatewayHttpService
			.delete<IBaseV2<string>>(`inventory/catalog/stock-category/${stockCategoryId}`, {})
			.pipe(map(response => response));
	}

	getPurchaseTypeList(filters: any): Observable<IDataV2<IInventoryMasterPurchaseType>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<IInventoryMasterPurchaseType>>>(`inventory/catalog/purchase-type`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	savePurchaseTypes(payload: InventoryMasterPurchaseTypePayload[]) {
		return this.baseGatewayHttpService
			.patch<IBaseV2<string>>(`inventory/catalog/purchase-type`, { item: payload })
			.pipe(map(response => response));
	}

	deletePurchaseType(purchaseTypeId: number): Observable<IBaseV2<string>> {
		return this.baseGatewayHttpService
			.delete<IBaseV2<string>>(`inventory/catalog/purchase-type/${purchaseTypeId}`, {})
			.pipe(map(response => response));
	}

	getProjectList(filters: any): Observable<IDataV2<IInventoryMasterProject>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<IInventoryMasterProject>>>(`inventory/catalog/project`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	saveProjects(payload: InventoryMasterProjectPayload[]) {
		return this.baseGatewayHttpService
			.patch<IBaseV2<string>>(`inventory/catalog/project`, { item: payload })
			.pipe(map(response => response));
	}

	deleteProject(projectId: number): Observable<IBaseV2<string>> {
		return this.baseGatewayHttpService
			.delete<IBaseV2<string>>(`inventory/catalog/project/${projectId}`, {})
			.pipe(map(response => response));
	}

	getPONumberList(filters: any): Observable<IDataV2<IInventoryMasterPONumber>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<IInventoryMasterPONumber>>>(`inventory/catalog/po-number`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	savePONumber(payload: InventoryMasterPONumberPayload[]) {
		return this.baseGatewayHttpService
			.patch<IBaseV2<string>>(`inventory/catalog/po-number`, { item: payload })
			.pipe(map(response => response));
	}

	deletePONumber(poNumberId: number): Observable<IBaseV2<string>> {
		return this.baseGatewayHttpService
			.delete<IBaseV2<string>>(`inventory/catalog/po-number/${poNumberId}`, {})
			.pipe(map(response => response));
	}

  getInventoryStockCategoryList(filters: any): Observable<IDataV2<IInventoryMasterCategory>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<IInventoryMasterCategory>>>(`category`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	getSubCategories(categoryId: number): Observable<Array<IInventoryMasterSubCategory>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<Array<IInventoryMasterSubCategory>>>(`sub_category/${categoryId}`)
			.pipe(map(response => response.data));
	}
}
