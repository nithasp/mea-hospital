import { Component, Input, OnInit, TemplateRef, ViewChild } from "@angular/core";
import { BaseComponent } from "@shared/components/base/base.component";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { AppUserViewModel } from "@shared/models/view/app-user.view";
import {
	FunctionalAreaViewModel,
	OperationalAreaViewModel,
	SubOperationalAreaViewModel,
	SubUserRoleAccessViewModel
} from "@shared/models/view/operational-area-view.model";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AppUserWrapperService } from "@shared/services/local-services/wrapper/app-user-wrapper.service";
import { OperationalAreaAccessWrapperService } from "@shared/services/local-services/wrapper/operational-area-access-wrapper.service";
import { finalize } from "rxjs";

@Component({
	selector: "app-user-operational-area-access-block",
	templateUrl: "./user-operational-area-access-block.component.html",
	styleUrls: ["./user-operational-area-access-block.component.scss"]
})
export class UserOperationalAreaAccessBlockComponent extends BaseComponent implements OnInit {
	@ViewChild("checkBoxTemplate") checkBoxTemplate: TemplateRef<any>;
	@ViewChild("subTileExpandableTemplate") subTileExpandableTemplate: TemplateRef<any>;
	@ViewChild("mapAccessHeaderTemplate") mapAccessHeaderTemplate: TemplateRef<any>;

	@Input() userIdUlid: string;
	@Input() isViewMode: boolean;
	@Input() disableCheckbox: boolean;

	userDetails?: AppUserViewModel;
	pageConfig: ICommonFilters = {
		q: {
			filters: {
				userIds: []
			}
		}
	};
	oaList: OperationalAreaViewModel[] = [];
	attachedOaToUserList: SubUserRoleAccessViewModel[] = [];
	public isLoading: boolean = false;

	constructor(
		private appUserWrapperService: AppUserWrapperService,
		private operationalAreaAccessWrapperService: OperationalAreaAccessWrapperService,
		private utilityService: UtilityService,
	) {
		super();
	}

	ngOnInit() {
		this.loadOperationalAreaList();
		this.getUserDetails();
	}

	private getUserDetails() {
		this.appUserWrapperService
			.getUser(this.userIdUlid as string)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: userDetails => {
					this.userDetails = userDetails;
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	private loadOperationalAreaList() {
		this.isLoading = true;
    this.operationalAreaAccessWrapperService
			.getRoleAccessList(this.userIdUlid)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => this.isLoading = false)
			)
			.subscribe({
				next: attachedRoleToUser => {
					this.attachedOaToUserList = attachedRoleToUser.items[0].institutions;
					this.getUserTotalOaAccessCount();
				}
			});
	}

	private getUserTotalOaAccessCount() {
		this.operationalAreaAccessWrapperService
			.getOperationalAreaTeamsCount(this.userIdUlid)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					if (!response?.length) return;
					this.attachedOaToUserList.forEach(row => {
						const operationCount = response.find(item => item.Institution === row.msoTitle);

						if(operationCount) row.count = operationCount?.Count ?? 0;
					})
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}
}
