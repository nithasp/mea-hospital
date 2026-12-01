import { map, Observable, of } from "rxjs";

import { Injectable } from "@angular/core";
import { CATALOG_CONFIG } from "@shared/constants/catalog-config";
import { IBaseV2 } from "@shared/models/interfaces/base/IBaseV2";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { ICorpCatalogCategory, ICorpCatalogSubCategory } from "@shared/models/interfaces/http/ICorpCatalogCategory";
import { ICorpCatalogDosageForm } from "@shared/models/interfaces/http/ICorpCatalogDosageForm";
import { ICorpCatalogDrugControlType } from "@shared/models/interfaces/http/ICorpCatalogDrugControlType";
import { ICorpCatalogDrugFamily } from "@shared/models/interfaces/http/ICorpCatalogDrugFamily";
import { ICorpCatalogDrugFormulatorSystem } from "@shared/models/interfaces/http/ICorpCatalogDrugFormulatorSystem";
import { ICorpCatalogDrugType } from "@shared/models/interfaces/http/ICorpCatalogDrugType";
import { IUnit } from "@shared/models/interfaces/http/IUnit";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

import { CorpPharmacyCatalogHttpService } from "../http/corp-pharmacy-catalog-http.service";
import { IGenericName } from "@shared/models/interfaces/http/IGenericName";

@Injectable()
export class CorpPharmacyCatalogWrapperService {
	constructor(
		private pharmacyCatalogHttpService: CorpPharmacyCatalogHttpService,
		private autocompleteService: AutocompleteService,
		private masterDataService: MasterDataService
	) {}

	getUnitForAutocomplete(filters: ICommonFiltersV2 = {}): Observable<AutoCompleteOption<IUnit>[]> {
		return this.autocompleteService.getAutocompleteOptionsV2<IUnit>(
			this.pharmacyCatalogHttpService.getCatalogUnit(filters),
			item => AutoCompleteOption.mapData<IUnit>(item, ["id"], ["unit_english"], ["unit_local"])
		);
	}

	getDosageForAutoComplete(filters: ICommonFiltersV2 = {}): Observable<AutoCompleteOption<ICorpCatalogDosageForm>[]> {
		return this.autocompleteService.getAutocompleteOptionsV2<ICorpCatalogDosageForm>(
			this.pharmacyCatalogHttpService.getDosageFormList(filters),
			item => AutoCompleteOption.mapData<ICorpCatalogDosageForm>(item, ["id"], ["form_name"], ["form_name_local"])
		);
	}

	getDrugFamilyForAutoComplete(
		filter: ICommonFiltersV2 = {}
	): Observable<AutoCompleteOption<ICorpCatalogDrugFamily>[]> {
		return this.autocompleteService.getAutocompleteOptionsV2<ICorpCatalogDrugFamily>(
			this.pharmacyCatalogHttpService.getDrugFamilyList(filter),
			item => AutoCompleteOption.mapData<ICorpCatalogDrugFamily>(item, ["id"], ["drug_family_name"])
		);
	}

	getDrugTypeForAutoComplete(filter: ICommonFiltersV2 = {}): Observable<AutoCompleteOption<ICorpCatalogDrugType>[]> {
		return this.autocompleteService.getAutocompleteOptionsV2<ICorpCatalogDrugType>(
			this.pharmacyCatalogHttpService.getDrugTypeList(filter),
			item => AutoCompleteOption.mapData<ICorpCatalogDrugType>(item, ["id"], ["drug_name"])
		);
	}

	getCategoryFroAutoComplete(filters: ICommonFiltersV2 = {}): Observable<AutoCompleteOption<ICorpCatalogCategory>[]> {
		return this.autocompleteService.getAutocompleteOptionsV2<ICorpCatalogCategory>(
			this.pharmacyCatalogHttpService.getCategories(filters),
			item => AutoCompleteOption.mapData<ICorpCatalogCategory>(item, ["id"], ["category_name"])
		);
	}

	getAuoCompleteSubCategory(id: number): Observable<AutoCompleteOption<ICorpCatalogSubCategory>[]> {
		return this.pharmacyCatalogHttpService.getSubCategories(id).pipe(
			// TODO change the type of any
			map((response: any) => {
				let formattedContent: Array<AutoCompleteOption<any>> = [];
				if (response) {
					response.map((subcategory: ICorpCatalogSubCategory) => {
						formattedContent.push({
							value: subcategory.category_name,
							id: subcategory.id,
							data: subcategory.module
						});
					});
				}
				return formattedContent as Array<AutoCompleteOption<any>>;
			})
		);
	}

	getAuoCompleteDrugControl(
		filter: ICommonFiltersV2 | any = {}
	): Observable<AutoCompleteOption<ICorpCatalogDrugControlType>[]> {
		const module = CATALOG_CONFIG.PHARMACY.key.toString();
		(filter.module = module), (filter.type = "drug_control_type");
		return this.pharmacyCatalogHttpService.getDrugControlType(filter).pipe(
			// TODO change the type of any
			map((response: any) => {
				let formattedContent: Array<AutoCompleteOption<any>> = [];
				if (response) {
					response.map((drugControlType: ICorpCatalogDrugControlType) => {
						formattedContent.push({
							label: drugControlType.type,
							value: drugControlType.type,
							id: drugControlType.id,
							data: drugControlType
						});
					});
				}
				return formattedContent as Array<AutoCompleteOption<any>>;
			})
		);
	}

