import { Observable } from "rxjs";
import { map } from "rxjs/operators";

import { Injectable } from "@angular/core";
import { IPageableData } from "@shared/models/interfaces/base/IBase";
import { ICustomFilters } from "@shared/models/interfaces/base/IFilters";
import { SeedConfigurationPayload } from "@shared/models/payload/seed-configuration.payload";
import { SeedConfigurationViewModel } from "@shared/models/view/seed-configuration.view";
import { SeedConfigurationHttpService } from "@shared/services/local-services/http/seed-configuration-http.service";

@Injectable({
	providedIn: "root"
})
export class SeedConfigurationWrapperService {
	constructor(private seedConfigurationHttpService: SeedConfigurationHttpService) {}

	getSeedConfigurationCount(filters: ICustomFilters = {}): Observable<number> {
		return this.seedConfigurationHttpService.getSeedConfigurationCount(filters);
	}

	getSeedConfigurationList(
		companyIdUlid: string,
		filters: ICustomFilters = {}
	): Observable<IPageableData<SeedConfigurationViewModel>> {
		return this.seedConfigurationHttpService.getSeedConfigurationList(companyIdUlid, filters).pipe(
			map(response => {
				const { items, ...pagination } = response;
				const data = items.map(item => SeedConfigurationViewModel.mapFromHttpModel(item));
				return { items: data, ...pagination };
			})
		);
	}

	addOrUpdateSeedConfiguration(
		companyIdUlid: string,
		payload: SeedConfigurationPayload
	): Observable<SeedConfigurationViewModel> {
		return this.seedConfigurationHttpService
			.addOrUpdateSeedConfiguration(companyIdUlid, payload)
			.pipe(map(response => SeedConfigurationViewModel.mapFromHttpModel(response)));
	}

	getSeedConfigurationTemplate(companyIdUlid: string, idUlid: string): Observable<SeedConfigurationViewModel> {
		return this.seedConfigurationHttpService
			.getSeedConfigurationTemplate(companyIdUlid, idUlid)
			.pipe(map(response => SeedConfigurationViewModel.mapFromHttpModel(response)));
	}

	deleteSeedConfiguration(companyIdUlid: string, idUlid: string) {
		return this.seedConfigurationHttpService.deleteSeedConfiguration(companyIdUlid, idUlid);
	}
}
