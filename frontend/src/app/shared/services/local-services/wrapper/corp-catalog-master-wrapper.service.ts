import { Observable } from "rxjs";
import { map } from "rxjs/operators";

import { Injectable } from "@angular/core";
import { IBaseV2, IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import { ICorpCatalogNutritionValue } from "@shared/models/interfaces/http/ICorpCatalogNutritionMeal";
import { ICorpCatalogPrescriptionCode } from "@shared/models/interfaces/http/ICorpCatalogPrescriptionCode";
import { ICorpCatalogPrescriptionFrequency } from "@shared/models/interfaces/http/ICorpCatalogPrescriptionValue";
import { CorpCatalogAlertConditionPayload } from "@shared/models/payload/corp-catalog-alert-condition-payload";
import { CorpCatalogCategoryPayload } from "@shared/models/payload/corp-catalog-category-payload";
import { CorpCatalogDosageFormPayload } from "@shared/models/payload/corp-catalog-dosage-form-payload";
import { CorpCatalogDrugFamilyPayload } from "@shared/models/payload/corp-catalog-drug-family-payload";
import { CorpCatalogDrugSeverityPayload } from "@shared/models/payload/corp-catalog-drug-severity-payload";
import { CorpCatalogDrugTypePayload } from "@shared/models/payload/corp-catalog-drug-type-payload";
import { CorpCatalogLabClassPayload } from "@shared/models/payload/corp-catalog-lab-class-payload";
import { CorpCatalogMasterPayload } from "@shared/models/payload/corp-catalog-master-payload";
import {
	CorpCatalogIngredientItemPayload,
	CorpCatalogNutritionValuePayload
} from "@shared/models/payload/corp-catalog-nutrition-meal-payload";
import { CorpCatalogPrescriptionCodePayload } from "@shared/models/payload/corp-catalog-prescription-code-payload";
import {
	CorpCatalogPrescriptionFrequencyPayload,
	CorpCatalogPrescriptionIntakePayload,
	CorpCatalogPrescriptionRoutePayload
} from "@shared/models/payload/corp-catalog-prescription-value-payload";
import { CorpCatalogSpecimenPayload } from "@shared/models/payload/corp-catalog-specimen-payload";
import { CorpCatalogUnitPayload } from "@shared/models/payload/corp-catalog-unit-payload";
import { CorpRadiologyModalityPayload } from "@shared/models/payload/corp-radiology-modality-payload";
import { CorpCatalogAlertConditionViewModel } from "@shared/models/view/corp-catalog-alert-condition.view";
import {
	CorpCatalogCategoryViewModel,
	CorpCatalogSubCategoryViewModel
} from "@shared/models/view/corp-catalog-category.view";
import { CorpCatalogDosageFormViewModel } from "@shared/models/view/corp-catalog-dosage-form.view";
import { CorpCatalogDrugFamilyViewModel } from "@shared/models/view/corp-catalog-drug-family.view";
import { CorpCatalogDrugSeverityViewModel } from "@shared/models/view/corp-catalog-drug-severity.view";
import { CorpCatalogDrugTypeViewModel } from "@shared/models/view/corp-catalog-drug-type.view";
import { CorpCatalogLabClassViewModel } from "@shared/models/view/corp-catalog-lab-class.view";
import { CorpCatalogMasterViewModel } from "@shared/models/view/corp-catalog-master.view";
import {
	CorpCatalogIngredientItemModelView,
	CorpCatalogNutritionValueModelView
} from "@shared/models/view/corp-catalog-neutrition-meal.view";
import { CorpCatalogPrescriptionCodeViewModel } from "@shared/models/view/corp-catalog-prescription-code.view";
import {
	CorpCatalogPrescriptionFrequencyViewModel,
	CorpCatalogPrescriptionIntakeOptionViewModel,
	CorpCatalogPrescriptionIntakeViewModel,
	CorpCatalogPrescriptionRouteActionViewModel,
	CorpCatalogPrescriptionRouteViewModel
} from "@shared/models/view/corp-catalog-prescription-value.view";
import { CorpCatalogSpecimenViewModel } from "@shared/models/view/corp-catalog-specimen.view";
import { CorpCatalogUnitViewModel } from "@shared/models/view/corp-catalog-unit.view";
import { CorpRadiologyModalityViewModel } from "@shared/models/view/corp-radiology-modality.view";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { CorpCatalogMasterHttpService } from "@shared/services/local-services/http/corp-catalog-master-http.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

@Injectable()
export class CorpCatalogMasterWrapperService {
	constructor(
		private corpCatalogMasterService: CorpCatalogMasterHttpService,
		private autocompleteService: AutocompleteService
	) {}

	getCatalogMaster(filters: any): Observable<IDataV2<CorpCatalogMasterViewModel>> {
		return this.corpCatalogMasterService.getCatalogMaster(filters).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item => CorpCatalogMasterViewModel.mapFromHttpModel(item));
					return { ...response, content: formattedContent };
				} else return response;
			})
		);
	}

	updateCatalogMaster(catalogId: number, payload: CorpCatalogMasterPayload): Observable<IBaseV2<string>> {
		return this.corpCatalogMasterService.updateCatalogMaster(catalogId, payload);
	}

	getCatalogMasterById(catalogId: number): Observable<CorpCatalogMasterViewModel> {
		return this.corpCatalogMasterService
			.getCatalogMasterById(catalogId)
			.pipe(map(response => CorpCatalogMasterViewModel.mapFromHttpModel(response)));
	}

	getRadiologyModality(filters: any): Observable<IDataV2<CorpRadiologyModalityViewModel>> {
		return this.corpCatalogMasterService.getRadiologyModality(filters).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item => CorpRadiologyModalityViewModel.mapFromHttpModel(item));
					return { ...response, content: formattedContent };
				} else return response;
			})
		);
	}

	saveRadiologyModality(payload: CorpRadiologyModalityPayload[]): Observable<IBaseV2<string>> {
		return this.corpCatalogMasterService.createOrUpdateModality(payload);
	}

	deleteModality(modalityID: number): Observable<IBaseV2<string>> {
		return this.corpCatalogMasterService.deleteModality(modalityID);
	}

	getCategories(filters: any): Observable<IDataV2<CorpCatalogCategoryViewModel>> {
		return this.corpCatalogMasterService.getCategories(filters).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item => CorpCatalogCategoryViewModel.mapFromHttpModel(item));
					return { ...response, content: formattedContent };
				} else return response;
			})
		);
	}

	getCategoriesAll(filters: any): Observable<IDataV2<CorpCatalogCategoryViewModel>> {
		return this.corpCatalogMasterService.getCategoriesAll(filters).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item => CorpCatalogCategoryViewModel.mapFromHttpModel(item));
					return { ...response, content: formattedContent };
				} else return response;
			})
		);
	}

	getSubCategories(categoryId: number): Observable<IDataV2<CorpCatalogSubCategoryViewModel>> {
		return this.corpCatalogMasterService.getSubCategories(categoryId).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item => CorpCatalogSubCategoryViewModel.mapFromHttpModel(item));
					return { ...response, content: formattedContent };
				} else return response;
			})
		);
	}

	saveCategory(payload: CorpCatalogCategoryPayload[]): Observable<IBaseV2<string>> {
		return this.corpCatalogMasterService.createOrUpdateCategory(payload);
	}

	deleteCategories(categoriesId: number[]): Observable<IBaseV2<string>> {
		return this.corpCatalogMasterService.deleteCategories(categoriesId);
	}

	deleteSubCategories(subCategoriesId: number[]): Observable<IBaseV2<string>> {
		return this.corpCatalogMasterService.deleteSubCategories(subCategoriesId);
	}

	getLabClass(filters: any): Observable<IDataV2<CorpCatalogLabClassViewModel>> {
		return this.corpCatalogMasterService.getLabClass(filters).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item => CorpCatalogLabClassViewModel.mapFromHttpModel(item));
					return { ...response, content: formattedContent };
				} else return response as any;
			})
		);
	}

	saveLabClass(payload: CorpCatalogLabClassPayload[]): Observable<IBaseV2<string>> {
		return this.corpCatalogMasterService.createOrUpdateLabClass(payload);
	}

	deleteLabClass(labClassID: number): Observable<IBaseV2<string>> {
		return this.corpCatalogMasterService.deleteLabClass(labClassID);
	}

	getSpecimenList(filters: any): Observable<IDataV2<CorpCatalogSpecimenViewModel>> {
		return this.corpCatalogMasterService.getSpecimenList(filters).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item => CorpCatalogSpecimenViewModel.mapFromHttpModel(item));
					return { ...response, content: formattedContent };
				} else return response as any;
			})
		);
	}

	saveSpecimen(payload: CorpCatalogSpecimenPayload[]): Observable<IBaseV2<string>> {
		return this.corpCatalogMasterService.createOrUpdateSpecimen(payload);
	}

	deleteSpecimen(specimenID: number): Observable<IBaseV2<string>> {
		return this.corpCatalogMasterService.deleteSpecimen(specimenID);
	}

	getCatalogUnit(filters: any): Observable<IDataV2<CorpCatalogUnitViewModel>> {
		return this.corpCatalogMasterService.getCatalogUnit(filters).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item => CorpCatalogUnitViewModel.mapFromHttpModel(item));
					return { ...response, content: formattedContent };
				} else return response;
			})
		);
	}

	saveCatalogUnit(payload: CorpCatalogUnitPayload[]): Observable<IBaseV2<string>> {
		return this.corpCatalogMasterService.createOrUpdateUnit(payload);
	}

	deleteUnit(unitID: number): Observable<IBaseV2<string>> {
		return this.corpCatalogMasterService.deleteUnit(unitID);
	}

	getAlertConditions(filters: any): Observable<IBaseV2<CorpCatalogAlertConditionViewModel[]>> {
		return this.corpCatalogMasterService.getAlertConditions(filters).pipe(
			map(response => {
				if (Array.isArray(response?.data)) {
					let formattedContent = response.data.map(item => CorpCatalogAlertConditionViewModel.mapFromHttpModel(item));
					return { ...response, data: formattedContent };
				} else return response as any;
			})
		);
	}

	updateAlertConditions(payload: CorpCatalogAlertConditionPayload[]): Observable<IBaseV2<string>> {
		return this.corpCatalogMasterService.updateAlertConditions(payload);
	}

	getDosageFormList(filters: any): Observable<IDataV2<CorpCatalogDosageFormViewModel>> {
		return this.corpCatalogMasterService.getDosageFormList(filters).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item => CorpCatalogDosageFormViewModel.mapFromHttpModel(item));
					return { ...response, content: formattedContent };
				} else return response as any;
			})
		);
	}

	saveDosageForm(payload: CorpCatalogDosageFormPayload[]): Observable<IBaseV2<string>> {
		return this.corpCatalogMasterService.createOrUpdateDosageForm(payload);
	}

	deleteDosageForm(specimenID: number): Observable<IBaseV2<string>> {
		return this.corpCatalogMasterService.deleteDosageForm(specimenID);
	}

	getDrugFamilyList(filters: any): Observable<IDataV2<CorpCatalogDrugFamilyViewModel>> {
		return this.corpCatalogMasterService.getDrugFamilyList(filters).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item => CorpCatalogDrugFamilyViewModel.mapFromHttpModel(item));
					return { ...response, content: formattedContent };
				} else return response as any;
			})
		);
	}

	saveDrugFamily(payload: CorpCatalogDrugFamilyPayload[]): Observable<IBaseV2<string>> {
		return this.corpCatalogMasterService.createOrUpdateDrugFamily(payload);
	}

	deleteDrugFamily(specimenID: number): Observable<IBaseV2<string>> {
		return this.corpCatalogMasterService.deleteDrugFamily(specimenID);
	}

	getRoutes(filters: any): Observable<IDataV2<CorpCatalogPrescriptionRouteViewModel>> {
		return this.corpCatalogMasterService.getRoutes(filters).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item =>
						CorpCatalogPrescriptionRouteViewModel.mapFromHttpModel(item)
					);
					return { ...response, content: formattedContent };
				} else return response;
			})
		);
	}

	getRouteWithAction(filters: any): Observable<IDataV2<CorpCatalogPrescriptionRouteViewModel>> {
		return this.corpCatalogMasterService.getRouteWithAction(filters).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item =>
						CorpCatalogPrescriptionRouteViewModel.mapFromHttpModel(item)
					);
					return { ...response, content: formattedContent };
				} else return response;
			})
		);
	}

	getActions(routeId: number): Observable<IDataV2<CorpCatalogPrescriptionRouteActionViewModel>> {
		return this.corpCatalogMasterService.getActions(routeId).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item =>
						CorpCatalogPrescriptionRouteActionViewModel.mapFromHttpModel(item)
					);
					return { ...response, content: formattedContent };
				} else return response;
			})
		);
	}

	saveRoutes(payload: CorpCatalogPrescriptionRoutePayload[]): Observable<IBaseV2<string>> {
		return this.corpCatalogMasterService.createOrUpdateRoute(payload);
	}

	deleteRoute(type: string, deleteID: number[]): Observable<IBaseV2<string>> {
		return this.corpCatalogMasterService.deleteRoute(type, deleteID);
	}

	getDrugItemList(filters: any): Observable<IDataV2<CorpCatalogDrugTypeViewModel>> {
		return this.corpCatalogMasterService.getDrugItemList(filters).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item => CorpCatalogDrugTypeViewModel.mapFromHttpModel(item));
					return { ...response, content: formattedContent };
				} else return response as any;
			})
		);
	}

	saveCatalogDrugItem(payload: CorpCatalogDrugTypePayload[]): Observable<IBaseV2<string>> {
		return this.corpCatalogMasterService.createOrUpdateDrugItem(payload);
	}

	deleteDrugItem(drugItemID: number): Observable<IBaseV2<string>> {
		return this.corpCatalogMasterService.deleteDrugItem(drugItemID);
	}

	getFrequency(filters: any): Observable<IDataV2<CorpCatalogPrescriptionFrequencyViewModel>> {
		return this.corpCatalogMasterService.getCatalogFrequency(filters).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item =>
						CorpCatalogPrescriptionFrequencyViewModel.mapFromHttpModel(item)
					);
					return { ...response, content: formattedContent };
				} else return response;
			})
		);
	}

	saveFrequency(payload: CorpCatalogPrescriptionFrequencyPayload[]): Observable<IBaseV2<string>> {
		return this.corpCatalogMasterService.createOrUpdateFrequency(payload);
	}

	deleteFrequency(frequencyID: number): Observable<IBaseV2<string>> {
		return this.corpCatalogMasterService.deleteFrequency(frequencyID);
	}

	getIntake(filters: any): Observable<IDataV2<CorpCatalogPrescriptionIntakeViewModel>> {
		return this.corpCatalogMasterService.getIntake(filters).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item =>
						CorpCatalogPrescriptionIntakeViewModel.mapFromHttpModel(item)
					);
					return { ...response, content: formattedContent };
				} else return response;
			})
		);
	}

	getIntakeOption(routeId: number): Observable<IDataV2<CorpCatalogPrescriptionIntakeOptionViewModel>> {
		return this.corpCatalogMasterService.getIntakeOption(routeId).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item =>
						CorpCatalogPrescriptionIntakeOptionViewModel.mapFromHttpModel(item)
					);
					return { ...response, content: formattedContent };
				} else return response;
			})
		);
	}

	saveIntake(payload: CorpCatalogPrescriptionIntakePayload[]): Observable<IBaseV2<string>> {
		return this.corpCatalogMasterService.createOrUpdateIntake(payload);
	}

	getPrescriptionCode(filters: any): Observable<IDataV2<CorpCatalogPrescriptionCodeViewModel>> {
		return this.corpCatalogMasterService.getPrescriptionCode(filters).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item =>
						CorpCatalogPrescriptionCodeViewModel.mapFromHttpModel(item)
					);
					return { ...response, content: formattedContent };
				} else return response as any;
			})
		);
	}

	getPrescriptionCodeById(codeId: number): Observable<CorpCatalogPrescriptionCodeViewModel> {
		return this.corpCatalogMasterService
			.getPrescriptionCodeById(codeId)
			.pipe(map(response => CorpCatalogPrescriptionCodeViewModel.mapFromHttpModel(response)));
	}

	savePrescriptionCode(payload: CorpCatalogPrescriptionCodePayload[]): Observable<IBaseV2<string>> {
		return this.corpCatalogMasterService.createOrUpdatePrescriptionCode(payload);
	}

	deletePrescriptionCode(codeID: number): Observable<IBaseV2<string>> {
		return this.corpCatalogMasterService.deletePrescriptionCode(codeID);
	}

	saveDrugSeverity(payload: CorpCatalogDrugSeverityPayload[]): Observable<IBaseV2<string>> {
		return this.corpCatalogMasterService.createOrUpdateDrugSeverity(payload);
	}

	getDrugSeverityList(): Observable<IDataV2<CorpCatalogDrugSeverityViewModel>> {
		return this.corpCatalogMasterService.getDrugSeverityList().pipe(
			map(response => {
				if (Array.isArray(response?.data)) {
					let formattedContent = response.data.map(item => CorpCatalogDrugSeverityViewModel.mapFromHttpModel(item));
					return { ...response, content: formattedContent };
				} else return response as any;
			})
		);
	}

	getAutoCompletePrescriptionCode(filter: any): Observable<AutoCompleteOption<ICorpCatalogPrescriptionCode>[]> {
		return this.autocompleteService.getAutocompleteOptionsV2<ICorpCatalogPrescriptionCode>(
			this.corpCatalogMasterService.getPrescriptionCode(filter),
			item => AutoCompleteOption.mapData<ICorpCatalogPrescriptionCode>(item, ["id"], ["prescription_code"])
		);
	}

	getAutoCompletePrescriptionCodeName(filter: any): Observable<AutoCompleteOption<ICorpCatalogPrescriptionCode>[]> {
		return this.autocompleteService.getAutocompleteOptionsV2<ICorpCatalogPrescriptionCode>(
			this.corpCatalogMasterService.getPrescriptionCode(filter),
			item =>
				AutoCompleteOption.mapData<ICorpCatalogPrescriptionCode>(item, ["prescription_code"], ["prescription_code"])
		);
	}

	getAutoCompleteFrequency(filter: any): Observable<AutoCompleteOption<ICorpCatalogPrescriptionFrequency>[]> {
		return this.autocompleteService.getAutocompleteOptionsV2<ICorpCatalogPrescriptionFrequency>(
			this.corpCatalogMasterService.getCatalogFrequency(filter),
			item =>
				AutoCompleteOption.mapData<ICorpCatalogPrescriptionFrequency>(
					item,
					["id"],
					["frequency_name"],
					["frequency_name_local"]
				)
		);
	}

	getIngredientItem(filters: any): Observable<IDataV2<CorpCatalogIngredientItemModelView>> {
		return this.corpCatalogMasterService.getIngredientItem(filters).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item =>
						CorpCatalogIngredientItemModelView.mapFromHttpModel(item)
					);

					return { ...response, content: formattedContent };
				} else return response;
			})
		);
	}

	getNutritionValue(filters: any): Observable<IDataV2<CorpCatalogNutritionValueModelView>> {
		return this.corpCatalogMasterService.getNutritionValueList(filters).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item =>
						CorpCatalogNutritionValueModelView.mapFromHttpModel(item)
					);

					return { ...response, content: formattedContent };
				} else return response;
			})
		);
	}

	saveIngredientItem(payload: CorpCatalogIngredientItemPayload[]): Observable<IBaseV2<string>> {
		return this.corpCatalogMasterService.createOrUpdateIngredientItem(payload);
	}

	saveNutritionValue(payload: CorpCatalogNutritionValuePayload[]): Observable<IBaseV2<string>> {
		return this.corpCatalogMasterService.createOrUpdateNutritionValue(payload);
	}

	deleteIngredientItem(deleteID: number): Observable<IBaseV2<string>> {
		return this.corpCatalogMasterService.deleteIngredientItem(deleteID);
	}

	deleteNutritionValue(nutritionValueID: number): Observable<IBaseV2<string>> {
		return this.corpCatalogMasterService.deleteNutritionValue(nutritionValueID);
	}

	getAutoCompleteNutritionValue(filter: any): Observable<AutoCompleteOption<ICorpCatalogNutritionValue>[]> {
		return this.autocompleteService.getAutocompleteOptionsV2<ICorpCatalogNutritionValue>(
			this.corpCatalogMasterService.getNutritionValueList(filter),
			item => AutoCompleteOption.mapData<ICorpCatalogNutritionValue>(item, ["id"], ["nutrition_value_name"])
		);
	}
}
