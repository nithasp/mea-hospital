import { map, Observable } from "rxjs";

import { Injectable } from "@angular/core";
import { IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";

import { SelfPayHttpService } from "../http/self-pay-http.service";

@Injectable()
export class SelfPayWrapperService {
	constructor(private selfPayHttpService: SelfPayHttpService, private autocompleteService: AutocompleteService) {}

	getSelfPay(filters: any): Observable<IDataV2<any>> {
		return this.selfPayHttpService.getSelfPay(filters).pipe(
			map(response => {
				return response as any;
			})
		);
	}

	updateSelfPay(id: number): Observable<any> {
		return this.selfPayHttpService.updateSelfPay(id).pipe(
			map(response => {
				return response as any;
			})
		);
	}
}