	getAuoCompleteDrugFormulatorType(
		filter: ICommonFiltersV2 | any = {}
	): Observable<AutoCompleteOption<ICorpCatalogDrugFormulatorSystem>[]> {
		const module = CATALOG_CONFIG.PHARMACY.key.toString();
		(filter.module = module), (filter.type = "formulary");
		return this.pharmacyCatalogHttpService.getDrugFormulatorType(filter).pipe(
			// TODO change the type of any
			map((response: any) => {
				let formattedContent: Array<AutoCompleteOption<any>> = [];
				if (response) {
					response.map((drugControlType: ICorpCatalogDrugFormulatorSystem) => {
						formattedContent.push({
							label: drugControlType.name,
							value: drugControlType.name,
							id: drugControlType.id,
							data: drugControlType
						});
					});
				}
				return formattedContent as Array<AutoCompleteOption<any>>;
			})
		);
	}

	uploadDocument(path: string, file: File): Observable<any> {
		const formData = new FormData();
		formData.append("file", file);
		return this.masterDataService.uploadFileV2(path, formData);
	}

	getDocuments(mimeType: string, domain: string, fileName: string): Observable<Blob> {
		const endPoint = `${domain}`;
		return this.masterDataService.getDocumentV2(mimeType, endPoint);
	}

	deleteDocument(id: string): Observable<IBaseV2<string>> {
		return this.pharmacyCatalogHttpService.deleteDocument(id);
	}

	getDosageFormForFilter(filter: ICommonFiltersV2 = {}): Observable<any> {
		return this.pharmacyCatalogHttpService.getDosageFormList(filter).pipe(
			map((response: any) => {
				let formattedContent: Array<any> = [];

				if (response) {
					response.content.map((dosageFrom: ICorpCatalogDosageForm) => {
						formattedContent.push({
							label: dosageFrom.form_name,

							value: dosageFrom.id,

							checked: false
						});
					});
				}

				return formattedContent as any;
			})
		);
	}

	getAppointmentSatus(): Observable<any> {
		return of([
			{ id: 1, label: "WAITING LIST", data: "WAITING LIST" },
			{ id: 2, label: "SCHEDULED", data: "SCHEDULED" },
			{ id: 3, label: "VISITED", data: "VISITED" },
			{ id: 4, label: "MISSED", data: "MISSED" },
			{ id: 5, label: "RESCHEDULED", data: "RESCHEDULED" },
			{ id: 6, label: "CANCELED", data: "CANCELED" }
		]);
	}

	getStrengthUnitFormForFilter(filter: ICommonFiltersV2 | any = {}): Observable<any> {
		const module = CATALOG_CONFIG.PHARMACY.key.toString();
		(filter.module = module), (filter.type = "strength");
		return this.pharmacyCatalogHttpService.getCatalogUnit(filter).pipe(
			map((response: any) => {
				let formattedContent: Array<any> = [];
				if (response) {
					response.content.map((dosageFrom: IUnit) => {
						formattedContent.push({
							label: dosageFrom.unit_english,
							value: dosageFrom.id,
							checked: false
						});
					});
				}
				return formattedContent as any;
			})
		);
	}

	getDispensingUnitFormForFilter(filter: ICommonFiltersV2 | any = {}): Observable<any> {
		const module = CATALOG_CONFIG.PHARMACY.key.toString();
		(filter.module = module), (filter.type = "dispensing");
		return this.pharmacyCatalogHttpService.getCatalogUnit(filter).pipe(
			map((response: any) => {
				let formattedContent: Array<any> = [];
				if (response) {
					response.content.map((dosageFrom: IUnit) => {
						formattedContent.push({
							label: dosageFrom.unit_english,
							value: dosageFrom.id,
							checked: false
						});
					});
				}
				return formattedContent as any;
			})
		);
	}

	getCategoryForAutoCompleteFilter(filters: ICommonFiltersV2 = {}): any {
		let contenItems: any[] = [];
		this.pharmacyCatalogHttpService
			.getCategories(filters)
			.pipe(
				map((response: any) => {
					if (response && response.content) {
						response.content.map((item: any) => {
							contenItems.push({
								label: item.category_name,
								value: item.category_name,
								id: item.id,
								data: item
							});
						});
					}
				})
			)
			.subscribe();
		return contenItems;
	}

	getDrungFamForAutoCompleteFilter(filters: ICommonFiltersV2 = {}): any {
		let contenItems: any[] = [];
		this.pharmacyCatalogHttpService
			.getDrugFamilyList(filters)
			.pipe(
				map((response: any) => {
					if (response && response.content) {
						response.content.map((item: any) => {
							contenItems.push({
								label: item.drug_family_name,
								value: item.drug_family_name,
								id: item.id,
								data: item
							});
						});
					}
				})
			)
			.subscribe();
		return contenItems;
	}

	getDrungTypeForAutoCompleteFilter(filters: ICommonFiltersV2 = {}): any {
		let contenItems: any[] = [];
		this.pharmacyCatalogHttpService
			.getDrugTypeList(filters)
			.pipe(
				map((response: any) => {
					if (response && response.content) {
						response.content.map((item: any) => {
							contenItems.push({
								label: item.drug_name,
								value: item.drug_name,
								id: item.id,
								data: item
							});
						});
					}
				})
			)
			.subscribe();
		return contenItems;
	}

	getGenericNameForAutocomplete(filters: ICommonFiltersV2 = {}): Observable<AutoCompleteOption<IGenericName>[]> {
		return this.autocompleteService.getAutocompleteOptionsV2<IGenericName>(
			this.pharmacyCatalogHttpService.getGenericName(filters),
			item => AutoCompleteOption.mapData<IGenericName>(item, ["id"], ["generic_name"], ["generic_name_local"])
		);
	}
}
