import { Observable } from "rxjs";
import { map } from "rxjs/operators";

import { Injectable } from "@angular/core";
import { ICategory, ISubCategory } from "@shared/models/interfaces/http/ICategory";
import { ICorpAccountCode } from "@shared/models/interfaces/http/ICorpAccountCode";
import { IModalityType } from "@shared/models/interfaces/http/IModalityType";
import { IRequiredForm } from "@shared/models/interfaces/http/IRequiredForm";
import { ITmt } from "@shared/models/interfaces/http/ITmt";
import { IUnit } from "@shared/models/interfaces/http/IUnit";
import { MedicalCodeChildViewModal } from "@shared/models/view/medical-code-child.view";
import { MedicalCodeParentViewModel } from "@shared/models/view/medical-code-parent.view";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

import { RadiologyCatlogHttpService } from "../http/corp-radiology-catlog-http.service";

@Injectable()
export class RadiologyCatalogWrapperService {
	constructor(
		private radiologyCatalogHttpService: RadiologyCatlogHttpService,
		private autocompleteService: AutocompleteService
	) {}

	getAutoCompleteModalityType(filter: any): Observable<AutoCompleteOption<IModalityType>[]> {
		return this.autocompleteService.getAutocompleteOptionsV2<IModalityType>(
			this.radiologyCatalogHttpService.getModalityType(filter),
			item => AutoCompleteOption.mapData<IModalityType>(item, ["id"], ["modality_name"])
		);
	}

	getAuoCompleteCategory(filter: any): Observable<AutoCompleteOption<ICategory>[]> {
		return this.autocompleteService.getAutocompleteOptionsV2<ICategory>(
			this.radiologyCatalogHttpService.getLabCategroy(filter),
			item => AutoCompleteOption.mapData<ICategory>(item, ["id"], ["category_name"])
		);
	}

	getAutoCompleteTmt(filter: any): Observable<AutoCompleteOption<ITmt>[]> {
		return this.autocompleteService.getAutocompleteOptionsV2<ITmt>(
			this.radiologyCatalogHttpService.getTmt(filter),
			item => AutoCompleteOption.mapData<ITmt>(item, ["id"], ["tmt_name"])
		);
	}

	getAutoCompleteRequiredForm(filter: any): Observable<AutoCompleteOption<IRequiredForm>[]> {
		return this.autocompleteService.getAutocompleteOptionsV2<IRequiredForm>(
			this.radiologyCatalogHttpService.getRequiredFrom(filter),
			item => AutoCompleteOption.mapData<IRequiredForm>(item, ["id"], ["form_name"])
		);
	}

	getAuoCompleteAccountCode(filter: any): Observable<AutoCompleteOption<ICorpAccountCode>[]> {
		return this.autocompleteService.getAutocompleteOptionsV2<ICorpAccountCode>(
			this.radiologyCatalogHttpService.geAccountCode(filter),
			item => AutoCompleteOption.mapData<ICorpAccountCode>(item, ["id"], ["account_code"])
		);
	}

	getAuoCompleteSubCategory(filters: any): Observable<AutoCompleteOption<ISubCategory>[]> {
		return this.radiologyCatalogHttpService.getLabSubCategroy(filters).pipe(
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
		return this.autocompleteService.getAutocompleteOptionsV2<IUnit>(
			this.radiologyCatalogHttpService.getUnit(filter),
			item => AutoCompleteOption.mapData<IUnit>(item, ["id"], ["unit_english"])
		);
	}

	getAutoCompleteLocalUnit(filter: any): Observable<AutoCompleteOption<IUnit>[]> {
		return this.autocompleteService.getAutocompleteOptionsV2<IUnit>(
			this.radiologyCatalogHttpService.getUnit(filter),
			item => AutoCompleteOption.mapData<IUnit>(item, ["id"], ["unit_local"])
		);
	}

	getAuoCompleteMedicalCodeParent(filter: any): Observable<AutoCompleteOption<MedicalCodeParentViewModel>[]> {
		return this.autocompleteService.getAutocompleteOptionsV2<MedicalCodeParentViewModel>(
			this.radiologyCatalogHttpService.getAllMedicalCodeParentList(filter),
			item => AutoCompleteOption.mapData<MedicalCodeParentViewModel>(item, ["id"], ["code_id"], ["code_name"])
		);
	}

	getAuoCompleteMedicalCodeChildList(filter: any): Observable<AutoCompleteOption<MedicalCodeChildViewModal>[]> {
		return this.autocompleteService.getAutocompleteOptionsV2<MedicalCodeChildViewModal>(
			this.radiologyCatalogHttpService.getAllMedicalCodeChildList(filter),
			item => AutoCompleteOption.mapData<MedicalCodeChildViewModal>(item, ["id"], ["code_id"], ["english_name"])
		);
	}
}
