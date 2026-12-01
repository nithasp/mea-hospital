import { BehaviorSubject, distinctUntilChanged, Observable, Subject, Subscription, tap } from "rxjs";
import { map, take } from "rxjs/operators";
import { NgxPermissionsService } from "ngx-permissions";

import { Injectable, OnDestroy } from "@angular/core";
import { Router } from "@angular/router";
import { TranslocoService } from "@jsverse/transloco";
import { MAIN_MENUS } from "@shared/constants/menu-list";
import { FORBIDDEN_URL } from "@shared/constants/menu-routes";
import {
	STORAGE_KEY_CURRENT_URL,
	STORAGE_KEY_JWT_TOKEN,
	STORAGE_KEY_USER_PREFERENCES
} from "@shared/constants/storage-keys";
import { TranslationLanguageEnum } from "@shared/enums/translation-language.enum";
import { getLocalStorageItem, removeLocalStorageItems, setLocalStorageItem } from "@shared/functions/storage.functions";
import { IBase } from "@shared/models/interfaces/base/IBase";
import { IMainMenu } from "@shared/models/interfaces/base/IMenu";
import { IAppUser, IAppUserInstitutionPermissions, IAppUserPermission } from "@shared/models/interfaces/http/IAppUser";
import { IAuthToken } from "@shared/models/interfaces/http/IAuthToken";
import { ILoggedInUserLocation } from "@shared/models/interfaces/http/ILoggedInUserLocation";
import { LoggedInUserLocationPayload } from "@shared/models/payload/logged-in-user-location.payload";
import { LoginPayload } from "@shared/models/payload/login.payload";
import { AppUserInstitutionPermissionsViewModel, AppUserViewModel } from "@shared/models/view/app-user.view";
import { AppInitService } from "@shared/services/global-services/base/app-init.service";
import { BaseHttpService } from "@shared/services/global-services/base/base-http.service";
import { getCurrentInstitution, setFilter } from "@shared/functions";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { BaseGatewayHttpService } from "../base/base-gateway-http.service";

@Injectable({
	providedIn: "root"
})
export class AuthenticationService implements OnDestroy {
	currentUserPermissions: IAppUserPermission;
	defaultURL = "";
	private defaultURLSubject$ = new BehaviorSubject<string>(FORBIDDEN_URL);
	public isDefaultURLLoading: boolean = false;

	mainMenus: Array<IMainMenu> = [];
	currentUserSubscription: Subscription;
	permissionSubscription$ = new Subject<void>();
	userId: string | null;
	private currentUserSubject = new BehaviorSubject<AppUserViewModel>({} as AppUserViewModel);

	constructor(
		private router: Router,
		private appInitService: AppInitService,
		private permissionsService: NgxPermissionsService,
		private baseHttpService: BaseHttpService,
		private baseGatewayHttpService: BaseGatewayHttpService,
		private translocoService: TranslocoService
	) {
		this.currentUserSubscription =
			this.appInitService
				.getCurrentUser()
				.subscribe(value => {
					if(value.isPermissionSet) {
						this.setUpUserPermissions(value);
						this.currentUserSubject.next(value);
						this.setDefaultValues(value);
					} else {
						this.setupUser(value);
					}
				});
	}

	get currentUser$() {
		return this.currentUserSubject.asObservable().pipe(distinctUntilChanged());
	}

	get currentUser() {
		return this.currentUserSubject.value;
	}

	get currendefaultURL$() {
		return this.defaultURLSubject$.asObservable().pipe(distinctUntilChanged());
	}

	get currentdefaultURL() {
		return this.defaultURLSubject$.value;
	}

	isAuthenticated(): boolean {
		const token = getLocalStorageItem(STORAGE_KEY_JWT_TOKEN);
		return !!token;
	}

	setupTokenAndUser(data: IAuthToken): Observable<IAppUser> {
		setLocalStorageItem(STORAGE_KEY_JWT_TOKEN, data.access_token);
		return this.setupUserAndPermission();
	}

