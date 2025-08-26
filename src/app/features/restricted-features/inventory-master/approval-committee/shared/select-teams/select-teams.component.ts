import { finalize } from "rxjs";

import { AfterViewInit, Component, Inject, OnInit } from "@angular/core";
import { FormArray, FormBuilder, FormGroup, Validators } from "@angular/forms";
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from "@angular/material/dialog";
import { ActivatedRoute } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { TeamsPositionEnum } from "@shared/enums/inventory-master.enum";
import {
	IInventoryMasterCommitteeTeamForm,
	InventoryMasterCommitteeTeamForm
} from "@shared/models/forms/inventory-master-committee-team.form";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { InventoryMasterApprovalCommitteeAddMemberToTeamPayload } from "@shared/models/payload/inventory-master-approval-committee-added-member.payload";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { InventoryMasterApprovalCommitteeWrapperService } from "@shared/services/local-services/wrapper/inventory-master-approval-committee-wrapper.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

export interface TeamStaffEmployee {
	id?: number;
	name: string;
	role: string;
	user_id: number;
	user_position?: any;
	isNewMember?: boolean;
}
@Component({
	selector: "app-select-teams",
	templateUrl: "./select-teams.component.html",
	styleUrls: ["./select-teams.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "inventoryMasterApprovalCommittee" }]
})
export class SelectTeamsComponent extends BaseComponent implements OnInit, AfterViewInit {
	public dataSource: TeamStaffEmployee[] = [];
	public colors: string[] = ["#0C46AB", "#1963D1", "#3E83DE", "#67A5EB", "#94C6F7", "#C2E2FF"];
	public teamPositionsOptions: Array<AutoCompleteOption<any>> = [];
	public isLoading: boolean;
	public columns: any[] = [];
	public committeeTeamForm: FormGroup<IInventoryMasterCommitteeTeamForm> = new FormGroup(
		new InventoryMasterCommitteeTeamForm()
	);
	public membersform: FormGroup = this.fb.group({ teamMember: this.fb.array([]) });
	public enumTypeIds: { [key in TeamsPositionEnum]?: number } = {};

	constructor(
		public activatedRoute: ActivatedRoute,
		private translocoService: TranslocoService,
		private sharedWrapperService: SharedWrapperService,
		private utilityService: UtilityService,
		private matDialog: MatDialog,
		private fb: FormBuilder,
		private inventoryMasterApprovalCommitteeWrapperService: InventoryMasterApprovalCommitteeWrapperService,
		private dialogRef: MatDialogRef<SelectTeamsComponent>,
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

	ngAfterViewInit() {
		setTimeout(() => {
			this.setTableConfig();
		}, TABLE_LOAD_DELAY);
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

	ngOnInit(): void {
		this.getEnumData();

		if (this.data) {
			const updatedItem = { ...this.data, isNewMember: true, user_id: this.data.id };
			const formData = this.createTeamMember(updatedItem);
			this.rowsData.push(formData);

			this.dataSource.push(updatedItem);
		}

		this.updateOptionsDisabledState();

		this.rowsData.valueChanges.pipe(this.pickUntil()).subscribe(() => {
			this.updateOptionsDisabledState();
		});
	}

	teamSelectionChanges(_teamData: any) {
		console.log("_teamData", _teamData);
		const newUsers = this.dataSource.filter(user => user.isNewMember === true);
		this.dataSource = [...newUsers];

		this.rowsData.clear();
		newUsers.forEach(user => {
			const formData = this.createTeamMember(user);
			this.rowsData.push(formData);
		});

		if (_teamData && _teamData.data) {
			this.committeeTeamForm.controls.id.setValue(_teamData.id);
			this.committeeTeamForm.controls.team_id.setValue(_teamData.data.team_id ?? null);
			this.committeeTeamForm.controls.teamName.setValue(_teamData.data.name);
			this.committeeTeamForm.controls.costCenter.setValue(_teamData.data.cost_center);

			this.membersRecord(_teamData.data);
		}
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

	openCreateTeam() {
		const url = `${window.location.origin}/inventory-master/approval-committee/committee-team?openDialog=true`;
		window.open(url, "_blank");
	}

	onSubmit() {
		if (!this.committeeTeamForm.valid) {
			return;
		}
		this.isLoading = true;
		this.committeeTeamForm.controls.users_list.setValue(this.formValues);

		const FormValue = this.committeeTeamForm.getRawValue();
		const payload = InventoryMasterApprovalCommitteeAddMemberToTeamPayload.mapFromFormModel(FormValue as any, true);

		this.inventoryMasterApprovalCommitteeWrapperService
			.updateNewCommitteeMember(payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: res => {
					const successMessage = this.translocoService.translate(
						"member_created_successfully",
						{},
						"inventoryMasterApprovalCommittee"
					);
					this.utilityService.showSnackBarCloseLabel(successMessage);
					this.dialogRef.close();
				},
				error: err => {
					this.utilityService.displayErrorSnackbarWithMessage(err?.error?.data);
				}
			});
	}

	getColor(index: number): string {
		return this.colors[Math.min(index, this.colors.length - 1)];
	}

	getInitials(name: string): string {
		return name
			.split(" ")
			.map(word => word[0])
			.join("");
	}

	getDisplayedInitials(staffs: TeamStaffEmployee[]): { initials: string; color: string }[] {
		if (!staffs) return [];
		const displayed: { initials: string; color: string }[] = [];
		const maxColors = this.colors.length;
		const initialEmployeeDataLength = this.rowsData.length;
		const initialStaffs = staffs.slice(0, initialEmployeeDataLength);

		initialStaffs.forEach((staff, index) => {
			if (index < maxColors - 1) {
				displayed.push({ initials: this.getInitials(staff.name), color: this.getColor(index) });
			} else if (index === maxColors - 1) {
				const countRemaining = initialStaffs.length - maxColors + 1;
				if (countRemaining > 0) {
					displayed.push({ initials: `+${countRemaining}`, color: this.getColor(maxColors - 1) });
				} else {
					displayed.push({ initials: this.getInitials(staff.name), color: this.getColor(index) });
				}
			}
		});

		return displayed;
	}

	public teamStaffListApi = (filter: ICommonFiltersV2 | any) => {
		return this.inventoryMasterApprovalCommitteeWrapperService.getApprovalCommitteeTeamAutoCompeleteOptions({
			...filter,
			is_active: 1,
			search_in: "name"
		});
	};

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
}
