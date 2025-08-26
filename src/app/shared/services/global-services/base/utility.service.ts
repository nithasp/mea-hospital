import { Observable } from "rxjs";
import copy from "copy-to-clipboard";

import { HttpErrorResponse } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { MatSnackBarConfig, MatSnackBarRef } from "@angular/material/snack-bar";
import { TranslocoService } from "@jsverse/transloco";
import { refineExternalRouteURL } from "@shared/functions/url.functions";
import { Status } from "@ui/shared-resources/computed-types/status.type";
import { SnackbarComponent } from "@ui/snackbar/snackbar.component";
import { SnackbarService } from "@ui/snackbar/snackbar.service";
import { SnackbarData } from "@ui/snackbar/snackbar.type";

@Injectable({
	providedIn: "root"
})
export class UtilityService {
	constructor(private translocoService: TranslocoService, private snackbarService: SnackbarService) {}

	get closeTranslation(): string {
		return this._translate("Close");
	}

	get internalServerErrorMessage(): string {
		return this._translate("Internal Server Error");
	}

	get serverOverloadedTranslation(): string {
		return this._translate("Server Overloaded, Please try again after sometime");
	}

	showSnackBarCloseLabel(
		translatedMessage: string,
		status: Status = "success",
		icon: string | undefined = undefined
	): MatSnackBarRef<SnackbarComponent> {
		return this.snackbarService.open(SnackbarData.getSnackBarWithStatus(translatedMessage, status, icon));
	}

	showSnackBar(data: SnackbarData): MatSnackBarRef<SnackbarComponent> {
		return this.snackbarService.open(data);
	}

	getFirstErrorMessage(error: HttpErrorResponse, defaultValue = ""): string {
		try {
			const errorCode = this.getErrorCode(error);
			if (errorCode === 500) {
				return this.internalServerErrorMessage;
			}
			const message = this.getFirstError(error.error).message;
			return message || defaultValue;
		} catch (e) {
			return defaultValue;
		}
	}

	getFirstError(error: any) {
		try {
			return error.error.errors[0];
		} catch (e) {
			return error;
		}
	}

	displayErrorSnackbar(error?: any, config?: MatSnackBarConfig) {
		const errorCode = this.getErrorCode(error);
		if (errorCode === 500) {
			this.showSomethingWentWrongSnackBar(error, config);
		} else if (errorCode === 503) {
			this.showSnackBarCloseLabel(this.serverOverloadedTranslation, "error");
		} else if (errorCode !== 409) {
			this.showSnackBarFirstError(error, config);
		}
	}

	// _TODO_
	displayErrorSnackbarWithMessage(error?: string) {
		this.showSnackBarCloseLabel(error || this.internalServerErrorMessage, "error");
	}

	copyToClipboard(linkUrl: string, translatedSuccessMessage?: string, translatedErrorMessage?: string) {
		if (copy(refineExternalRouteURL(linkUrl))) {
			this.showSnackBarCloseLabel(
				translatedSuccessMessage ? translatedSuccessMessage : this._translate("Copied to Clipboard")
			);
		} else {
			this.showSnackBarCloseLabel(
				translatedErrorMessage ? translatedErrorMessage : this._translate("Could not copy link")
			);
		}
	}

	selectTranslate(key: string, params: {} = {}, scope?: string): Observable<any> {
		return this.translocoService.selectTranslate(key, params, scope);
	}

	scrollToError(): void {
		setTimeout(() => {
			const firstElementWithError = document.querySelector(".ng-invalid.ng-touched");
			firstElementWithError?.scrollIntoView({
				behavior: "smooth",
				block: "center"
			});
		});
	}

	scrollToElement(elementIdentifier: string): void {
		if (!elementIdentifier) return;
		setTimeout(() => {
			const firstElementWithError = document.querySelector(elementIdentifier);
			firstElementWithError?.scrollIntoView({
				behavior: "smooth",
				block: "center"
			});
		});
	}

	private showSomethingWentWrongSnackBar(error?: HttpErrorResponse, config?: MatSnackBarConfig) {
		if (!error || (!!error && error.status !== 409)) {
			this.snackbarService.open(SnackbarData.getSnackBarWithStatus(this.internalServerErrorMessage, "error"));
		}
	}

	private showSnackBarFirstError(error: HttpErrorResponse, config?: MatSnackBarConfig) {
		try {
			const message = error.error.error.errors[0].message;
			if (!!message) {
				this.showSnackBarCloseLabel(message, "error");
			} else {
				this.showSomethingWentWrongSnackBar(error, config);
			}
		} catch (e) {
			this.showSomethingWentWrongSnackBar(error, config);
		}
	}

	getErrorCode(error: HttpErrorResponse): number {
		try {
			return error.status;
		} catch (e) {
			return 500;
		}
	}

	// add new word into client/src/assets/i18n/en.json & client/src/assets/i18n/th.json
	private _translate(message: string): string {
		return this.translocoService.translate(message);
	}

	normalizeString(value: string): string {
		return value
			.toLowerCase()
			.replace(/[_&\s]+/g, "")
			.replace(/s$/, "");
	}
}