	setupUserAndPermission(): Observable<IAppUser> {
		return this.baseHttpService.get<IBase<IAppUser>>(`login-user`).pipe(
			map(response => response.data),
			tap(value => {
				const user = AppUserViewModel.mapFromHttpModel(value);
				this.setupUser(user);
			})
		);
	}

	getUserPermissionBasedOnInstitution(selectedInstitution: string, user: AppUserViewModel = this.currentUser) {
		const filterConfig: ICommonFilters = {
			q: {
				filters: {
					userIdUlid: user.idUlid,
					msoIdUlid: selectedInstitution
				}
			}
		};

		return this.baseHttpService.get<IBase<IAppUserInstitutionPermissions>>(`login-user/permissions`, setFilter(filterConfig))
			.pipe(
				map(response => response.data),
				tap(value => {
					const userInstitutionPermission = AppUserInstitutionPermissionsViewModel.mapFromHttpData(value);
					this.isDefaultURLLoading = true;

					let updatedUserModel: AppUserViewModel;
					if(!user.isSuperAdmin) {
						updatedUserModel = {
							...user,
							permission: userInstitutionPermission.permission,
							operationAreas: userInstitutionPermission.operationAreas
						};
					} else {
						updatedUserModel = user;
					}

					this.setUpUserPermissions(updatedUserModel);

					this.currentUserSubject.next(updatedUserModel);
				})
			);
	}

	setupUser(user: AppUserViewModel) {
		const currentMsoId = getCurrentInstitution();

		if(currentMsoId && currentMsoId != "") {
			this.getUserPermissionBasedOnInstitution(currentMsoId, user)
				.pipe(take(1))
				.subscribe(res => this.setDefaultValues(user));
		} else {
			this.currentUserSubject.next(user);
			this.setDefaultValues(user);
		}
	}

	setDefaultValues(user: AppUserViewModel) {
		this.setDefaultUrl();
		this.setDefaultLanguage(user.preferredLanguageCode || TranslationLanguageEnum.ENGLISH);
	}

	setUpUserPermissions(user: AppUserViewModel) {
		this.setUserPermissions(user.permission);
		this.setUpPermissions(user);
		this.filterOperationalAreas(user);
	}

	loginUser(credentials: LoginPayload): Observable<IAuthToken> {
		return this.baseHttpService.post<IBase<IAuthToken>>(`login`, credentials).pipe(map(response => response?.data));
	}

	setLoggedInUserLocation(payload: LoggedInUserLocationPayload): Observable<ILoggedInUserLocation> {
		return this.baseHttpService
			.post<IBase<ILoggedInUserLocation>>("user-login-location", payload)
			.pipe(map(response => response?.data));
	}

	logoutUser(): Observable<boolean> {
		return this.baseHttpService.post<IBase<string>>(`logout`, {}).pipe(map(response => !!response.data));
	}

	setUpPermissions(user: AppUserInstitutionPermissionsViewModel | AppUserViewModel) {
		const allPermissions = [...user.operationAreas];
		const tilePermissions = [...user.operationAreas];
		if (tilePermissions && tilePermissions.length) {
			tilePermissions.forEach(key => {
				user.permission[key].map(tile => {
					allPermissions.push(key + "_" + tile.title);
				});
			});
		}
		this.permissionsService.loadPermissions(allPermissions);
	}

	getFilteredMenus(user: AppUserViewModel): IMainMenu[] {
		const mainMenus = JSON.parse(JSON.stringify(MAIN_MENUS)) as IMainMenu[];

		// const mockNewMainMenus = [
		// 	MAIN_MENUS_KEYS.setting,
		// 	MAIN_MENUS_KEYS.patientReferral,
		// 	MAIN_MENUS_KEYS.socialWork,
		// 	MAIN_MENUS_KEYS.requisition,
		// 	MAIN_MENUS_KEYS.healthPromotion
		// ];
		// const mockNewMenus = [SUB_MENU_OPTIONS.REQUISITION_REPORT];
		// return mainMenus.filter((item, index) => {
		// 	if (mockNewMainMenus.includes(item.key)) return true;
		// 	else return false;
		// });

		return mainMenus.filter((item, index) => {
			// @ts-ignore
			item.subMenus = item.subMenus.filter(subMenu => {
				if (user.permission[item.key]) {
					// if (mockNewMenus.includes(subMenu.label)) return true;

					const tiles = user.permission[item.key].map(tile => tile.title);
					return tiles.includes(subMenu.label);
				}
			});
			return item.subMenus.length && user.operationAreas.includes(item.key);
		});
	}

