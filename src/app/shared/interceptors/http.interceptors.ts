import { EMPTY, Observable, throwError } from "rxjs";
import { catchError } from "rxjs/operators";

import { HttpEvent, HttpHandler, HttpInterceptor, HttpParams, HttpRequest } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { MatDialog } from "@angular/material/dialog";
import { Router } from "@angular/router";
import { TranslocoService } from "@jsverse/transloco";
import { APP_SETTINGS } from "@shared/constants/app-settings";
import { FORBIDDEN_URL } from "@shared/constants/menu-routes";
import { STORAGE_KEY_FILTER, STORAGE_KEY_IPV4, STORAGE_KEY_JWT_TOKEN } from "@shared/constants/storage-keys";
import { TranslationLanguageEnum } from "@shared/enums/translation-language.enum";
import { currentTimeZone } from "@shared/functions";
import { getLocalStorageItem, removeSessionStorageItem } from "@shared/functions/storage.functions";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { GlobalErrorHandlerService } from "@shared/services/global-services/state/global-error-handler.service";
import { SnackbarService } from "@ui/snackbar/snackbar.service";
import { SnackbarData } from "@ui/snackbar/snackbar.type";

@Injectable()
export class HttpTokenInterceptor implements HttpInterceptor {
	constructor(
		private router: Router,
		private dialog: MatDialog,
		private authenticationService: AuthenticationService,
		private snackbarService: SnackbarService,
		private utilityService: UtilityService,
		private translocoService: TranslocoService,
		private globalErrorHandlerService: GlobalErrorHandlerService
	) {}

	intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
		const regex = /oauth/g;
		const configApi = /api\/init/g;

		if (!req.url.match(regex) && !req.url.match(configApi)) {
			let headersConfig: { [key: string]: string } = {};

			// Clone HttpParams to allow modification
			let paramsClone = new HttpParams({ fromString: req.params.toString() });

			headersConfig["Content-Type"] = "application/json";
			headersConfig["x-api-key"] = APP_SETTINGS.gateway_api_key;
			headersConfig["Accept-Language"] = this.translocoService.getActiveLang();
			headersConfig["timezone"] = currentTimeZone();

			const ip4token = getLocalStorageItem(STORAGE_KEY_IPV4) as string;
			if (ip4token) {
				headersConfig["X-Forwarded-For"] = ip4token;
			}

			if (paramsClone.has("fileUpload") || paramsClone.has("uploadLogo")) {
				paramsClone = paramsClone.delete("fileUpload");
				paramsClone = paramsClone.delete("uploadLogo");
				delete headersConfig["Content-Type"];
			}
			if (paramsClone.has("download-api")) {
				paramsClone = paramsClone.delete("download-api");
				headersConfig["X-Response-Type"] = "blob";
			}

			const token = getLocalStorageItem(STORAGE_KEY_JWT_TOKEN);

			if (token) {
				headersConfig["Authorization"] = `Bearer ${token}`;
			}

			// Add extra params
			//paramsClone = paramsClone.append('apiVersion', '1.0');

			// Clone the request with params instead of setParams
			const request = req.clone({
				params: paramsClone,
				setHeaders: headersConfig
			});

			return next.handle(request).pipe(
				catchError(err => {
					switch (err.status) {
						case 401: {
							const errMessage = this.utilityService.getFirstErrorMessage(err.error.data, "Unauthorized access");
							const errorMessage = !!token ? "Your session has expired" : errMessage;
							this.authenticationService.flushTokenAndUserInfo();
							removeSessionStorageItem(STORAGE_KEY_FILTER);
							this.dialog.closeAll();
							this.router.navigate(["/login"]).then(() => {
								this.snackbarService.open(SnackbarData.getSnackBarWithStatus(errorMessage, "error"));
								this.translocoService.setActiveLang(TranslationLanguageEnum.ENGLISH);
							});
							return EMPTY;
						}

						case 403: {
							this.dialog.closeAll();
							this.router.navigate([FORBIDDEN_URL]).then(() => {
								this.snackbarService.open(SnackbarData.getSnackBarWithStatus("Forbidden access", "error"));
								this.authenticationService.setupUserAndPermission().subscribe();
							});
							return EMPTY;
						}

						case 413: {
							this.snackbarService.open(SnackbarData.getSnackBarWithStatus("Request Entity Too Large", "error"));
							break;
						}
					}

					return throwError(err);
				})
			);
		} else {
			const request = req.clone();
			return next.handle(request);
		}
	}
}
