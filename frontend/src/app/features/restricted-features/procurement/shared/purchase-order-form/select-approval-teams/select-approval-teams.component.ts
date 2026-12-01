import { TeamStaffEmployee } from "src/app/features/restricted-features/inventory-master/approval-committee/shared/select-teams/select-teams.component";

import { CommonModule } from "@angular/common";
import { AfterViewInit, Component, Inject, OnInit } from "@angular/core";
import { FormArray, FormBuilder, FormGroup, Validators } from "@angular/forms";
import { MAT_DIALOG_DATA, MatDialog, MatDialogModule, MatDialogRef } from "@angular/material/dialog";
import { ActivatedRoute } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { TeamsPositionEnum } from "@shared/enums/inventory-master.enum";
import {
	IInventoryMasterCommitteeTeamForm,
	InventoryMasterCommitteeTeamForm
} from "@shared/models/forms/inventory-master-committee-team.form";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { InventoryMasterApprovalCommitteeWrapperService } from "@shared/services/local-services/wrapper/inventory-master-approval-committee-wrapper.service";
import { ButtonComponent } from "@ui/button/button.component";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { DialogComponent } from "@ui/dialogs/dialog/dialog.component";
import { IconComponent } from "@ui/icon/icon.component";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { GenericTableModule } from "@ui/tables/generic-table/generic-table.module";
import { TextInfoComponent } from "@ui/text/text-info/text-info.component";
import { IInventoryMasterApprovalCommitteeTeams } from "@shared/models/interfaces/http/IInventoryMasterApprovalCommitteeMembers";

@Component({
	selector: "app-select-approval-teams",
	standalone: true,
	imports: [
		CommonModule,
		DialogComponent,
		ButtonComponent,
		IconComponent,
		SelectComponent,
		GenericTableModule,
		TextInfoComponent,
		ChipSetComponent,
		MatDialogModule,
		TranslocoModule
	],
	templateUrl: "./select-approval-teams.component.html",
	styleUrl: "./select-approval-teams.component.scss",
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "inventoryMasterApprovalCommittee" }]
})
export class SelectApprovalTeamsComponent extends BaseComponent implements OnInit, AfterViewInit {
	public isLoading: boolean;
	public columns: any[] = [];
	public teamPositionsOptions: Array<AutoCompleteOption<any>> = [];
	public committeeTeamForm: FormGroup<IInventoryMasterCommitteeTeamForm> = new FormGroup(
		new InventoryMasterCommitteeTeamForm()
	);
	public membersform: FormGroup = this.fb.group({ teamMember: this.fb.array([]) });
	public enumTypeIds: { [key in TeamsPositionEnum]?: number } = {};
	public dataSource: TeamStaffEmployee[] = [];

	private _selectedTeam: IInventoryMasterApprovalCommitteeTeams | null = null;

	constructor(
		public activatedRoute: ActivatedRoute,
		private translocoService: TranslocoService,
		private sharedWrapperService: SharedWrapperService,
		private utilityService: UtilityService,
		private matDialog: MatDialog,
		private fb: FormBuilder,
		// TODO:: confirm it when interation
		private inventoryMasterApprovalCommitteeWrapperService: InventoryMasterApprovalCommitteeWrapperService,
		private dialogRef: MatDialogRef<SelectApprovalTeamsComponent, IInventoryMasterApprovalCommitteeTeams>,
		@Inject(MAT_DIALOG_DATA)
		public data: any
	) {
		super();
	}

	get rowsData(): FormArray {
		return this.membersform.get("teamMember") as FormArray;
	}

