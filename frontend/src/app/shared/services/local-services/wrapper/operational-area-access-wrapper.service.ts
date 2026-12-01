import { Observable } from "rxjs";
import { map } from "rxjs/operators";

import { Injectable } from "@angular/core";
import { IData } from "@shared/models/interfaces/base/IBase";
import { ICustomFilters } from "@shared/models/interfaces/base/IFilters";
import { IUserOperationalAreaAccess } from "@shared/models/interfaces/http/IOperationalArea";
import { OperationalAreaUserAccessPayload } from "@shared/models/payload/operational-area.payload";
import { OperationalAreaViewModel, userRoleAccessViewModel } from "@shared/models/view/operational-area-view.model";
import { OperationalAreaHttpService } from "@shared/services/local-services/http/operational-area-http.service";

@Injectable()
export class OperationalAreaAccessWrapperService {
	constructor(private operationalAreaAccessHttpService: OperationalAreaHttpService) {}

	getOperationalArea(filters: ICustomFilters = {}): Observable<IData<OperationalAreaViewModel>> {
		return this.operationalAreaAccessHttpService.getOperationalArea(filters).pipe(
			map(response => {
				const { items, ...pagination } = response;
				const data = items.map(item => OperationalAreaViewModel.mapFromHttpModel(item));
				return { items: data, ...pagination };
			})
		);
	}

	getOperationalAreasForUser(userId: string): Observable<IUserOperationalAreaAccess[]> {
		return this.operationalAreaAccessHttpService
			.getOperationalAreasForUser(userId)
			.pipe(map(response => response?.items));
	}

	updateOperationalAreasForUser(
		userId: string,
		payload: { oaFunctions: OperationalAreaUserAccessPayload[] }
	): Observable<IUserOperationalAreaAccess[]> {
		return this.operationalAreaAccessHttpService
			.updateOperationalAreasForUser(userId, payload)
			.pipe(map(response => response?.items));
	}

	getTotalOperationalAreaAccessCount(filter: ICustomFilters = {}): Observable<number> {
		return this.operationalAreaAccessHttpService.getOperationalAreaCount(filter).pipe(map(response => response?.count ?? 0));
	}

	getOperationalAreaTeamsCount(userId: string) {
		return this.operationalAreaAccessHttpService.getOperationalAreaTeamsCount(userId).pipe(map(response => response?.items));
	}

  getRoleAccessList(userId: string): Observable<IData<userRoleAccessViewModel>> {
		return this.operationalAreaAccessHttpService.getRoleAccessList(userId).pipe(
			map(response => {
				const { items, ...pagination } = response;
				const data = items.map(item => userRoleAccessViewModel.mapFromHttpModel(item));
				return { items: data, ...pagination };
			})
		);
	}
}
