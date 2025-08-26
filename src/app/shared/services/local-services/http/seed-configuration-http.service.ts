import { Observable } from "rxjs";
import { map } from "rxjs/operators";

import { Injectable } from "@angular/core";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import { setFilter } from "@shared/functions/form.functions";
import { IBase, IPageableData, IRecordCount } from "@shared/models/interfaces/base/IBase";
import { ICustomFilters } from "@shared/models/interfaces/base/IFilters";
import { ISeedConfiguration } from "@shared/models/interfaces/http/ISeedConfiguration";
import { SeedConfigurationPayload } from "@shared/models/payload/seed-configuration.payload";
import { BaseHttpService } from "@shared/services/global-services/base/base-http.service";

@Injectable()
export class SeedConfigurationHttpService {
	constructor(private baseHttpService: BaseHttpService) {}

	getSeedConfigurationCount(filters: ICustomFilters = {}): Observable<number> {
		return this.baseHttpService
			.get<IBase<IRecordCount>>(`seed-configuration-count`, setFilter(filters))
			.pipe(map(response => response.data?.count || 0));
	}

	getSeedConfigurationList(
		companyIdUlid: string,
		filters: ICustomFilters = {}
	): Observable<IPageableData<ISeedConfiguration>> {
		return this.baseHttpService
			.getWrapper<IBase<IPageableData<ISeedConfiguration>>>(
				`corp-company/${companyIdUlid}/seed-configurations`,
				ErrorHandlerEnum.SEED_CONFIGURATION,
				setFilter(filters)
			)
			.pipe(map(response => response.data));
	}

	addOrUpdateSeedConfiguration(
		companyIdUlid: string,
		payload: SeedConfigurationPayload
	): Observable<ISeedConfiguration> {
		return this.baseHttpService
			.post<IBase<ISeedConfiguration>>(`corp-company/${companyIdUlid}/seed-configurations`, payload)
			.pipe(map(response => response.data));
	}

	getSeedConfigurationTemplate(companyIdUlid: string, idUlid: string): Observable<ISeedConfiguration> {
		return this.baseHttpService
			.getWrapper<IBase<ISeedConfiguration>>(
				`corp-company/${companyIdUlid}/seed-configurations/${idUlid}`,
				ErrorHandlerEnum.SEED_CONFIGURATION
			)
			.pipe(map(response => response.data));
	}

	deleteSeedConfiguration(companyIdUlid: string, idUlid: string) {
		return this.baseHttpService.delete(`corp-company/${companyIdUlid}/seed-configurations/${idUlid}`);
	}
}
