import { finalize } from "rxjs/operators";

import { ChangeDetectorRef, Component, OnInit, ViewChild } from "@angular/core";
import { MatDialog } from "@angular/material/dialog";
import { ActivatedRoute, Data, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { MODAL_WIDTH } from "@shared/constants/utility";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { OperationalAreaUserAccessPayload } from "@shared/models/payload/operational-area.payload";
import { AppUserViewModel } from "@shared/models/view/app-user.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AppUserWrapperService } from "@shared/services/local-services/wrapper/app-user-wrapper.service";
import { OperationalAreaAccessWrapperService } from "@shared/services/local-services/wrapper/operational-area-access-wrapper.service";
import { IStepperStep } from "@ui/stepper/stepper.interfaces";

import { UserOperationalAreaAccessBlockComponent } from "./user-operational-area-access-block/user-operational-area-access-block.component";
import { UserOperationalAreaAccessDialogComponent } from "./user-operational-area-access-dialog/user-operational-area-access-dialog.component";

@Component({
	selector: "app-user-operational-area-access",
	templateUrl: "./user-operational-area-access.component.html",
	styleUrls: ["./user-operational-area-access.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "userManagementSetup" }]
})
export class UserOperationalAreaAccessComponent extends BaseComponent implements OnInit {
	@ViewChild(UserOperationalAreaAccessBlockComponent)
	userOperationalAreaAccessBlockComponent: UserOperationalAreaAccessBlockComponent;
	stepperSteps: IStepperStep[] = [
		{
			step: 1,
			stepLabel$: this.translocoService.selectTranslate("User Account Details", {}, "userManagementSetup"),
			isCompleted: true
		},
		{
			step: 2,
			stepLabel$: this.translocoService.selectTranslate("View Access For User", {}, "userManagementSetup"),
			isActive: true
		}
	];

	userDetails?: AppUserViewModel;
	userIdUlid: string;
	isViewMode = false;
	disableCheckbox = false;
	isSaveInProcess = false;

	totalItems: number = 0;
	pageConfig: ICommonFilters = {
		q: {
			filters: {
				userIds: []
			}
		}
	};
	payload: OperationalAreaUserAccessPayload[] = [];

	constructor(
		private appUserWrapperService: AppUserWrapperService,
		private operationalAreaAccessWrapperService: OperationalAreaAccessWrapperService,
		private translocoService: TranslocoService,
		private activatedRoute: ActivatedRoute,
		private utilityService: UtilityService,
		private router: Router,
		private changeDetectorRef: ChangeDetectorRef,
		private matDialog: MatDialog
	) {
		super();
	}

	ngOnInit() {
		this.handleParams();
	}

	private handleParams() {
		this.userIdUlid = this.activatedRoute.snapshot.params["userId"];
		this.activatedRoute.data.pipe(this.pickFirstOrUntil()).subscribe({
			next: (data: Data) => {
				this.isViewMode = data["isViewMode"];
				this.disableCheckbox = true;
			}
		});
	}

	editClickHandler() {
		this.disableCheckbox = false;
	}

	attachOaAccessToUser() {
		this.isSaveInProcess = true;
		this.operationalAreaAccessWrapperService
			.updateOperationalAreasForUser(this.userIdUlid, { oaFunctions: this.getPayload() })
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					this.isSaveInProcess = false;
					this.changeDetectorRef.detectChanges();
				})
			)
			.subscribe({
				next: response => {
					this.router.navigate(["../.."], { relativeTo: this.activatedRoute });
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	openEditModal() {
		const dialogRef = this.matDialog.open(UserOperationalAreaAccessDialogComponent, {
			width: MODAL_WIDTH,
			data: {
				userIdUlid: this.userIdUlid
			}
		});

		dialogRef
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					if (response) {
						this.router.navigate(["../.."], { relativeTo: this.activatedRoute });
					}
				}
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
