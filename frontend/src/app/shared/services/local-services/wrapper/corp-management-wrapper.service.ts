import { Injectable } from "@angular/core";
import { CorpManagementHttpService } from "../http/corp-management-http.service";
import { map, Observable } from "rxjs";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { CorpManagementPayerPlanViewModel } from "@shared/models/view/corp-management-payer-plan.view";
import { IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import { CatalogPricingItemViewModel } from "@shared/models/view/catalog-pricing-view";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";

@Injectable()
export class CorpManagementWrapperService {
	constructor(
		private _corporateManagementHttpService: CorpManagementHttpService,
		private _autocompleteService: AutocompleteService
	) {}

	getPayerPlans(filters: ICommonFiltersV2): Observable<IDataV2<CorpManagementPayerPlanViewModel>> {
		return this._corporateManagementHttpService.getPayerPlans(filters).pipe(
			map(response => {
				if (!(response?.content ?? []).length) return response as any;

				const formattedContent = response?.content.map(item => CorpManagementPayerPlanViewModel.mapFromHttpModel(item));
				return { ...response, content: formattedContent };
			})
		);
	}

	getPayerPlanListAutoComplete(filters: any): Observable<AutoCompleteOption<CorpManagementPayerPlanViewModel>[]> {
		return this._autocompleteService.getAutocompleteOptionsV2<any>(
			this._corporateManagementHttpService.getPayerPlans(filters).pipe(
				map(response => {
					if (!(response?.content ?? []).length) return response as any;

					const formattedContent = response?.content.map(item =>
						CorpManagementPayerPlanViewModel.mapFromHttpModel(item)
					);
					return { ...response, content: formattedContent };
				})
			),
			item =>
				AutoCompleteOption.mapData<CorpManagementPayerPlanViewModel>(item, ["id"], ["plan_name"], ["plan_name_local"])
		);
	}

	getPricingById(itemId: number, route: string, subRouter: string = 'item'): Observable<CatalogPricingItemViewModel> {
		return this._corporateManagementHttpService
			.getPricingById(itemId, route, subRouter)
			.pipe(map(response => CatalogPricingItemViewModel.mapFromModel(response)));
	}

	getHistoryById(itemId: number, route: string): Observable<CatalogPricingItemViewModel[]> {
		return this._corporateManagementHttpService
			.getHistoryById(itemId, route)
			.pipe(map(response => response.map(res => CatalogPricingItemViewModel.mapFromModel(res.pricing))));
	}
}
