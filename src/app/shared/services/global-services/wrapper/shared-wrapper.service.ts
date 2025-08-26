import { Observable } from "rxjs";
import { map } from "rxjs/operators";

import { Injectable } from "@angular/core";
import { SEVERITY_ENUM_CONFIG } from "@shared/constants/severity-config";
import { IBaseV2, IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { IRoomTypeFilter } from "@shared/models/interfaces/filters/IRoomTypeFilter";
import { IAttachmentV2 } from "@shared/models/interfaces/http/IAttachmentV2";
import { ICorpAccountCode } from "@shared/models/interfaces/http/ICorpAccountCode";
import { IToothAndArea } from "@shared/models/interfaces/http/IDentalTreatment";
import { IRequiredForm } from "@shared/models/interfaces/http/IRequiredForm";
import { IRoomType } from "@shared/models/interfaces/http/IRoomType";
import { ITmt } from "@shared/models/interfaces/http/ITmt";
import { IUnit } from "@shared/models/interfaces/http/IUnit";
import { MedicalCodeChildViewModal } from "@shared/models/view/medical-code-child.view";
import { MedicalCodeParentViewModel } from "@shared/models/view/medical-code-parent.view";
import { PriceParameterViewModel } from "@shared/models/view/price-parameter.view";
import { IChipSet } from "@ui/chips/chips.interfaces";
import { IRadio } from "@ui/controls/input-radio/input-radio.interfaces";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { Status } from "@ui/shared-resources/computed-types/status.type";

import { AutocompleteService } from "../base/autocomplete.service";
import { MasterDataService } from "../http/master-data.service";
import { SharedHttpService } from "../http/shared-http.service";
import { UnitViewModel } from "@shared/models/view/unit.view";
import { CategoryViewModel, SubCategoryViewModel } from "@shared/models/view/category.view";

@Injectable({ providedIn: "root" })
export class SharedWrapperService {
	constructor(
		private sharedHttpService: SharedHttpService,
		private autocompleteService: AutocompleteService,
		private masterDataService: MasterDataService
	) {}

	getEnumType(filters: any): Observable<Array<AutoCompleteOption<any>>> {
		return this.sharedHttpService.getEnumType(filters).pipe(
			map(response => {
				let formattedContent: Array<AutoCompleteOption<any>> = [];
				if (response?.data && Array.isArray(response.data)) {
					response.data.map(enumData => {
						formattedContent.push({
							value: enumData.name,
							id: enumData.id,
							thaiValue: enumData?.name_local ?? enumData.name,
							data: enumData.enum_type
						});
					});
				}
				return formattedContent as Array<AutoCompleteOption<any>>;
			})
		);
	}

	getEnumTypeRadio(filters: any): Observable<Array<IRadio>> {
		return this.sharedHttpService.getEnumType(filters).pipe(
			map(response => {
				let formattedContent: Array<IRadio> = [];
				if (response?.data && Array.isArray(response.data)) {
					response.data.map(enumData => {
						formattedContent.push({
							label: enumData.name,
							value: enumData.name,
							id: enumData.id,
							thaiLabel: enumData?.name_local ?? enumData.name
						});
					});
				}
				return formattedContent;
			})
		);
	}

	getEnumTypeRadioId(filters: any): Observable<Array<IRadio>> {
		return this.sharedHttpService.getEnumType(filters).pipe(
			map(response => {
				let formattedContent: Array<IRadio> = [];
				if (response?.data && Array.isArray(response.data)) {
					response.data.map(enumData => {
						formattedContent.push({
							label: enumData.name,
							value: enumData.id,
							id: enumData.id,
							thaiLabel: enumData?.name_local ?? enumData.name
						});
					});
				}
				return formattedContent;
			})
		);
	}

	getEnumTypeComboFilter(filters: any): Observable<Array<AutoCompleteOption<any>>> {
		return this.sharedHttpService.getEnumType(filters).pipe(
			map(response => {
				let formattedContent: Array<any> = [];
				if (response?.data && Array.isArray(response.data)) {
					response.data.map(enumData => {
						formattedContent.push({
							label: enumData.name,
							value: enumData.id,
							checked: false
						});
					});
				}
				return formattedContent as any;
			})
		);
	}

	getDentalTreatmentType(filters: ICommonFiltersV2 = {}): Observable<any> {
		return this.sharedHttpService.getEnumType(filters).pipe(
			map(response => {
				let formattedContent: Array<any> = [];
				if (response?.data && Array.isArray(response.data)) {
					response.data.map(enumData => {
						formattedContent.push({
							label: enumData.name,
							value: enumData.id,
							checked: false
						});
					});
				}
				return formattedContent as any;
			})
		);
	}

	getAutoCompleteEnglishUnit(filter: any): Observable<AutoCompleteOption<IUnit>[]> {
		return this.autocompleteService.getAutocompleteOptionsV2<IUnit>(this.sharedHttpService.getUnit(filter), item =>
			AutoCompleteOption.mapData<IUnit>(item, ["id"], ["unit_english"])
		);
	}

	getAutoCompleteLocalUnit(filter: any): Observable<AutoCompleteOption<IUnit>[]> {
		return this.autocompleteService.getAutocompleteOptionsV2<IUnit>(this.sharedHttpService.getUnit(filter), item =>
			AutoCompleteOption.mapData<IUnit>(item, ["id"], ["unit_local"])
		);
	}

	getAuoCompleteMedicalCodeParent(filter: any): Observable<AutoCompleteOption<MedicalCodeParentViewModel>[]> {
		return this.autocompleteService.getAutocompleteOptionsV2<MedicalCodeParentViewModel>(
			this.sharedHttpService.getAllMedicalCodeParentList(filter),
			item => AutoCompleteOption.mapData<MedicalCodeParentViewModel>(item, ["id"], ["code_id"])
		);
	}

	getAuoCompleteMedicalCodeChildList(filter: any): Observable<AutoCompleteOption<MedicalCodeChildViewModal>[]> {
		filter.child = true;
		filter.master_code_id = filter.parent_id;
		delete filter.parent_id;
		return this.autocompleteService.getAutocompleteOptionsV2<MedicalCodeChildViewModal>(
			this.sharedHttpService.getAllMedicalCodeChildList(filter),
			item => AutoCompleteOption.mapData<MedicalCodeChildViewModal>(item, ["id"], ["code_id"], ["english_name"])
		);
	}

	getAuoCompleteMedicalCodeParentName(filter: any): Observable<AutoCompleteOption<MedicalCodeParentViewModel>[]> {
		return this.autocompleteService.getAutocompleteOptionsV2<MedicalCodeParentViewModel>(
			this.sharedHttpService.getAllMedicalCodeParentList(filter),
			item => AutoCompleteOption.mapData<MedicalCodeParentViewModel>(item, ["id"], ["code_name"])
		);
	}

	getAuoCompleteMedicalCodeChildListName(filter: any): Observable<AutoCompleteOption<MedicalCodeChildViewModal>[]> {
		filter.child = true;
		filter.master_code_id = filter.parent_id;
		delete filter.parent_id;

		return this.autocompleteService.getAutocompleteOptionsV2<MedicalCodeChildViewModal>(
			this.sharedHttpService.getAllMedicalCodeChildList(filter),
			item => AutoCompleteOption.mapData<MedicalCodeChildViewModal>(item, ["id"], ["english_name"], ["regional_name"])
		);
	}

	getAuoCompleteMedicalCodeChildCodeId(filter: any): Observable<AutoCompleteOption<MedicalCodeChildViewModal>[]> {
		filter.child = true;
		filter.master_code_id = filter.parent_id;
		delete filter.parent_id;

		return this.autocompleteService.getAutocompleteOptionsV2<MedicalCodeChildViewModal>(
			this.sharedHttpService.getAllMedicalCodeChildList(filter),
			item =>
				AutoCompleteOption.mapData<MedicalCodeChildViewModal>(item, ["code_id"], ["english_name"], ["regional_name"])
		);
	}

  getUnitList(filters: any): Observable<IDataV2<UnitViewModel>> {
		return this.sharedHttpService.getUnit(filters).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item => UnitViewModel.mapFromHttpModel(item));
					return { ...response, content: formattedContent };
				} else return response;
			})
		);
	}

	getUnitAutoCompeleteOptions(filters: any): Observable<Array<AutoCompleteOption<UnitViewModel>>> {
		return this.autocompleteService.getAutocompleteOptionsV2<UnitViewModel>(
			this.getUnitList(filters),
			item => {
				const mappedItem = AutoCompleteOption.mapData<UnitViewModel>(
					item,
					["id"],
					["unit_english"],
					["unit_local"]
				);
				return mappedItem;
			}
		);
	}

  getCategoriesList(filters: ICommonFiltersV2): Observable<IDataV2<CategoryViewModel>> {
		return this.sharedHttpService.getCategories(filters).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item => CategoryViewModel.mapFromHttpModel(item));
					return { ...response, content: formattedContent };
				} else return response;
			})
		);
	}


  getSubCategoriesList(filters: ICommonFiltersV2): Observable<IDataV2<SubCategoryViewModel>> {
		return this.sharedHttpService.getSubCategories(filters).pipe(
      map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item => SubCategoryViewModel.mapFromHttpModel(item));
					return { ...response, content: formattedContent };
				} else return response;
			})
		);
	}

  getCategoriesAutoCompleteOptions(filter: ICommonFiltersV2): Observable<AutoCompleteOption<CategoryViewModel>[]> {
		return this.autocompleteService.getAutocompleteOptionsV2<CategoryViewModel>(
			this.getCategoriesList(filter),
			item =>
				AutoCompleteOption.mapData<CategoryViewModel>(
					item,
					["id"],
					["category_name"],
					["category_item_id"]
				)
		);
	}

	getSubcategoriesAutoCompleteOptions(filter: ICommonFiltersV2): Observable<AutoCompleteOption<SubCategoryViewModel>[]> {
		return this.autocompleteService.getAutocompleteOptionsV2<SubCategoryViewModel>(
			this.getSubCategoriesList(filter),
			item => AutoCompleteOption.mapData<SubCategoryViewModel>(item, ["id"], ["category_name"], ["module"])
		);
	}

	getAuoCompleteAccountCode(filter: any): Observable<AutoCompleteOption<ICorpAccountCode>[]> {
		return this.autocompleteService.getAutocompleteOptionsV2<ICorpAccountCode>(
			this.sharedHttpService.geAccountCode(filter),
			item => AutoCompleteOption.mapData<ICorpAccountCode>(item, ["id"], ["account_code"])
		);
	}

	getAutoCompleteRequiredForm(filter: any): Observable<AutoCompleteOption<IRequiredForm>[]> {
		return this.autocompleteService.getAutocompleteOptionsV2<IRequiredForm>(
			this.sharedHttpService.getRequiredFrom(filter),
			item => AutoCompleteOption.mapData<IRequiredForm>(item, ["id"], ["form_name"])
		);
	}

	getAutoCompleteTmt(filter: any): Observable<AutoCompleteOption<ITmt>[]> {
		return this.autocompleteService.getAutocompleteOptionsV2<ITmt>(this.sharedHttpService.getTmt(filter), item =>
			AutoCompleteOption.mapData<ITmt>(item, ["id"], ["tmt_name"])
		);
	}

	getSeverityChipSet(filters: any): Observable<Array<IChipSet>> {
		const getSeverityStatus = (severity: string): Status => {
			let status: Status = "none";
			for (const value of Object.values(SEVERITY_ENUM_CONFIG)) {
				if (value.label == severity) {
					status = value.status;
					break;
				}
			}
			return status;
		};

		return this.sharedHttpService.getSeverity(filters).pipe(
			map(response => {
				let formattedContent: Array<IChipSet> = [];

				if (response?.content && Array.isArray(response.content)) {
					response.content.map(severity => {
						formattedContent.push({
							id: severity.id,
							value: severity.severity_type,
							iconPrefix: `priority-${severity.severity_type.toLocaleLowerCase()}`,
							status: getSeverityStatus(severity.severity_type)
						});
					});
				}
				return formattedContent as Array<IChipSet>;
			})
		);
	}

	deleteDocument(id: string): Observable<IBaseV2<string>> {
		return this.sharedHttpService.deleteDocument(id);
	}

	deleteDocumentV2(itemID: string, endPoint: string): Observable<IBaseV2<string>> {
		return this.masterDataService.deleteDocumentV2(itemID, endPoint);
	}

	getDocuments(mimeType: string, domain: string, fileName: string = ""): Observable<Blob> {
		const endPoint = `${domain}`;
		return this.masterDataService.getDocumentV2(mimeType, endPoint);
	}

	uploadDocument(path: string, file: File): Observable<any> {
		const formData = new FormData();
		formData.append("file", file);
		return this.masterDataService.uploadFileV2(path, formData);
	}

	getSelfPayEnumList(filters: any): Observable<IDataV2<PriceParameterViewModel>> {
		return this.sharedHttpService.getSelfPayEnum(filters).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item => PriceParameterViewModel.mapFromHttpModel(item));
					return { ...response, content: formattedContent };
				} else return response as any;
			})
		);
	}

	deleteMedicalDocument(id: string): Observable<IBaseV2<string>> {
		return this.sharedHttpService.deleteMedicalDocument(id);
	}

	getToothAndArea(filters: any): Observable<IDataV2<IToothAndArea>> {
		return this.sharedHttpService.getToothAndArea(filters);
	}

	updateBucketFileParent(parentId: number, fileBucketId: Array<number>): Observable<IAttachmentV2> {
		return this.sharedHttpService.updateBucketFileParent(parentId, fileBucketId);
	}

	deleteBucketFileParent(bucketId: number): Observable<IBaseV2<string>> {
		return this.sharedHttpService.deleteBucketFileParent(bucketId);
	}

	downloadBucketFile(mimeType: string, domain: string): Observable<Blob> {
		const endPoint = `${domain}`;
		return this.masterDataService.getDocumentV2(mimeType, endPoint);
	}

	getRoomType(filters: IRoomTypeFilter): Observable<AutoCompleteOption<IRoomType>[]> {
		return this.autocompleteService.getAutocompleteOptionsV2<IRoomType>(
			this.sharedHttpService.getRoomType(filters),
			item => AutoCompleteOption.mapData<IRoomType>(item, ["id"], ["room_type"])
		);
	}

	getRoomTypeComboFilter(filters: any): Observable<Array<AutoCompleteOption<any>>> {
		return this.sharedHttpService.getRoomType(filters).pipe(
			map(response => {
				let formattedContent: Array<any> = [];
				if (response?.content && Array.isArray(response.content)) {
					response.content.map(apiData => {
						formattedContent.push({
							label: apiData.room_type,
							value: apiData.id,
							checked: false
						});
					});
				}
				return formattedContent as any;
			})
		);
	}

	getCmsFile(image_url: string): Observable<string> {
		return this.sharedHttpService.getCmsFile(image_url);
	}

	deleteBucketFileByIds(bucketId: number): Observable<IBaseV2<string>> {
		return this.sharedHttpService.deleteBucketFileByIds(bucketId);
	}

	deleteDocumentFileByEndpointNIds(endpoint: string, Ids: number): Observable<IBaseV2<string>> {
		return this.sharedHttpService.deleteDocumentFile(endpoint, Ids);
	}
}
