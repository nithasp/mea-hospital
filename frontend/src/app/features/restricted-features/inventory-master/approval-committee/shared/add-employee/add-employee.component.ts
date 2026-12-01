import { ChangeDetectionStrategy, ChangeDetectorRef, Component, Inject, OnInit } from "@angular/core";
import { FormBuilder, FormControl, FormGroup } from "@angular/forms";
import { MAT_DIALOG_DATA, MatDialog } from "@angular/material/dialog";
import { ActivatedRoute } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { DEFAULT_PAGE_SIZE, MODAL_WIDTH_SM, TEXT_FIELD_MAX_CHARS } from "@shared/constants/utility";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { InventoryMasterStaffTypeEnum } from "@shared/enums/staff-type.enum";
import {
	InventoryMasterMembersForm,
	InventoryMasterMembersFormModel
} from "@shared/models/forms/inventory-master-members.form";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { InventoryMasterApprovalCommitteeAddMemberPayload } from "@shared/models/payload/inventory-master-approval-committee-added-member.payload";
import { FormService } from "@shared/services/global-services/base/form.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { InventoryMasterApprovalCommitteeWrapperService } from "@shared/services/local-services/wrapper/inventory-master-approval-committee-wrapper.service";
import { StaffWrapperService } from "@shared/services/local-services/wrapper/staff-wrapper.service";
import { IRadio } from "@ui/controls/input-radio/input-radio.interfaces";

import { SelectTeamsComponent } from "../select-teams/select-teams.component";

