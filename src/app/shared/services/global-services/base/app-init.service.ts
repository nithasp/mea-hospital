import { lastValueFrom, Observable, of, Subject } from "rxjs";
import { map, switchMap, tap } from "rxjs/operators";

import { HttpBackend, HttpClient } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { MatIconRegistry } from "@angular/material/icon";
import { DomSanitizer } from "@angular/platform-browser";
import { APP_SETTINGS } from "@shared/constants/app-settings";
import { ICON_REGISTRIES } from "@shared/constants/icon-registries";
import { STORAGE_KEY_JWT_TOKEN } from "@shared/constants/storage-keys";
import { getLocalStorageItem } from "@shared/functions/storage.functions";
import { IBase } from "@shared/models/interfaces/base/IBase";
import { IAppUser, IAppUserInstitutionPermissions } from "@shared/models/interfaces/http/IAppUser";
import { AppUserInstitutionPermissionsViewModel, AppUserViewModel } from "@shared/models/view/app-user.view";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { getCurrentInstitution, setFilter } from "@shared/functions";

@Injectable({
	providedIn: "root"
})
export class AppInitService {
	private IconRegistries = ICON_REGISTRIES;
	private subject = new Subject<AppUserViewModel>();

	constructor(
		private httpClient: HttpClient,
		private handler: HttpBackend,
		private matIconRegistry: MatIconRegistry,
		private domSanitizer: DomSanitizer
	) {}

	getCurrentUser(): Observable<AppUserViewModel> {
		return this.subject.asObservable();
	}

	loadConfigs(): Promise<any> {
		let userInfo: IAppUser;
		// to load pdf worker for `ng2-pdf-viewer` from local server
		(window as any).pdfWorkerSrc = './assets/js/pdf-viewer/pdf.worker.min.js';
		return Promise.resolve()
			.then(() => {
				this.registerIcons();
				return this.loadEnvironmentConfigurations();
			})
			.then(() => {
				const jwtToken = getLocalStorageItem(STORAGE_KEY_JWT_TOKEN);
				if (!!jwtToken) {
					return this.getMyInfo()
						.pipe(
							switchMap(res => {
								userInfo = res;

								const currentInstitution: string = getCurrentInstitution();

								return currentInstitution ? this.getMyPermissions(getCurrentInstitution(), res.idUlid) : of(null)
							}),
							map(value => {
								let userInfoModel: AppUserViewModel = AppUserViewModel.mapFromHttpModel(userInfo);

								if(!value) {
									this.subject.next(userInfoModel);
									return userInfo;
								}
								const userInstitutionPermission = AppUserInstitutionPermissionsViewModel.mapFromHttpData(value);

								let updatedUserModel: AppUserViewModel;

								if(!userInfo.isSuperAdmin) {
									updatedUserModel = {
										...userInfoModel,
										permission: userInstitutionPermission.permission,
										operationAreas: userInstitutionPermission.operationAreas
									};
								} else {
									updatedUserModel = userInfoModel;
								}

								updatedUserModel.isPermissionSet = true;
								this.subject.next(updatedUserModel);
								return userInfo;
							})
						)
						.toPromise();
				} else {
					return new Promise<IAppUser | null>(resolve => resolve(null));
				}
			});
	}

	private registerIcons() {
		this.IconRegistries.forEach(value => {
			this.matIconRegistry.addSvgIcon(value.icon, this.domSanitizer.bypassSecurityTrustResourceUrl(value.path));
		});
	}

	private loadEnvironmentConfigurations(): Promise<any> {
		const http = new HttpClient(this.handler);

		return lastValueFrom(http.get<any>("/api/init")).then(setting => {
			const data = setting.data;
			APP_SETTINGS.app_version = data.APP_VERSION;
			APP_SETTINGS.api_url = data.API_URL;
			APP_SETTINGS.api_prefix = data.API_PREFIX;
			APP_SETTINGS.php_socket_url = data.PHP_SOCKET_URL;
			APP_SETTINGS.pusher_key = data.PUSHER_KEY;
			APP_SETTINGS.php_socket_prefix = data.PHP_SOCKET_PREFIX;
			APP_SETTINGS.php_socket_port = data.PHP_SOCKET_PORT;
			APP_SETTINGS.node_api_url = data.NODE_API_URL;
			APP_SETTINGS.node_api_prefix = data.NODE_API_PREFIX;
			APP_SETTINGS.gateway_api_url = data.GATEWAY_API_URL;
			APP_SETTINGS.gateway_api_v1 = data.GATEWAY_API_V1;
			APP_SETTINGS.gateway_api_key = data.GATEWAY_API_KEY;
      APP_SETTINGS.websocket_url = data.WEBSOCKET_URL;

			window.localStorage.setItem("ip4Token", data.ipV4Address);
			window.localStorage.setItem("ip6Token", data.ipV6Address);
		});
	}

	private getMyInfo(): Observable<IAppUser> {
		const loginUserUrl = `${APP_SETTINGS.api_url}${APP_SETTINGS.api_prefix}login-user`;
		return this.httpClient.get<IBase<IAppUser>>(loginUserUrl).pipe(map(response => response?.data));
	}

	private getMyPermissions(selectedInstitution: string, userId: string): Observable<IAppUserInstitutionPermissions> {
		const filterConfig: ICommonFilters = {
			q: {
				filters: {
					userIdUlid: userId,
					msoIdUlid: selectedInstitution
				}
			}
		};
		const userPermissionUrl = `${APP_SETTINGS.api_url}${APP_SETTINGS.api_prefix}login-user/permissions`;
		return this.httpClient.get<IBase<IAppUserInstitutionPermissions>>(userPermissionUrl, { params: setFilter(filterConfig)}).pipe(map(response => response?.data));
	}
}
