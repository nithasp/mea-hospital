import { Observable, of, tap } from "rxjs";

import { AfterViewInit, Component, Input, OnChanges, SimpleChanges, TemplateRef, ViewChild } from "@angular/core";
import { FormControl } from "@angular/forms";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { IAppUser } from "@shared/models/interfaces/http/IAppUser";
import { AppUserViewModel } from "@shared/models/view/app-user.view";
import { TeamViewModel } from "@shared/models/view/team.view";
import { AppUserWrapperService } from "@shared/services/local-services/wrapper/app-user-wrapper.service";
import { TeamWrapperService } from "@shared/services/local-services/wrapper/team-wrapper.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";

@Component({
	selector: "app-team-users-list",
	templateUrl: "./team-users-list.component.html",
	styleUrls: ["./team-users-list.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "userManagementSetup" }]
})
export class TeamUsersListComponent extends BaseComponent implements AfterViewInit, OnChanges {
	@ViewChild("statusTemplate") statusTemplate: TemplateRef<any>;
	@ViewChild("profilePicTemplate") profilePicTemplate: TemplateRef<any>;
	@ViewChild("nameTemplate") nameTemplate: TemplateRef<any>;

	@Input() teamDetails: TeamViewModel | null = null;
	@Input() isEditMode = false;

	totalItems$: Observable<number>;
	isLoading = false;

	resetFlag = false;

	userNameControl = new FormControl<Array<string>>([], { nonNullable: true });
	teamListColumns: ITableColumn<AppUserViewModel>[] = [];
	totalItems: number;
	teamUserList: AppUserViewModel[] = [];
	excludedSelectedUser: string[] = [];
	initialUserIds: string[] = [];
	selectedTeamMembers: AppUserViewModel[] = [];
	addedUsers: AppUserViewModel[] = [];

	pageConfig: ICommonFilters = {
		q: {
			filters: {},
			searches: {},
			pageSize: 15
		},
		page: 1
	};

	constructor(
		private translocoService: TranslocoService,
		private appUserWrapperService: AppUserWrapperService,
		private teamWrapperService: TeamWrapperService
	) {
		super();
	}

	usersAutocompleteList = (pageConfig: ICommonFilters, search: string) => {
		pageConfig.q.filters = { isStaffOnly: true };
		pageConfig.q.searches = { title: search };
		return this.appUserWrapperService.getUserAutoCompleteList(pageConfig);
	};

	ngOnChanges(changes: SimpleChanges) {
		if (changes["teamDetails"] && !!changes["teamDetails"].currentValue) {
			this.teamUserList = (changes["teamDetails"].currentValue as TeamViewModel).users || [];
			this.initialUserIds = this.teamUserList.map(user => user.idUlid);
			this.excludedSelectedUser = [...this.initialUserIds];
      this.updateTotalItems();
		}
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this.setTableConfig();
		}, TABLE_LOAD_DELAY);
	}

	onTeamMemberSelect(event: AppUserViewModel[]) {
		this.selectedTeamMembers = event;
    this.updateTotalItems();
	}

	onUserSelect(event: Array<AutoCompleteOption<IAppUser>> | AutoCompleteOption<IAppUser>) {
		if (!Array.isArray(event)) {
			return;
		}
		this.addedUsers = (event as Array<AutoCompleteOption<IAppUser>>).map(item =>
			AppUserViewModel.mapFromHttpModel(item?.data)
		);
    this.updateTotalItems();
	}

	addMemberToTeamList() {
		if (!Array.isArray(this.userNameControl.value)) {
			return;
		}
		this.teamUserList = this.teamUserList.concat(this.addedUsers);
		this.excludedSelectedUser = [...this.excludedSelectedUser, ...this.userNameControl.value];
		this.resetFlag = !this.resetFlag;
		this.addedUsers = [];
    this.updateTotalItems();
	}

	onTeamMemberRemove() {
		if (!this.selectedTeamMembers.length) return;
		const userIds: string[] = this.selectedTeamMembers.map(teamMember => teamMember.idUlid);
		this.teamUserList = this.teamUserList.filter(user => !userIds.includes(user?.idUlid));
		this.excludedSelectedUser = this.teamUserList.map(user => user?.idUlid);
		this.selectedTeamMembers = [];
		this.resetFlag = !this.resetFlag;
    this.updateTotalItems();
	}

	rowSelectorComparatorFn = (o1: AppUserViewModel, o2: AppUserViewModel) => {
		return o1.idUlid === o2.idUlid;
	};

	private setTableConfig() {
		this.teamListColumns = [
			{
				columnLabel: of("#"),
				valueFieldPath: null,
				fieldId: "index",
				width: "3%",
				type: "sequence"
			},
			{
				columnLabel: this.translocoService.selectTranslate(" "),
				valueFieldPath: null,
				fieldId: "profilePic",
				cellTemplate: this.profilePicTemplate,
				width: "55px",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("Staff Name", {}, "userManagementSetup"),
				valueFieldPath: null,
				cellTemplate: this.nameTemplate,
				fieldId: "staffName",
				width: "220px",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("Staff ID", {}, "userManagementSetup"),
				valueFieldPath: ["staffId"],
				fieldId: "staffId",
				width: "30%",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("Status", {}, "userManagementSetup"),
				valueFieldPath: null,
				fieldId: "status",
				width: "100px",
				cellTemplate: this.statusTemplate,
				class: "align-right"
			}
		];
	}
  private updateTotalItems() {
    this.totalItems = this.teamUserList.length;
    this.totalItems$ = of(this.totalItems);
  }
}