@Component({
	selector: "app-add-employee",
	templateUrl: "./add-employee.component.html",
	styleUrls: ["./add-employee.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "inventoryMasterApprovalCommittee" }]
})
export class AddEmployeeComponent extends BaseComponent implements OnInit {
	public isLoading: boolean;
	public organizationID: string;
	public staffTypeControl: FormControl;
	public memberFormGroup: FormGroup<InventoryMasterMembersForm>;
	public inventoryMasterStaffTypeEnum = InventoryMasterStaffTypeEnum;
	public newUser: any;

	constructor(
		public dialog: MatDialog,
		public activatedRoute: ActivatedRoute,
		private translocoService: TranslocoService,
		private sharedWrapperService: SharedWrapperService,
		private utilityService: UtilityService,
		private cdr: ChangeDetectorRef,
		private matDialog: MatDialog,
		private staffWrapperService: StaffWrapperService,
		private companyWrapperService: CompanyWrapperService,
		private fb: FormBuilder,
		private formService: FormService,
		private inventoryMasterApprovalCommitteeWrapperService: InventoryMasterApprovalCommitteeWrapperService,
		@Inject(MAT_DIALOG_DATA)
		public data: { data: any }
	) {
		super();
	}

	public listStaffType: IRadio[] = [
		{
			label$: this.translocoService.selectTranslate("staff", {}, "inventoryMasterApprovalCommittee"),
			value: InventoryMasterStaffTypeEnum.STAFF,
			checked: true
		},
		{
			label$: this.translocoService.selectTranslate("other_staff", {}, "inventoryMasterApprovalCommittee"),
			value: InventoryMasterStaffTypeEnum.USER
		}
	];

	public staffType: any;
	public maxChars: number = TEXT_FIELD_MAX_CHARS;

	private getCompanyDetails() {
		this.companyWrapperService
			.getFirstCompanyDetails()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: (data: any) => {
					if (!data?.idUlid) {
						return;
					}
					this.organizationID = data?.idUlid;
				}
			});
	}

	private getEnumData(): Promise<void> {
		return new Promise(resolve => {
			this.sharedWrapperService
				.getEnumType({ enum_type: EnumTypesApiEnum.APPROVAL_COMMITTEE_USER_TYPE })
				.pipe(this.pickFirstOrUntil())
				.subscribe({
					next: res => {
						this.staffType = res;
						resolve();
					}
				});
		});
	}

	public getStaffTypeId(value: string): number | null {
		const staffTypeItem = this.staffType.find((item: { value: string }) => item.value === value);
		return staffTypeItem ? staffTypeItem.id : null;
	}

	public staffListApi = (pageConfig: ICommonFilters, search: string) => {
		pageConfig.q.filters = pageConfig.q.filters || {};
		pageConfig.q.searches = pageConfig.q.searches || {};
		pageConfig.q.filters.status = true;
		pageConfig.q.filters.organizationIdUlid = this.organizationID;
		pageConfig.q.searches.staffFullName = search || "";
		pageConfig.q.pageSize = DEFAULT_PAGE_SIZE;

		if (!pageConfig.q.selectedIdOnTop) pageConfig.q.selectedIdOnTop = [];

		return this.staffWrapperService.getAllStaffAutoComplete(this.organizationID, pageConfig);
	};

	ngOnInit(): void {
		this.staffTypeControl = new FormControl(InventoryMasterStaffTypeEnum.STAFF);
		this.memberFormGroup = this.fb.group<InventoryMasterMembersForm>(new InventoryMasterMembersForm());
		this.getCompanyDetails();
		this.getEnumData().then(() => {
			this.staffTypeControl.setValue(InventoryMasterStaffTypeEnum.STAFF);
			const userTypeId = this.getStaffTypeId(this.staffTypeControl.value);
			if (userTypeId !== null) {
				this.memberFormGroup.controls.userType.setValue(userTypeId);
			}
			this.cdr.detectChanges();
		});

		if (this.data && this.data.data) {
			this.memberFormGroup.patchValue({
				memberName: this.data.data.memberName,
				memberRole: this.data.data.memberRole
			});
			this.cdr.detectChanges();
		}
	}

	public staffSelectionChanges(staff: any) {
		if (staff && staff?.data) {
			this.memberFormGroup.controls.memberName.setValue(staff.value);
			this.memberFormGroup.controls.staffUuid.setValue(staff.data.idUlid);
		}
	}

	public staffTypeChangeHandler(data: any) {
		this.memberFormGroup.reset();
		if (data) {
			this.staffTypeControl.setValue(data);
			this.memberFormGroup.controls.userType.setValue(this.getStaffTypeId(this.staffTypeControl.value));
		}
	}

	public async onAddedMember(toSelectTeam?: boolean): Promise<void> {
		this.setLoadingState(true);

		this.memberFormGroup.markAllAsTouched();
		if (this.memberFormGroup.invalid) {
			this.utilityService.scrollToError();
			this.setLoadingState(false);
			return;
		}

		try {
			const memberFormValue = this.memberFormGroup.getRawValue();
			const payload = InventoryMasterApprovalCommitteeAddMemberPayload.mapFromFormModel(
				memberFormValue as InventoryMasterMembersFormModel
			);
			const response = await this.inventoryMasterApprovalCommitteeWrapperService
				.addNewCommitteeMember(payload)
				.toPromise();
			if (response) {
				const successMessage = this.translocoService.translate(
					"member_created_successfully",
					{},
					"inventoryMasterApprovalCommittee"
				);
				this.utilityService.showSnackBarCloseLabel(successMessage);
				this.newUser = response;
			}

			if (!toSelectTeam) {
				this.dialog.closeAll();
			}
		} catch (err: unknown) {
			const errorMessage =
				typeof err === "object" && err && "error" in err
					? (err as { error: { data: string } }).error.data
					: "An unexpected error occurred";
			this.utilityService.displayErrorSnackbarWithMessage(errorMessage);
		} finally {
			this.setLoadingState(false);
		}
	}

	public onSelectTeamMember(): void {
		this.onAddedMember(true).then(() => {
			this.dialog.closeAll();
			const memberValue = this.memberFormGroup.getRawValue();
			const dialogRef = this.matDialog.open(SelectTeamsComponent, {
				autoFocus: false,
				width: MODAL_WIDTH_SM,
				data: this.newUser
			});
			dialogRef
				.afterClosed()
				.pipe(this.pickFirstOrUntil())
				.subscribe(() => {
					this.dialog.closeAll();
				});
		});
	}

	private setLoadingState(isLoading: boolean): void {
		this.isLoading = isLoading;
		this.cdr.detectChanges();
	}
}
