import { Component, Inject, Input } from "@angular/core";
import { BaseComponent } from "@shared/components/base/base.component";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { GeneralAdminWrapperService } from "@shared/services/local-services/wrapper/general-admin-wrapper.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import { HolidayStatusEnum } from "@shared/enums/holidayStatus.enum";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { TranslocoService } from "@jsverse/transloco";
import { finalize } from "rxjs/operators";
import { Observable, of } from "rxjs";
import { IHoliday } from "@shared/models/interfaces/http/IHoliday";
import { SnackbarData } from "@ui/snackbar/snackbar.type";
import { SnackbarService } from "@ui/snackbar/snackbar.service";

@Component({
	selector: "app-inactive-holiday-dialog",
	templateUrl: "./inactive-holiday-dialog.component.html",
	styleUrls: ["./inactive-holiday-dialog.component.scss"]
})
export class InactiveHolidayDialogComponent extends BaseComponent {
	inProcessing = false;

	constructor(
		private matDialogRef: MatDialogRef<InactiveHolidayDialogComponent>,
		private generalAdminWrapperService: GeneralAdminWrapperService,
		private utilityService: UtilityService,
		private snackbarService: SnackbarService,
		private translocoService: TranslocoService,
		@Inject(MAT_DIALOG_DATA)
		public data: {
			isDelete: boolean;
			isReactive: boolean;
			title: string;
			description: string;
			icon: string;
			buttonText: string;
			holidayId: string;
			holidayStatus: AutoCompleteOption<IMasterData>[];
		}
	) {
		super();
	}

	onDialogClose(status: boolean) {
		if (!status) {
			this.matDialogRef.close(status);
			return;
		}
		this.inProcessing = true;
		const inActiveHolidayId = this.data.holidayStatus.find(
			item => item.value === (this.data.isReactive ? HolidayStatusEnum.INACTIVE : HolidayStatusEnum.ACTIVE)
		)?.id;
		const obs$: Observable<IHoliday | { status: boolean }> = this.data.isDelete
			? this.generalAdminWrapperService.deleteHoliday(this.data.holidayId)
			: this.generalAdminWrapperService.inactiveHoliday(this.data.holidayId, { holidayStatus: inActiveHolidayId });
		obs$
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					this.inProcessing = false;
				})
			)
			.subscribe({
				next: response => {
					this.matDialogRef.close(status);
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}
}
