import { Observable } from "rxjs";
import { map } from "rxjs/operators";

import { Injectable } from "@angular/core";
import { IBaseV2, IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";

import { CorpDrugInteractionHttpService } from "../http/corp-drug-interaction-http.service";

@Injectable()
export class CorpDrugInteractionWrapperService {
	constructor(private httpService: CorpDrugInteractionHttpService, private autocompleteService: AutocompleteService) {}

	getAllItemList(filters: ICommonFiltersV2): Observable<IDataV2<any>> {
		return this.httpService.getAllItemList(filters).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content;
					return { ...response, content: formattedContent };
				} else return response as any;
			})
		);
	}

	addItem(payload: any): Observable<IBaseV2<string>> {
		return this.httpService.addItem(payload);
	}

	getItemById(id: number): Observable<any> {
		return this.httpService.getItemById(id);
	}

	updateItem(id: number, payload: any): Observable<IBaseV2<string>> {
		return this.httpService.updateItem(id, payload);
	}
}
