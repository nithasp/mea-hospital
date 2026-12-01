import { Observable } from "rxjs";
import { map } from "rxjs/operators";

import { Injectable } from "@angular/core";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import { setFilter } from "@shared/functions/form.functions";
import { IBase, IData, IPageableData, IRecordCount } from "@shared/models/interfaces/base/IBase";
import { ICustomFilters } from "@shared/models/interfaces/base/IFilters";
import { IAppUser, IAppUserAccessCount, IAppUserAssociationCheck, IAppUserTimeOutConfig } from "@shared/models/interfaces/http/IAppUser";
import {
	AppUserAutoTimeoutConfig,
	ResetPasswordPayload,
	UserAccountPayload
} from "@shared/models/payload/app-user.payload";
import { BaseHttpService } from "@shared/services/global-services/base/base-http.service";

@Injectable()
export class AppUserHttpService {
	constructor(private baseHttpService: BaseHttpService) {}

	getAllUsers(filters: ICustomFilters = {}): Observable<IPageableData<IAppUser>> {
		return this.baseHttpService
			.getWrapper<IBase<IPageableData<IAppUser>>>(
				`users`,
				ErrorHandlerEnum.USER_MANAGEMENT_SETUP_APP_USER_LIST,
				setFilter(filters)
			)
			.pipe(map(response => response.data));
	}

	getAppUserOperationalAreaCount(filters: ICustomFilters = {}): Observable<IData<IAppUserAccessCount>> {
		return this.baseHttpService
			.getWrapper<IBase<IData<IAppUserAccessCount>>>(
				`user-operational-areas-counts`,
				ErrorHandlerEnum.USER_MANAGEMENT_SETUP_OA_ACCESS_LIST,
				setFilter(filters)
			)
			.pipe(map(response => response.data));
	}

	getUser(userId: string): Observable<IAppUser> {
		return this.baseHttpService
			.getWrapper<IBase<IAppUser>>(`users/${userId}`, ErrorHandlerEnum.USER_MANAGEMENT_SETUP_APP_USER_LIST)
			.pipe(map(response => response.data));
	}

	getAllUsersCount(filters: ICustomFilters = {}): Observable<number> {
		return this.baseHttpService
			.get<IBase<IRecordCount>>(`users-count`, setFilter(filters))
			.pipe(map(response => response.data?.count || 0));
	}

	addUser(userData: UserAccountPayload): Observable<IAppUser> {
		return this.baseHttpService.post<IBase<IAppUser>>(`users`, userData).pipe(map(response => response.data));
	}

	resetPassword(userId: string, payload: ResetPasswordPayload): Observable<IAppUser> {
		return this.baseHttpService
			.post<IBase<IAppUser>>(`users/${userId}/reset-password`, payload)
			.pipe(map(response => response.data));
	}

	disableUser(userId: string): Observable<null> {
		return this.baseHttpService.delete<IBase<null>>(`users/${userId}`).pipe(map(response => response.data));
	}

	setUserLanguage(userId: string, language: string): Observable<IAppUser> {
		return this.baseHttpService
			.post<IBase<IAppUser>>(`users/${userId}/change-language/${language}`, null)
			.pipe(map(response => response.data));
	}

	setAutoTimeoutConfig(payload: AppUserAutoTimeoutConfig): Observable<IAppUserTimeOutConfig> {
		return this.baseHttpService
			.post<IBase<IAppUserTimeOutConfig>>(`users/time-out/config`, payload)
			.pipe(map(response => response.data));
	}

	getAutoTimeoutConfig(orgId: string): Observable<IAppUserTimeOutConfig> {
		return this.baseHttpService
			.get<IBase<IAppUserTimeOutConfig>>(`organization/${orgId}/users/time-out/config`)
			.pipe(map(response => response.data));
	}

	checkUserAssociation(companyId: string, userId: string): Observable<IBase<IAppUserAssociationCheck[]>> {
		return this.baseHttpService.get<IBase<IAppUserAssociationCheck[]>>(`corp-company/${companyId}/staff/${userId}/association`)
			.pipe(map(response => response));
	}
}
