import { Injectable } from "@angular/core";
import { LabCatLogHttpService } from "../http/corp-lab-catlog.service";
import { Observable } from "rxjs";
import { map } from "rxjs/operators";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { CropLabClass } from "@shared/models/interfaces/http/ICorpLabClass";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { ICropSpecimen } from "@shared/models/interfaces/http/ICorpSpecimen";
import { IIncomeType } from "@shared/models/interfaces/http/IIncomeType";
import { ISlPCode } from "@shared/models/interfaces/http/ISlPCode";
import { IRequiredForm } from "@shared/models/interfaces/http/IRequiredForm";
import { ITmt } from "@shared/models/interfaces/http/ITmt";
import { IPatientCondition } from "@shared/models/interfaces/http/IPatientCondition";
import { PatientConditionViewModel } from "@shared/models/view/patient-condition.view";
import { IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import { ILabItem } from "@shared/models/interfaces/http/ILabItem";
import { ICorpAccountCode } from "@shared/models/interfaces/http/ICorpAccountCode";
import { ICategory, ISubCategory } from "@shared/models/interfaces/http/ICategory";
import { IUnit } from "@shared/models/interfaces/http/IUnit";
import {
	ICorpCatalogPrescriptionFrequency,
	ICorpCatalogPrescriptionIntake,
	ICorpCatalogPrescriptionIntakeOption
} from "@shared/models/interfaces/http/ICorpCatalogPrescriptionValue";
import { CorpCatalogMasterHttpService } from "../http/corp-catalog-master-http.service";
@Injectable()
export class CropLabCatalogWrapperService {
	constructor(
		private labCatalogHttpService: LabCatLogHttpService,
		private autocompleteService: AutocompleteService,
		private corpCatalogMasterHttpService: CorpCatalogMasterHttpService
	) {}

	getAutoCompleteLabClass(filter: any): Observable<AutoCompleteOption<CropLabClass>[]> {
		return this.autocompleteService.getAutocompleteOptionsV2<CropLabClass>(
			this.labCatalogHttpService.getLabClass(filter),
			item => AutoCompleteOption.mapData<CropLabClass>(item, ["id"], ["lab_class_name"])
		);
	}

	getAutoCompleteLabSpecimen(filter: any): Observable<AutoCompleteOption<ICropSpecimen>[]> {
		return this.autocompleteService.getAutocompleteOptionsV2<ICropSpecimen>(
			this.labCatalogHttpService.getLabSpecimen(filter),
			item => AutoCompleteOption.mapData<ICropSpecimen>(item, ["id"], ["specimen_detail"])
		);
	}

	getAutoCompleteIncomeType(filter: any): Observable<AutoCompleteOption<IIncomeType>[]> {
		return this.autocompleteService.getAutocompleteOptionsV2<IIncomeType>(
			this.labCatalogHttpService.getIncomeTypeList(filter),
			item => AutoCompleteOption.mapData<IIncomeType>(item, ["id"], ["english_name"])
		);
	}

	getAutoCompleteSlpCode(filter: any): Observable<AutoCompleteOption<ISlPCode>[]> {
		return this.autocompleteService.getAutocompleteOptionsV2<ISlPCode>(
			this.labCatalogHttpService.getSlpCode(filter),
			item => AutoCompleteOption.mapData<ISlPCode>(item, ["id"], ["slp_type"])
		);
	}

	getAutoCompleteRequiredForm(filter: any): Observable<AutoCompleteOption<IRequiredForm>[]> {
		return this.autocompleteService.getAutocompleteOptionsV2<IRequiredForm>(
			this.labCatalogHttpService.getRequiredFrom(filter),
			item => AutoCompleteOption.mapData<IRequiredForm>(item, ["id"], ["form_name"])
		);
	}

	getAutoCompleteTmt(filter: any): Observable<AutoCompleteOption<ITmt>[]> {
		return this.autocompleteService.getAutocompleteOptionsV2<ITmt>(this.labCatalogHttpService.getTmt(filter), item =>
			AutoCompleteOption.mapData<ITmt>(item, ["id"], ["tmt_name"])
		);
	}

	getAutoCompleteLabItem(filter: any): Observable<AutoCompleteOption<ILabItem>[]> {
		return this.autocompleteService.getAutocompleteOptionsV2<ILabItem>(
			this.labCatalogHttpService.getLabItemList(filter),
			item => AutoCompleteOption.mapData<ILabItem>(item, ["id"], ["item_name_english"], ["item_name_local"])
		);
	}

	getAuoCompleteAccountCode(filter: any): Observable<AutoCompleteOption<ICorpAccountCode>[]> {
		return this.autocompleteService.getAutocompleteOptionsV2<ICorpAccountCode>(
			this.labCatalogHttpService.geAccountCode(filter),
			item => AutoCompleteOption.mapData<ICorpAccountCode>(item, ["id"], ["account_code"])
		);
	}

	getAuoCompleteCategory(filter: any): Observable<AutoCompleteOption<ICategory>[]> {
		return this.autocompleteService.getAutocompleteOptionsV2<ICategory>(
			this.labCatalogHttpService.getLabCategroy(filter),
			item => AutoCompleteOption.mapData<ICategory>(item, ["id"], ["category_name"])
		);
	}

	getPatientCondition(filter: any): Observable<IDataV2<IPatientCondition>> {
		return this.labCatalogHttpService.getPatientCondition(filter).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item => PatientConditionViewModel.mapFromHttpModel(item));
					return { ...response, content: formattedContent };
				} else return response;
			})
		);
	}

	getAuoCompleteSubCategory(filters: any): Observable<AutoCompleteOption<ISubCategory>[]> {
		return this.labCatalogHttpService.getLabSubCategroy(filters).pipe(
			map(response => {
				let formattedContent: Array<AutoCompleteOption<any>> = [];
				if (response?.content) {
					response.content.map(subcategory => {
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

	getAutoCompleteEnglishUnit(filter: any): Observable<AutoCompleteOption<IUnit>[]> {
		return this.autocompleteService.getAutocompleteOptionsV2<IUnit>(this.labCatalogHttpService.getUnit(filter), item =>
			AutoCompleteOption.mapData<IUnit>(item, ["id"], ["unit_english"])
		);
	}

	getAutoCompleteLocalUnit(filter: any): Observable<AutoCompleteOption<IUnit>[]> {
		return this.autocompleteService.getAutocompleteOptionsV2<IUnit>(this.labCatalogHttpService.getUnit(filter), item =>
			AutoCompleteOption.mapData<IUnit>(item, ["id"], ["unit_local"])
		);
	}

	getAutoCompleteIntake(
		filter: any,
		language: string = "en"
	): Observable<AutoCompleteOption<ICorpCatalogPrescriptionIntake>[]> {
		const key = language == "en" ? "intake_name" : "intake_name_local";

		return this.autocompleteService.getAutocompleteOptionsV2<ICorpCatalogPrescriptionIntake>(
			this.corpCatalogMasterHttpService.getIntake(filter),
			item => AutoCompleteOption.mapData<ICorpCatalogPrescriptionIntake>(item, ["id"], [key])
		);
	}

	getAutoCompleteIntakeOption(
		filter: any,
		language: string = "en"
	): Observable<AutoCompleteOption<ICorpCatalogPrescriptionIntakeOption>[]> {
		const key = language == "en" ? "option_name" : "option_name_local";

		return this.autocompleteService.getAutocompleteOptionsV2<ICorpCatalogPrescriptionIntakeOption>(
			this.corpCatalogMasterHttpService.getIntakeOption(filter.parent_id, filter),
			item => AutoCompleteOption.mapData<ICorpCatalogPrescriptionIntakeOption>(item, ["id"], [key])
		);
	}

	getAutoCompleteFrequency(
		filter: any,
		language: string = "en"
	): Observable<AutoCompleteOption<ICorpCatalogPrescriptionFrequency>[]> {
		const key = language == "en" ? "frequency_name" : "frequency_name_local";

		return this.autocompleteService.getAutocompleteOptionsV2<ICorpCatalogPrescriptionFrequency>(
			this.corpCatalogMasterHttpService.getCatalogFrequency(filter),
			item => AutoCompleteOption.mapData<ICorpCatalogPrescriptionFrequency>(item, ["id"], [key])
		);
	}
}
