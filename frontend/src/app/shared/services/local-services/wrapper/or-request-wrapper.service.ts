import { Observable } from "rxjs";
import { map } from "rxjs/operators";

import { Injectable } from "@angular/core";
import { IBaseV2 } from "@shared/models/interfaces/base/IBaseV2";
import { ICommonORFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { ICategory, ISubCategory } from "@shared/models/interfaces/http/ICategory";
import { IORRequest } from "@shared/models/interfaces/http/IORRequest";
import { ORRequestPayload } from "@shared/models/payload/or-request.payload";
import { ORRequestViewModel } from "@shared/models/view/or-request.view";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

import { OrRequestHttpService } from "../http/or-request-http.service";

@Injectable()
export class OrRequestWrapperService {
	constructor(private orRequestHttpService: OrRequestHttpService, private autocompleteService: AutocompleteService) {}

	createORRequestSameVisit(payload: ORRequestPayload): Observable<IORRequest> {
		return this.orRequestHttpService.createORRequestSameVisit(payload).pipe(map(response => response));
	}

	getAllORRequestList(searchFilters: any): Observable<any> {
		return this.orRequestHttpService.getAllORReviewList(searchFilters).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map((item: IORRequest) => ORRequestViewModel.mapFromHttpModel(item));
					return { ...response, content: formattedContent };
				} else return response as any;
			})
		);
	}

	getSurgeryCategories(searchFilters: ICommonORFiltersV2): Observable<AutoCompleteOption<ICategory>[]> {
		return this.autocompleteService.getAutocompleteOptionsV2<ICategory>(
			this.orRequestHttpService.getORFormCategories(searchFilters),
			item => AutoCompleteOption.mapData<ICategory>(item, ["id"], ["category_name"])
		);
	}

	getSurgerySubCategories(searchFilters: ICommonORFiltersV2): Observable<AutoCompleteOption<ISubCategory>[]> {
		return this.autocompleteService.getAutocompleteOptionsV2<ISubCategory>(
			this.orRequestHttpService.getORFormSubCategories(searchFilters),
			item => AutoCompleteOption.mapData<ISubCategory>(item, ["id"], ["category_name"])
		);
	}

	updateORRequestSameVisit(requestId: number, payload: ORRequestPayload): Observable<string> {
		return this.orRequestHttpService.updateORRequestSameVisit(requestId, payload).pipe(map(response => response));
	}

	deleteORRequest(id: string) {
		return this.orRequestHttpService.deleteORequest(id).pipe(map(response => response));
	}

	printOrRequest(filters: { id: number; th_lang: boolean }): Observable<IBaseV2<{ pdf: any }>> {
		return this.orRequestHttpService.printOrRequest(filters);
	}
}
