import { Observable } from "rxjs";
import { map } from "rxjs/operators";

import { Injectable } from "@angular/core";
import { setFilter } from "@shared/functions/form.functions";
import { IBaseV2, IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import { ICorpCatalogAlertCondition } from "@shared/models/interfaces/http/ICorpCatalogAlertCondition";
import { ICorpCatalogCategory, ICorpCatalogSubCategory } from "@shared/models/interfaces/http/ICorpCatalogCategory";
import { ICorpCatalogDosageForm } from "@shared/models/interfaces/http/ICorpCatalogDosageForm";
import { ICorpCatalogDrugFamily } from "@shared/models/interfaces/http/ICorpCatalogDrugFamily";
import { ICorpCatalogDrugSeverity } from "@shared/models/interfaces/http/ICorpCatalogDrugSeverity";
import { ICorpCatalogDrugType } from "@shared/models/interfaces/http/ICorpCatalogDrugType";
import { ICorpCatalogLabClass } from "@shared/models/interfaces/http/ICorpCatalogLabClass";
import { ICorpCatalogMaster } from "@shared/models/interfaces/http/ICorpCatalogMaster";
import {
	ICorpCatalogIngredientItem,
	ICorpCatalogNutritionValue
} from "@shared/models/interfaces/http/ICorpCatalogNutritionMeal";
import { ICorpCatalogPrescriptionCode } from "@shared/models/interfaces/http/ICorpCatalogPrescriptionCode";
import {
	ICorpCatalogPrescriptionFrequency,
	ICorpCatalogPrescriptionIntake,
	ICorpCatalogPrescriptionIntakeOption,
	ICorpCatalogPrescriptionRoute,
	ICorpCatalogPrescriptionRouteAction
} from "@shared/models/interfaces/http/ICorpCatalogPrescriptionValue";
import { ICorpCatalogSpecimen } from "@shared/models/interfaces/http/ICorpCatalogSpecimen";
import { ICorpCatalogUnit } from "@shared/models/interfaces/http/ICorpCatalogUnit";
import { ICorpRadiologyModality } from "@shared/models/interfaces/http/ICorpRadiologyModality";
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
import { BaseGatewayHttpService } from "@shared/services/global-services/base/base-gateway-http.service";
import { CorpCatalogPricingPayload } from "@shared/models/payload/corp-catalog-pricing.payload";

@Injectable()
export class CorpCatalogMasterHttpService {
	constructor(private baseGatewayHttpService: BaseGatewayHttpService) {}

	getCatalogMaster(filters: any): Observable<IDataV2<ICorpCatalogMaster>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<ICorpCatalogMaster>>>(`catalog`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	updateCatalogMaster(catalogId: number, payload: CorpCatalogMasterPayload): Observable<IBaseV2<string>> {
		return this.baseGatewayHttpService
			.patch<IBaseV2<string>>(`catalog/${catalogId}`, payload)
			.pipe(map(response => response));
	}

	getCatalogMasterById(catalogId: number): Observable<ICorpCatalogMaster> {
		return this.baseGatewayHttpService
			.get<IBaseV2<ICorpCatalogMaster>>(`catalog/${catalogId}`)
			.pipe(map(response => response.data));
	}

	getRadiologyModality(filters: any): Observable<IDataV2<ICorpRadiologyModality>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<ICorpRadiologyModality>>>(`modality`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	createOrUpdateModality(payload: CorpRadiologyModalityPayload[]) {
		return this.baseGatewayHttpService
			.patch<IBaseV2<string>>(`modality`, { modality_request: payload })
			.pipe(map(response => response));
	}

	deleteModality(modalityID: number): Observable<IBaseV2<string>> {
		return this.baseGatewayHttpService
			.delete<IBaseV2<string>>(`modality/${modalityID}`, {})
			.pipe(map(response => response));
	}

	getCategories(filters: any): Observable<IDataV2<ICorpCatalogCategory>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<ICorpCatalogCategory>>>(`category`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	getCategoriesAll(filters: any): Observable<IDataV2<ICorpCatalogCategory>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<ICorpCatalogCategory>>>(`category/all`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	getSubCategories(categoryId: number): Observable<IDataV2<ICorpCatalogSubCategory>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<ICorpCatalogSubCategory>>>(`sub_category/${categoryId}`)
			.pipe(map(response => response.data));
	}

	createOrUpdateCategory(payload: CorpCatalogCategoryPayload[]) {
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

	getLabClass(filters: any): Observable<IDataV2<ICorpCatalogLabClass>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<ICorpCatalogLabClass>>>(`lab_class`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	createOrUpdateLabClass(payload: CorpCatalogLabClassPayload[]) {
		return this.baseGatewayHttpService.patch<IBaseV2<string>>(`lab_class`, { lab_class_list: payload });
	}

	deleteLabClass(labClassID: number): Observable<IBaseV2<string>> {
		return this.baseGatewayHttpService.delete<IBaseV2<string>>(`lab_class/${labClassID}`, {});
	}

	getSpecimenList(filters: any): Observable<IDataV2<ICorpCatalogSpecimen>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<ICorpCatalogSpecimen>>>(`lab_specimen`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	createOrUpdateSpecimen(payload: CorpCatalogSpecimenPayload[]) {
		return this.baseGatewayHttpService.patch<IBaseV2<string>>(`lab_specimen`, { lab_specimen_list: payload });
	}

	deleteSpecimen(specimenID: number): Observable<IBaseV2<string>> {
		return this.baseGatewayHttpService.delete<IBaseV2<string>>(`lab_specimen/${specimenID}`, {});
	}

	getCatalogUnit(filters: any): Observable<IDataV2<ICorpCatalogUnit>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<ICorpCatalogUnit>>>(`unit`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	createOrUpdateUnit(payload: CorpCatalogUnitPayload[]) {
		return this.baseGatewayHttpService
			.patch<IBaseV2<string>>(`unit`, { unit_list: payload })
			.pipe(map(response => response));
	}

	deleteUnit(unitId: number): Observable<IBaseV2<string>> {
		return this.baseGatewayHttpService.delete<IBaseV2<string>>(`unit/${unitId}`, {}).pipe(map(response => response));
	}

	getAlertConditions(filters: any): Observable<IBaseV2<ICorpCatalogAlertCondition[]>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<Array<ICorpCatalogAlertCondition>>>(`alert_condition`, setFilter(filters))
			.pipe(map(response => response));
	}

	updateAlertConditions(payload: CorpCatalogAlertConditionPayload[]) {
		return this.baseGatewayHttpService
			.patch<IBaseV2<string>>(`alert_condition`, payload)
			.pipe(map(response => response));
	}

	getDosageFormList(filters: any): Observable<IDataV2<ICorpCatalogDosageForm>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<ICorpCatalogDosageForm>>>(`dosage_form`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	getDrugFamilyList(filters: any): Observable<IDataV2<ICorpCatalogDrugFamily>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<ICorpCatalogDrugFamily>>>(`drug_family`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	createOrUpdateDosageForm(payload: CorpCatalogDosageFormPayload[]) {
		return this.baseGatewayHttpService.patch<IBaseV2<string>>(`dosage_form`, { dosage_form_list: payload });
	}

	createOrUpdateDrugFamily(payload: CorpCatalogDrugFamilyPayload[]) {
		return this.baseGatewayHttpService.patch<IBaseV2<string>>(`drug_family`, { drug_family_list: payload });
	}

	deleteDosageForm(specimenID: number): Observable<IBaseV2<string>> {
		return this.baseGatewayHttpService.delete<IBaseV2<string>>(`dosage_form/${specimenID}`);
	}

	getDrugItemList(filters: any): Observable<IDataV2<ICorpCatalogDrugType>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<ICorpCatalogDrugType>>>(`drug_type`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	createOrUpdateDrugItem(payload: CorpCatalogDrugTypePayload[]) {
		return this.baseGatewayHttpService
			.patch<IBaseV2<string>>(`drug_type`, { drug_type_list: payload })
			.pipe(map(response => response));
	}

	deleteDrugItem(drugItemID: number): Observable<IBaseV2<string>> {
		return this.baseGatewayHttpService.delete<IBaseV2<string>>(`drug_type/${drugItemID}`, {});
	}

	deleteDrugFamily(specimenID: number): Observable<IBaseV2<string>> {
		return this.baseGatewayHttpService.delete<IBaseV2<string>>(`drug_family/${specimenID}`, {});
	}

	getRoutes(filters: any): Observable<IDataV2<ICorpCatalogPrescriptionRoute>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<ICorpCatalogPrescriptionRoute>>>(`prescription_value/route`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	getActions(routeId: number): Observable<IDataV2<ICorpCatalogPrescriptionRouteAction>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<ICorpCatalogPrescriptionRouteAction>>>(`prescription_value/route_action/${routeId}`)
			.pipe(map(response => response.data));
	}

	getRouteWithAction(filters: any): Observable<IDataV2<ICorpCatalogPrescriptionRoute>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<ICorpCatalogPrescriptionRoute>>>(`prescription_value/route_action`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	createOrUpdateRoute(payload: CorpCatalogPrescriptionRoutePayload[]) {
		return this.baseGatewayHttpService
			.patch<IBaseV2<string>>(`prescription_value/route`, { route_list: payload })
			.pipe(map(response => response));
	}

	deleteRoute(type: string, deleteId: number[]): Observable<IBaseV2<string>> {
		return this.baseGatewayHttpService
			.delete<IBaseV2<string>>(`prescription_value/${type}`, deleteId)
			.pipe(map(response => response));
	}

	getCatalogFrequency(filters: any): Observable<IDataV2<ICorpCatalogPrescriptionFrequency>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<ICorpCatalogPrescriptionFrequency>>>(`prescription_value/frequency`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	createOrUpdateFrequency(payload: CorpCatalogPrescriptionFrequencyPayload[]) {
		return this.baseGatewayHttpService
			.patch<IBaseV2<string>>(`prescription_value/frequency`, { frequency_list: payload })
			.pipe(map(response => response));
	}

	deleteFrequency(frequencyId: number): Observable<IBaseV2<string>> {
		return this.baseGatewayHttpService
			.delete<IBaseV2<string>>(`prescription_value/frequency/${frequencyId}`)
			.pipe(map(response => response));
	}

	getIntake(filters: any): Observable<IDataV2<ICorpCatalogPrescriptionIntake>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<ICorpCatalogPrescriptionIntake>>>(`prescription_value/intake`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	getIntakeOption(routeId: number, filters: any = {}): Observable<IDataV2<ICorpCatalogPrescriptionIntakeOption>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<ICorpCatalogPrescriptionIntakeOption>>>(
				`prescription_value/intake_option/${routeId}`,
				setFilter(filters)
			)
			.pipe(map(response => response.data));
	}

	createOrUpdateIntake(payload: CorpCatalogPrescriptionIntakePayload[]) {
		return this.baseGatewayHttpService
			.patch<IBaseV2<string>>(`prescription_value/intake`, { intake_list: payload })
			.pipe(map(response => response));
	}

	getPrescriptionCode(filters: any): Observable<IDataV2<ICorpCatalogPrescriptionCode>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<ICorpCatalogPrescriptionCode>>>(`prescription_code`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	getPrescriptionCodeById(codeId: number): Observable<ICorpCatalogPrescriptionCode> {
		return this.baseGatewayHttpService
			.get<IBaseV2<ICorpCatalogPrescriptionCode>>(`prescription_code/${codeId}`)
			.pipe(map(response => response.data));
	}

	createOrUpdatePrescriptionCode(payload: CorpCatalogPrescriptionCodePayload[]) {
		return this.baseGatewayHttpService
			.patch<IBaseV2<string>>(`prescription_code`, { prescription_code_request_list: payload })
			.pipe(map(response => response));
	}

	deletePrescriptionCode(codeId: number): Observable<IBaseV2<string>> {
		return this.baseGatewayHttpService
			.delete<IBaseV2<string>>(`prescription_code/${codeId}`)
			.pipe(map(response => response));
	}

	getDrugSeverityList(): Observable<IBaseV2<ICorpCatalogDrugSeverity>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<ICorpCatalogDrugSeverity>>(`drug_severity`)
			.pipe(map(response => response));
	}

	createOrUpdateDrugSeverity(payload: CorpCatalogDrugSeverityPayload[]): Observable<IBaseV2<string>> {
		return this.baseGatewayHttpService
			.patch<IBaseV2<string>>(`drug_severity`, { drug_severity_list: payload })
			.pipe(map(response => response));
	}

	getIngredientItem(filters: any): Observable<IDataV2<ICorpCatalogIngredientItem>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<ICorpCatalogIngredientItem>>>(`ingredient_item`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	getNutritionValueList(filters: any): Observable<IDataV2<ICorpCatalogNutritionValue>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<ICorpCatalogNutritionValue>>>(`nutrition_value`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	createOrUpdateIngredientItem(payload: CorpCatalogIngredientItemPayload[]) {
		return this.baseGatewayHttpService
			.post<IBaseV2<string>>(`ingredient_item`, { ingredient_item_list: payload })
			.pipe(map(response => response));
	}

	createOrUpdateNutritionValue(payload: CorpCatalogNutritionValuePayload[]) {
		return this.baseGatewayHttpService
			.post<IBaseV2<string>>(`nutrition_value`, { nutrition_value_list: payload })
			.pipe(map(response => response));
	}

	deleteNutritionValue(nutritionValueID: number): Observable<IBaseV2<string>> {
		return this.baseGatewayHttpService
			.delete<IBaseV2<string>>(`nutrition_value/${nutritionValueID}`, {})
			.pipe(map(response => response));
	}

	deleteIngredientItem(deleteId: number): Observable<IBaseV2<string>> {
		return this.baseGatewayHttpService
			.delete<IBaseV2<string>>(`ingredient_item/${deleteId}`)
			.pipe(map(response => response));
	}
}
