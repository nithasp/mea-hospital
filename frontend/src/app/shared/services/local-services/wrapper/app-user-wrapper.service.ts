import { EMPTY, Observable, of } from "rxjs";
import { catchError, map } from "rxjs/operators";

import { Injectable } from "@angular/core";
import { getName } from "@shared/functions/translation.functions";
import { IPageableData } from "@shared/models/interfaces/base/IBase";
import { ICommonFilters, ICustomFilters } from "@shared/models/interfaces/base/IFilters";
import { IAppUser } from "@shared/models/interfaces/http/IAppUser";
import {
	AppUserAutoTimeoutConfig,
	ResetPasswordPayload,
	UserAccountPayload
} from "@shared/models/payload/app-user.payload";
import { AppUserAssociationCheckViewModel, AppUserAutoTimeoutConfigViewModel, AppUserViewModel } from "@shared/models/view/app-user.view";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { AppUserHttpService } from "@shared/services/local-services/http/app-user-http.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { AppUserTimeoutConfigModel } from "@shared/models/forms/app-user.form";

@Injectable()
export class AppUserWrapperService {
	constructor(private appUserHttpService: AppUserHttpService, private autocompleteService: AutocompleteService) {}

	getAllUsers(filters: ICustomFilters = {}): Observable<IPageableData<AppUserViewModel>> {
		return this.appUserHttpService.getAllUsers(filters).pipe(
			map(response => {
				const { items, ...pagination } = response;
				const data = items.map(item => AppUserViewModel.mapFromHttpModel(item));
				return { items: data, ...pagination };
			})
		);
	}

	getUserOperationalAreaCount(data: Array<AppUserViewModel>): Observable<Array<AppUserViewModel>> {
		if (!data || !data?.length) {
			return EMPTY;
		}
		const ids = Array.isArray(data) ? data.map(item => item.idUlid) : [];
		const filters: ICommonFilters = { q: { filters: { userIds: ids } } };
		return this.appUserHttpService.getAppUserOperationalAreaCount(filters).pipe(
			map(response => {
				data.forEach(item => {
					const userCount = response?.items.find(count => count.userIdUlid === item.idUlid);
					item.accessCount = userCount?.accessCount || 0;
				});
				return data;
			}),
			catchError(() => of(data))
		);
	}

	getAllUsersForAutoComplete(filters: ICustomFilters = {}): Observable<IPageableData<IAppUser>> {
		return this.appUserHttpService.getAllUsers(filters).pipe(
			map(response => {
				response?.items.forEach(item => {
					item.staffFullName = item.staff
						? getName(
								item?.staff?.personDetail?.personTitle.label as string,
								item?.staff?.personDetail?.firstName as string,
								item?.staff?.personDetail?.lastName as string
						  )
						: "";
				});
				return response;
			})
		);
	}

	getUser(userId: string): Observable<AppUserViewModel> {
		return this.appUserHttpService.getUser(userId).pipe(map(response => AppUserViewModel.mapFromHttpModel(response)));
	}

	getAllUsersCount(filters: ICustomFilters = {}): Observable<number> {
		return this.appUserHttpService.getAllUsersCount(filters);
	}

	addUser(payload: UserAccountPayload): Observable<AppUserViewModel> {
		return this.appUserHttpService.addUser(payload).pipe(map(response => AppUserViewModel.mapFromHttpModel(response)));
	}

	getUserAutoCompleteList(
		filters: ICustomFilters = {}
	): Observable<Array<AutoCompleteOption<Omit<IAppUser, "staff">>>> {
		// @ts-ignore
		const filter = _.set(filters, "q.selectedIdOnTop", [filters.q.selectedIdOnTop]);
		return this.autocompleteService.getAutocompleteOptions<Omit<IAppUser, "staff">>(
			this.getAllUsersForAutoComplete(filter),
			item => AutoCompleteOption.mapData<Omit<IAppUser, "staff">>(item, ["idUlid"], ["staffFullName"])
		);
	}

	resetPassword(userId: string, payload: ResetPasswordPayload): Observable<AppUserViewModel> {
		return this.appUserHttpService
			.resetPassword(userId, payload)
			.pipe(map(response => AppUserViewModel.mapFromHttpModel(response)));
	}

	disableUser(userId: string): Observable<null> {
		return this.appUserHttpService.disableUser(userId);
	}

	setUserLanguage(userId: string, language: string) {
		return this.appUserHttpService
			.setUserLanguage(userId, language)
			.pipe(map(response => AppUserViewModel.mapFromHttpModel(response)));
	}

	setAutoTimeoutConfig(payload: AppUserAutoTimeoutConfig) {
		return this.appUserHttpService
			.setAutoTimeoutConfig(payload)
			.pipe(map(response => AppUserAutoTimeoutConfigViewModel.mapFromHttpData(response)));
	}

	getAutoTimeoutConfig(orgId: string) {
		return this.appUserHttpService
			.getAutoTimeoutConfig(orgId)
			.pipe(map(response => AppUserAutoTimeoutConfigViewModel.mapFromHttpData(response)));
	}

	checkUserAssociation(companyId: string, userId: string): Observable<AppUserAssociationCheckViewModel> {
		return this.appUserHttpService.checkUserAssociation(companyId, userId)
			.pipe(map(response => AppUserAssociationCheckViewModel.mapFromHttpModel(response.data[0])));
	}
}