	get formValues() {
		return this.rowsData.getRawValue();
	}

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate("employee_name", {}, "inventoryMasterApprovalCommittee"),
				valueFieldPath: ["name"],
				fieldId: "name"
			},
			{
				columnLabel: this.translocoService.selectTranslate("role", {}, "inventoryMasterApprovalCommittee"),
				valueFieldPath: ["role"],
				fieldId: "role"
			},
			{
				columnLabel: this.translocoService.selectTranslate("team_position", {}, "inventoryMasterApprovalCommittee"),
				valueFieldPath: ["user_position"],
				fieldId: "user_position"
			}
		];
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this.setTableConfig();
		}, TABLE_LOAD_DELAY);
	}

	ngOnInit(): void {
		this.getEnumData();

		// if (this.data) {
		// 	// const updatedItem = { ...this.data, isNewMember: true, user_id: this.data.id };
		// 	// const formData = this.createTeamMember(updatedItem);
		// 	// this.rowsData.push(formData);

		// 	// this.dataSource.push(updatedItem);
		// }

		this.updateOptionsDisabledState();

		this.rowsData.valueChanges.pipe(this.pickUntil()).subscribe(() => {
			this.updateOptionsDisabledState();
		});
	}

	createTeamMember(member: any): FormGroup {
		const members: any = {
			user_id: [member.user_id, Validators.required],
			name: [member.name],
			role: [member.role],
			user_position: [member.user_position, Validators.required],
			isNewMember: [member.isNewMember]
		};

		if (!member.isNewMember) {
			members.id = [member.id];
		}

		return this.fb.group(members);
	}

	public teamStaffListApi = (filter: ICommonFiltersV2 | any) => {
		return this.inventoryMasterApprovalCommitteeWrapperService.getApprovalCommitteeTeamAutoCompeleteOptions({
			...filter,
			is_active: 1,
			search_in: "name"
		});
	};

	teamSelectionChanges(data: AutoCompleteOption<IInventoryMasterApprovalCommitteeTeams>) {
		const newUsers = this.dataSource.filter(user => user.isNewMember === true);
		this.dataSource = [...newUsers];

		this.rowsData.clear();
		newUsers.forEach(user => {
			const formData = this.createTeamMember(user);
			this.rowsData.push(formData);
		});

		if (data && data.data) {
			this.committeeTeamForm.controls.id.setValue(data.id);
			this.committeeTeamForm.controls.team_id.setValue(data.data.team_id ?? null);
			this.committeeTeamForm.controls.teamName.setValue(data.data.name);
			this.committeeTeamForm.controls.costCenter.setValue(data.data.cost_center);

			this.membersRecord(data.data);
		}

		this._selectedTeam = data?.data ?? null;
	}

	membersRecord(_data: any) {
		if (_data && _data.users) {
			_data.users.forEach((ele: any) => {
				let obj = {
					name: ele.user_info.name,
					role: ele.user_info.role,
					user_position: ele.team_position?.id,
					id: ele.id,
					user_id: ele.user_info.id,
					isNewMember: false
				};

				if (!this.dataSource.some(user => user.id === obj.id)) {
					this.dataSource.push(obj);
					const formData = this.createTeamMember(obj);
					this.rowsData.push(formData);
				}
			});
		}
	}

	private getEnumData() {
		this.sharedWrapperService
			.getEnumType({ enum_type: EnumTypesApiEnum.TEAM_USER_POSITION })
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: res => {
					this.teamPositionsOptions = res;
					this.mapEnumToId(this.teamPositionsOptions);
				},
				error: err => {
					console.error("Failed to load team positions", err);
				}
			});
	}

	private mapEnumToId(teamPositions: any[]): void {
		teamPositions.forEach((type, index) => {
			const stringValue = String(type.value);
			const enumKey = Object.keys(TeamsPositionEnum).find(
				key => TeamsPositionEnum[key as keyof typeof TeamsPositionEnum] === stringValue
			);

			if (enumKey) this.enumTypeIds[TeamsPositionEnum[enumKey as keyof typeof TeamsPositionEnum]] = type.id;
		});
	}

	private updateOptionsDisabledState(): void {
		const formValues = this.rowsData.getRawValue();
		const positionCounts = new Map<any, number>();

		formValues.forEach(member => {
			const positionId = member.user_position;
			const currentCount = positionCounts.get(positionId) || 0;
			positionCounts.set(positionId, currentCount + 1);
		});

		this.teamPositionsOptions = this.teamPositionsOptions.map(option => ({
			...option,
			disabled: (positionCounts.get(option.id) || 0) >= this.getMaxAllowed(option.id)
		}));
	}

	getMaxAllowed(positionId: any): number {
		if (
			positionId === this.enumTypeIds[TeamsPositionEnum.CHAIRMAN] ||
			positionId === this.enumTypeIds[TeamsPositionEnum.CHAIRMAN_SECRETARY]
		) {
			return 1;
		}
		return Infinity;
	}

	openCreateTeam() {
		const url = `${window.location.origin}/inventory-master/approval-committee/committee-team?openDialog=true`;
		window.open(url, "_blank");
	}

	onSubmit() {
    this.dialogRef.close(this._selectedTeam!)
	}
}
