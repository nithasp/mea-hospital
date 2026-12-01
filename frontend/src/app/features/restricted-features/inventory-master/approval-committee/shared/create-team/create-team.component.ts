import { finalize } from "rxjs";

import { ChangeDetectorRef, Component, Inject, OnInit } from "@angular/core";
import { FormArray, FormBuilder, FormGroup, Validators } from "@angular/forms";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { ActivatedRoute, Router } from "@angular/router";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { DEFAULT_PAGE_SIZE, TABLE_LOAD_DELAY, TEXT_FIELD_MAX_CHARS } from "@shared/constants/utility";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { TeamsPositionEnum } from "@shared/enums/inventory-master.enum";
import {
	IInventoryMasterCommitteeTeamForm,
	InventoryMasterCommitteeTeamForm
} from "@shared/models/forms/inventory-master-committee-team.form";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { InventoryMasterApprovalCommitteeAddMemberToTeamPayload } from "@shared/models/payload/inventory-master-approval-committee-added-member.payload";
import { FormService } from "@shared/services/global-services/base/form.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { InventoryMasterApprovalCommitteeWrapperService } from "@shared/services/local-services/wrapper/inventory-master-approval-committee-wrapper.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

@Component({
	selector: "app-create-team",
	templateUrl: "./create-team.component.html",
	styleUrls: ["./create-team.component.scss"]
})
export class CreateTeamComponent extends BaseComponent implements OnInit {
	public isLoading: boolean = false;
	public isSaved: boolean = false;
	public isEdit: boolean = false;
	public pageConfig = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE
	};
	public totalItems: number = 0;
	public columns: any[] = [];
	public form: FormGroup;
	public teamPositionsOptions: Array<AutoCompleteOption<any>> = [];
	public teamMemberOptions: Array<AutoCompleteOption<any>> = [];
	public filters: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE
	};
	public committeeTeamForm: FormGroup<IInventoryMasterCommitteeTeamForm> = new FormGroup(
		new InventoryMasterCommitteeTeamForm()
	);

	public maxChars: number = TEXT_FIELD_MAX_CHARS;
	private formService;
	public enumTypeIds: { [key in TeamsPositionEnum]?: number } = {};

	constructor(
		private activatedRoute: ActivatedRoute,
		private translocoService: TranslocoService,
		private matDialogRef: MatDialogRef<CreateTeamComponent>,
		private utilityService: UtilityService,
		private sharedWrapperService: SharedWrapperService,
		private fb: FormBuilder,
		private router: Router,
		@Inject(MAT_DIALOG_DATA) public data: any,
		private inventoryMasterApprovalCommitteeWrapperService: InventoryMasterApprovalCommitteeWrapperService,
		private cdr: ChangeDetectorRef
	) {
		super();
		this.formService = new FormService(this.translocoService, this.utilityService);
	}

	ngOnInit(): void {
		this.isLoading = true;
		this.form = this.fb.group({ teamMember: this.fb.array([]) });
		this.updateOptionsDisabledState();
		this.rowsData.valueChanges.pipe(this.pickUntil()).subscribe(() => {
			this.updateOptionsDisabledState();
		});

		if (Object.keys(this.data).length > 0) {
			this.isEdit = true;
			this.committeeTeamForm.controls.id.setValue(this.data?.id);
			this.committeeTeamForm.controls.teamName.setValue(this.data?.name);
			this.committeeTeamForm.controls.costCenter.setValue(this.data?.cost_center);
			this.committeeTeamForm.controls.team_id.setValue(this.data?.team_id ?? null);
			this.committeeTeamForm.updateValueAndValidity();

			this.form.markAllAsTouched();
			this.data?.users.forEach((ele: any) => {
				let obj = {
					user_id: ele?.user_info.id,
					role: ele?.user_info?.role,
					user_position: ele?.team_position?.id,
					id: ele?.id
				};
				let formData = this.createTeamsMember(obj);
				this.rowsData.push(formData);
			});

			this.rowsData.updateValueAndValidity();
		}

		this.isLoading = false;
		if (this.isEdit === false) this.addRow();
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this.getEnumData();
			this.setTableConfig();
		}, TABLE_LOAD_DELAY);
	}

	get pageNumber(): number {
		return (this.pageConfig.page_no as number) || 1;
	}

	public addRow() {
		this.form.markAllAsTouched();
		let formData = this.createTeamsMember({ user_id: null, role: null, user_position: null, id: null });
		this.rowsData.push(formData);
		this.rowsData.updateValueAndValidity();
	}

	public createTeamsMember(member: { user_id: any; role: any; user_position: any; id?: any }): FormGroup {
		return this.fb.group({
			id: [member.id],
			user_id: [member.user_id, Validators.required],
			role: [member.role],
			user_position: [member.user_position, Validators.required]
		});
	}

	public removeRow(index: number) {
		this.rowsData.removeAt(index);
	}

	get rowsData(): FormArray {
		return this.form.get("teamMember") as FormArray;
	}

	get formValues() {
		return this.rowsData.getRawValue();
	}

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate("employee_name", {}, "inventoryMasterApprovalCommittee"),
				valueFieldPath: ["user_id"],
				fieldId: "user_id"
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
			},
			{
				columnLabel: this.translocoService.selectTranslate("", {}, "inventoryMasterApprovalCommittee"),
				valueFieldPath: null,
				fieldId: "action",
				width: "100px",
				class: "align-middle",
				pinned: "right"
			}
		];
	}

	onSubmit(): void {
		this.committeeTeamForm.markAllAsTouched();
		this.form.markAllAsTouched();
		this.rowsData.markAllAsTouched();
		this.rowsData.updateValueAndValidity();

		if (this.committeeTeamForm.invalid || this.form.invalid || this.rowsData.invalid) {
			this.utilityService.scrollToError();
			this.cdr.detectChanges();
			return;
		}

		this.isLoading = true;

		this.committeeTeamForm.controls.users_list.setValue(this.formValues);
		if (!this.isEdit) {
			const FormValue = this.committeeTeamForm.getRawValue();
			const payload = InventoryMasterApprovalCommitteeAddMemberToTeamPayload.mapFromFormModel(FormValue as any);

			this.inventoryMasterApprovalCommitteeWrapperService
				.createNewCommitteeMember(payload)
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
						this.matDialogRef.close(true);
					},
					error: err => {
						this.utilityService.displayErrorSnackbarWithMessage(err?.error?.data);
					}
				});
		} else {
			const FormValue = this.committeeTeamForm.getRawValue();
			const payload = InventoryMasterApprovalCommitteeAddMemberToTeamPayload.mapFromFormModel(
				FormValue as any,
				this.isEdit
			);

			this.inventoryMasterApprovalCommitteeWrapperService
				.updateNewCommitteeMember(payload)
				.pipe(
					this.pickFirstOrUntil(),
					finalize(() => (this.isLoading = false))
				)
				.subscribe({
					next: res => {
						const successMessage = this.translocoService.translate(
							"member_updated_successfully",
							{},
							"inventoryMasterApprovalCommittee"
						);
						this.utilityService.showSnackBarCloseLabel(successMessage);
						this.matDialogRef.close(true);
					},
					error: err => {
						this.utilityService.displayErrorSnackbarWithMessage(err?.error?.data);
					}
				});
		}
	}

	public staffSelectionChanges(event: any, rowIndex: number): void {
		if (!event?.data || rowIndex == null) {
			return;
		}

		const selectedUser = event.data;
		const selectedUserId = selectedUser.id;

		const isDuplicate = this.rowsData.controls.some((row, i) => {
			return i !== rowIndex && row.get("user_id")?.value === event?.id;
		});

		if (isDuplicate) {
			this.rowsData.at(rowIndex).get("user_id")?.setErrors({ custom: true });
		} else {
			this.rowsData.at(rowIndex).get("user_id")?.setErrors({ custom: false });
			this.rowsData.at(rowIndex).get("user_id")?.updateValueAndValidity();
		}
		this.rowsData.updateValueAndValidity();
	}

	public memberStaffListApi = (filter: ICommonFiltersV2 | any) => {
		return this.inventoryMasterApprovalCommitteeWrapperService.getApprovalCommitteeStaffAutoCompeleteOptions({
			...filter,
			is_active: 1,
			search_in: "name",
			page_size: DEFAULT_PAGE_SIZE
		});
	};

	onClose() {
		this.matDialogRef.close(false);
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
}
