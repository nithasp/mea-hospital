import { CommonModule } from "@angular/common";
import { Component } from "@angular/core";
import { FormControl, Validators } from "@angular/forms";
import { MatDialogRef } from "@angular/material/dialog";
import { TranslocoModule } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { GeneralAdminHttpService } from "@shared/services/local-services/http/general-admin-http.service";
import { GeneralAdminWrapperService } from "@shared/services/local-services/wrapper/general-admin-wrapper.service";
import { ButtonComponent } from "@ui/button/button.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { InputCheckboxComponent } from "@ui/controls/input-checkbox/input-checkbox.component";
import { InputDateComponent } from "@ui/controls/input-date/input-date.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { DialogComponent } from "@ui/dialogs/dialog/dialog.component";
import { IconComponent } from "@ui/icon/icon.component";

import { AnnouncementListComponent } from "../announcement-list/announcement-list.component";
import { AnnouncementViewComponent } from "../announcement-view/announcement-view.component";

@Component({
	selector: "app-announcement-pop-up-dialog",
	templateUrl: "./announcement-pop-up-dialog.component.html",
	styleUrls: ["./announcement-pop-up-dialog.component.scss"],
	standalone: true,
	imports: [
		CommonModule,
		TranslocoModule,
		ButtonComponent,
		IconComponent,
		DialogComponent,
		InputTextComponent,
		InputDateComponent,
		CardComponent,
		InputCheckboxComponent,
		AnnouncementListComponent,
		AnnouncementViewComponent
	],
	providers: [GeneralAdminWrapperService, GeneralAdminHttpService]
})
export class AnnouncementPopupDialogComponent extends BaseComponent {
	inputDate = new FormControl("", [Validators.required]);
	isDisabled: boolean = true;

	constructor(
		private matDialogRef: MatDialogRef<AnnouncementPopupDialogComponent>,
		private generalWrapperService: GeneralAdminWrapperService,
		private authService: AuthenticationService
	) {
		super();
	}

	onClose(close: boolean) {
		this.matDialogRef.close(true);
	}
}
