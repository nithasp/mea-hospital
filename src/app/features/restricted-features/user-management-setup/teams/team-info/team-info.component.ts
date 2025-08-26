import { finalize } from "rxjs/operators";
import { TeamDetailsComponent } from "src/app/features/restricted-features/user-management-setup/teams/team-info/team-details/team-details.component";
import { TeamUsersListComponent } from "src/app/features/restricted-features/user-management-setup/teams/team-info/team-users-list/team-users-list.component";

import { Component, OnInit, ViewChild } from "@angular/core";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { TeamFormModel } from "@shared/models/forms/team.form";
import { TeamPayload } from "@shared/models/payload/team.payload";
import { TeamViewModel } from "@shared/models/view/team.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { TeamWrapperService } from "@shared/services/local-services/wrapper/team-wrapper.service";
import { DepartmentWrapperService } from "@shared/services/local-services/wrapper/department-wrapper.service";
import { MsoTypeEnum } from "@shared/enums/mso-type.enum";

@Component({
	selector: "app-team-info",
	templateUrl: "./team-info.component.html",
	styleUrls: ["./team-info.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "userManagementSetup" }]
})
export class TeamInfoComponent extends BaseComponent implements OnInit {
	@ViewChild("teamDetailsComponent") teamDetailsComponent: TeamDetailsComponent;
	@ViewChild("teamTableComponent") teamTableComponent: TeamUsersListComponent;

	teamId: string | null = null;
	isLoading = true;
	teamDetails: TeamViewModel;
	isEditMode: boolean;
	isTeamSubmitting: boolean = false;
	currentCompanyDetail: any;
	msoTypeEnum = MsoTypeEnum;

	constructor(
		private router: Router,
		private activatedRoute: ActivatedRoute,
		private translocoService: TranslocoService,
		private utilityService: UtilityService,
		private teamWrapperService: TeamWrapperService,
		private departmentWrapperService: DepartmentWrapperService,
	) {
		super();
	}

	ngOnInit() {
		this.handleRouterParams();
    this.getCompanyDetail();
		if (this.teamId) {
			this.loadData();
		} else {
			this.isLoading = false;
		}
	}

	loadData() {
		this.isLoading = true;
		this.teamWrapperService
			.getTeamById(this.teamId as string)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: teamInfo => {
					this.teamDetails = teamInfo;
					this.isLoading = false;
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

  getCompanyDetail(){
    this.departmentWrapperService
			.getCompanyDetail()
			.pipe(this.pickFirstOrUntil())
			.subscribe({ next: company => {
        if(company && company.length) this.currentCompanyDetail = company[0];
      }});
  }

	back() {
		this.navigateToListingWithPageState(this.router, this.teamId ? ["../.."] : [".."], {
			relativeTo: this.activatedRoute
		});
	}

	onSaveTeam() {
		if (this.teamDetailsComponent.teamForm.invalid) {
			this.teamDetailsComponent.teamForm.markAllAsTouched();
			this.utilityService.scrollToError();
			return;
		}
		if (this.teamDetailsComponent) {
			this.isTeamSubmitting = true;
			const formValue = this.teamDetailsComponent?.teamForm.value as TeamFormModel;
			const payload = TeamPayload.mapFromFormModel(formValue);
			payload.mapRolesForTeam(this.teamDetails ? this.teamDetails.role.map(role => role.roleUlid) : [], formValue.role);
			const selectedUsers = Array.isArray(this.teamTableComponent?.teamUserList)
				? this.teamTableComponent.teamUserList.map(user => user.idUlid)
				: [];
			payload.mapUsersForTeam(this.teamTableComponent?.initialUserIds || [], selectedUsers);

      if(formValue.msoTypeValue === this.msoTypeEnum.COMPANY && this.currentCompanyDetail) payload.msoIdUlid = this.currentCompanyDetail?.idUlid;
			this.teamWrapperService
				.addTeam(payload)
				.pipe(
					this.pickFirstOrUntil(),
					finalize(() => (this.isTeamSubmitting = false))
				)
				.subscribe({
					next: response => {
						const message = this.teamId
							? this.translocoService.translate("Team updated successfully", {}, "userManagementSetup")
							: this.translocoService.translate("Team added successfully", {}, "userManagementSetup");
						this.utilityService.showSnackBarCloseLabel(message);
						this.back();
					},
					error: err => this.utilityService.displayErrorSnackbar(err)
				});
		}
	}

	private handleRouterParams() {
		this.teamId = this.activatedRoute.snapshot.paramMap.get("teamId") || null;
		this.isEditMode = this.activatedRoute.snapshot.data["isEditMode"];
	}
}
