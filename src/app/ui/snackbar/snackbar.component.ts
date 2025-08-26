import { Component, Inject, OnInit } from "@angular/core";
import { MAT_SNACK_BAR_DATA } from "@angular/material/snack-bar";
import { BaseUiComponent } from "@ui/shared-resources/components/base-ui.component";

import { SnackbarService } from "./snackbar.service";
import { SnackbarAction, SnackbarData } from "./snackbar.type";

@Component({
	selector: "app-snackbar",
	templateUrl: "./snackbar.component.html",
	styleUrls: ["./snackbar.component.scss"]
})
export class SnackbarComponent extends BaseUiComponent implements OnInit {
	hideXClose: boolean = false;
	constructor(private snackbarService: SnackbarService, @Inject(MAT_SNACK_BAR_DATA) public data: SnackbarData) {
		super();
	}

	ngOnInit(): void {
    if(!this.data?.icon) {
      switch (this.data.status) {
        case "success":
          this.data.icon = "verify-check";
          break;
        case "error":
          this.data.icon = "cancel";
          break;
        case "danger":
          this.data.icon = "warning";
          break;
        default:
          this.data.icon = "info";
          break;
      }
    }

		this.hideXClose = this.data?.hideXClose ?? false;
	}

	public dismissSnackbar(): void {
		this.snackbarService.dismiss();
	}

	clickHandler(action: SnackbarAction) {
		action.callbackFn();
		if (action.dismiss) this.dismissSnackbar();
	}
}