	filterOperationalAreas(user: AppUserViewModel) {
		this.mainMenus = this.getFilteredMenus(user);
		this.setDefaultUrl();
	}

	setUserPermissions(userPermissions: IAppUserPermission) {
		this.currentUserPermissions = userPermissions;
	}

	getOATileDetails(subMenuKey: string) {
		const subMenuSplit = subMenuKey.split("_");
		if (subMenuSplit && subMenuSplit.length) {
			const operationArea = subMenuSplit[0];
			const tile = subMenuKey.substring(subMenuKey.indexOf("_") + 1);
			const allowedTile = this.currentUserPermissions[operationArea]?.find(allowedTil => allowedTil.title === tile);
			return allowedTile
				? {
						tileId: allowedTile.oaTileIdUlid,
						OAId: allowedTile.oaIdUlid,
						isReadAccess: allowedTile.isReadAccess,
						isWriteAccess: allowedTile.isWriteAccess
				  }
				: null;
		}
		return null;
	}

	hasAccess(subMenuKey: string | undefined) {
		const permissions = this.getOATileDetails(subMenuKey as string);
		return !!permissions && permissions.OAId;
	}

	hasWriteAccess(subMenuKey: string | undefined) {
		const permissions = this.getOATileDetails(subMenuKey as string);
		return !!permissions && permissions.isWriteAccess;
	}

	hasReadAccess(subMenuKey: string) {
		const permissions = this.getOATileDetails(subMenuKey);
		return !!permissions && permissions.isReadAccess;
	}

	getCurrentOAId(currentTileName: string) {
		const tileDetails = this.getOATileDetails(currentTileName);
		return !!tileDetails && tileDetails.OAId;
	}

	setDefaultUrl() {
		if (this.mainMenus.length > 0) {
			let defaultUrl = "";
			this.mainMenus.forEach(mainMenu => {
				if (mainMenu.subMenus && mainMenu.subMenus.length && !defaultUrl) {
					defaultUrl = mainMenu.subMenus[0].link;
				}
			});
			this.defaultURL = defaultUrl || FORBIDDEN_URL;
		} else {
			this.defaultURL = FORBIDDEN_URL;
		}
		this.isDefaultURLLoading = false;
		this.defaultURLSubject$.next(this.defaultURL);
	}

	flushTokenAndUserInfo(): void {
		this.permissionsService.flushPermissions();
		removeLocalStorageItems([STORAGE_KEY_JWT_TOKEN, STORAGE_KEY_USER_PREFERENCES]);
		this.currentUserSubject.next({} as AppUserViewModel);
	}

	getRelativeHomeUrl() {
		const url = getLocalStorageItem(STORAGE_KEY_CURRENT_URL);
		let homepageUrl = this.defaultURL;
		if (url && this.mainMenus.length) {
			this.mainMenus.map((menu: IMainMenu) => {
				menu.subMenus.map(submenu => {
					if (submenu.link && submenu.link.split("/")[1] === url.split("/")[1]) {
						homepageUrl = menu.subMenus[0].link;
					}
				});
			});
		}
		return homepageUrl || this.defaultURL;
	}

	private setDefaultLanguage(activeLang: string) {
		this.translocoService.setActiveLang(activeLang);
	}

	ngOnDestroy() {
		this.currentUserSubscription?.unsubscribe();

		this.permissionSubscription$.next();
		this.permissionSubscription$.complete();
	}
}
