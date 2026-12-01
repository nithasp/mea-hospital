import { map, Observable } from "rxjs";

import { Injectable } from "@angular/core";
import { setFilter } from "@shared/functions/form.functions";
import { IBaseV2, IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import { ICorpCatalogCategory, ICorpCatalogSubCategory } from "@shared/models/interfaces/http/ICorpCatalogCategory";
import { ICorpCatalogDosageForm } from "@shared/models/interfaces/http/ICorpCatalogDosageForm";
import { ICorpCatalogDrugControlType } from "@shared/models/interfaces/http/ICorpCatalogDrugControlType";
import { ICorpCatalogDrugFamily } from "@shared/models/interfaces/http/ICorpCatalogDrugFamily";
import { ICorpCatalogDrugFormulatorSystem } from "@shared/models/interfaces/http/ICorpCatalogDrugFormulatorSystem";
import { ICorpCatalogDrugType } from "@shared/models/interfaces/http/ICorpCatalogDrugType";
import { IUnit } from "@shared/models/interfaces/http/IUnit";
import { BaseGatewayHttpService } from "@shared/services/global-services/base/base-gateway-http.service";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { IGenericName } from "@shared/models/interfaces/http/IGenericName";

@Injectable()
export class CorpPharmacyCatalogHttpService {
	constructor(private baseGatewayHttpService: BaseGatewayHttpService) {}

	getCatalogUnit(filters: any): Observable<IDataV2<IUnit>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<IUnit>>>(`unit`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	getDosageFormList(filters: any): Observable<IDataV2<ICorpCatalogDosageForm>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<ICorpCatalogDosageForm>>>(`dosage_form`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	getCategories(filters: any): Observable<IDataV2<ICorpCatalogCategory>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<ICorpCatalogCategory>>>(`category`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	getSubCategories(categoryId: number): Observable<IDataV2<ICorpCatalogSubCategory>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<ICorpCatalogSubCategory>>>(`sub_category/${categoryId}`)
			.pipe(map(response => response.data));
	}

	getDrugFamilyList(filters: any): Observable<IDataV2<ICorpCatalogDrugFamily>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<ICorpCatalogDrugFamily>>>(`drug_family`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	getDrugTypeList(filters: any): Observable<IDataV2<ICorpCatalogDrugType>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<ICorpCatalogDrugType>>>(`drug_type`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	getDrugControlType(filters: any): Observable<IDataV2<ICorpCatalogDrugControlType>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<ICorpCatalogDrugControlType>>>(`drug_control_type`)
			.pipe(map(response => response.data));
	}

	getDrugFormulatorType(filters: any): Observable<ICorpCatalogDrugFormulatorSystem> {
		return this.baseGatewayHttpService
			.get<IBaseV2<ICorpCatalogDrugFormulatorSystem>>(`drug_formulatory_system`)
			.pipe(map(response => response.data));
	}

	deleteDocument(itemID: string): Observable<IBaseV2<string>> {
		return this.baseGatewayHttpService.delete<IBaseV2<string>>(`bucket/${itemID}`, {}).pipe(map(response => response));
	}

	getGenericName(filters: ICommonFiltersV2): Observable<IDataV2<IGenericName>> {
		return this.baseGatewayHttpService
			.post<IBaseV2<IDataV2<IGenericName>>>(`pharmacy/generic-name/list`, filters)
			.pipe(map(response => response.data));
	}
}
