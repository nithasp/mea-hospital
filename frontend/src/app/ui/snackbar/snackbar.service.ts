import { Injectable } from "@angular/core";
import { MatSnackBar, MatSnackBarConfig, MatSnackBarRef } from "@angular/material/snack-bar";
import { isNullOrUndefined } from "@shared/functions/utility.functions";

import { SnackbarComponent } from "./snackbar.component";
import { SnackbarData } from "./snackbar.type";

@Injectable({ providedIn: "root" })
export class SnackbarService {
	// horizontalPosition: MatSnackBarHorizontalPosition = "center";
	// verticalPosition: MatSnackBarVerticalPosition = "bottom";

	constructor(private snackBar: MatSnackBar) {}

	// open(templateRef: TemplateRef<any>) {
	//   this._snackBar.openFromTemplate(templateRef, {
	//     horizontalPosition: this.horizontalPosition,
	//     verticalPosition: this.verticalPosition,
	//     duration: 100000,
	//   });
	// }

	open(data: SnackbarData): MatSnackBarRef<SnackbarComponent> {
		const config: MatSnackBarConfig<SnackbarData> = {
			horizontalPosition: data.isAlert ? "right" : "center",
			verticalPosition: data.isAlert ? "top" : "bottom",
			panelClass: data.isAlert ? "snackbar-alert" : "",
			data
		};
		if (!isNullOrUndefined(data.duration)) {
			config.duration = data.duration;
		}
		return this.snackBar.openFromComponent(SnackbarComponent, config);
	}

	dismiss() {
		this.snackBar.dismiss();
	}
}
