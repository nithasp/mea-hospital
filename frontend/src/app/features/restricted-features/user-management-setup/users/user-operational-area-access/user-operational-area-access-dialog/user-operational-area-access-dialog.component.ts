import { finalize } from "rxjs/operators";

import { AfterViewInit, ChangeDetectorRef, Component, Inject, ViewChild } from "@angular/core";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { ActivatedRoute, Router } from "@angular/router";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { OperationalAreaUserAccessPayload } from "@shared/models/payload/operational-area.payload";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { OperationalAreaAccessWrapperService } from "@shared/services/local-services/wrapper/operational-area-access-wrapper.service";

import { UserOperationalAreaAccessBlockComponent } from "../user-operational-area-access-block/user-operational-area-access-block.component";

@Component({
	selector: "app-user-operational-area-access-dialog",
	templateUrl: "./user-operational-area-access-dialog.component.html",
	styleUrls: ["./user-operational-area-access-dialog.component.scss"]
})
export class UserOperationalAreaAccessDialogComponent extends BaseComponent implements AfterViewInit {
	@ViewChild(UserOperationalAreaAccessBlockComponent)
	userOperationalAreaAccessBlockComponent: UserOperationalAreaAccessBlockComponent;

	payload: OperationalAreaUserAccessPayload[] = [];
	isLoading: boolean = false;

	constructor(
		private router: Router,
		private activatedRoute: ActivatedRoute,
		private changeDetectorRef: ChangeDetectorRef,
		private operationalAreaAccessWrapperService: OperationalAreaAccessWrapperService,
		private utilityService: UtilityService,
		private matDialogRef: MatDialogRef<UserOperationalAreaAccessDialogComponent>,
		private translocoService: TranslocoService,
		@Inject(MAT_DIALOG_DATA)
		public data: {
			userIdUlid: string;
		}
	) {
		super();
	}

	ngAfterViewInit() {
		this.changeDetectorRef.detectChanges();
	}

	attachOaAccessToUser() {
		this.isLoading = true;
		this.operationalAreaAccessWrapperService
			.updateOperationalAreasForUser(this.data.userIdUlid, { oaFunctions: this.getPayload() })
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					this.isLoading = false;
					this.changeDetectorRef.detectChanges();
				})
			)
			.subscribe({
				next: response => {
					const message = this.translocoService.translate(
						"User Map Access Updated Successfully",
						{},
						"userManagementSetup"
					);
					this.utilityService.showSnackBarCloseLabel(message);
					this.matDialogRef.close(true);
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	private getPayload() {
		this.payload = this.userOperationalAreaAccessBlockComponent.oaList.flatMap((oa, oaIndex) =>
			oa.tiles.flatMap((subOaTile, subOaIndex) =>
				subOaTile.tiles.map(item => OperationalAreaUserAccessPayload.mapForPayload(item, oa.id, subOaTile.id))
			)
		);
		return this.payload;
	}
}
