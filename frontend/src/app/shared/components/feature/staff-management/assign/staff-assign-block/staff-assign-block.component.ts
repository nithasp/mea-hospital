import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from "@angular/core";
import { MatDialog } from "@angular/material/dialog";
import { ActivatedRoute } from "@angular/router";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { StaffAssignFormModalComponent } from "@shared/components/feature/staff-management/assign/staff-assign-block/staff-assign-form-modal/staff-assign-form-modal.component";
import { StaffAssignInfoFormComponent } from "@shared/components/feature/staff-management/assign/staff-assign-block/staff-assign-info-form/staff-assign-info-form.component";
import { MODAL_WIDTH } from "@shared/constants/utility";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { OrganizationStaffTypeEnum } from "@shared/enums/organization-staff-type.enum";
import { StaffTypeEnum } from "@shared/enums/staff-type.enum";
import { StaffAssignFormModel } from "@shared/models/forms/staff.form";
import { StaffAssignViewModel } from "@shared/models/view/staff.view";
import { ConcurrencyService } from "@shared/services/global-services/base/concurrency.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { StaffWrapperService } from "@shared/services/local-services/wrapper/staff-wrapper.service";

@Component({
	selector: "app-staff-assign-block",
	templateUrl: "./staff-assign-block.component.html",
	styleUrls: ["./staff-assign-block.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }]
})
export class StaffAssignBlockComponent extends BaseComponent implements OnInit {
	@ViewChild(StaffAssignInfoFormComponent)
	staffAssignInfoFormComponent: StaffAssignInfoFormComponent;

	@Input() isEditMode = false;
	@Input() organizationId: string;
	@Input() staffId: string | null;
	@Input() savedStaffAssign: StaffAssignViewModel[] = [];

	@Output() dataUpdated = new EventEmitter<StaffAssignViewModel[]>();

	staffType: StaffTypeEnum;
	medicalPartyTypeId: number;
	staffTypeId: number;
	isMedicalParty: boolean = false;

	constructor(
		private matDialog: MatDialog,
		private staffWrapperService: StaffWrapperService,
		private concurrencyService: ConcurrencyService,
		private utilityService: UtilityService,
		private route: ActivatedRoute,
		private masterDataService: MasterDataService
	) {
		super();
	}

	ngOnInit() {
		this.handleRouteData();
		this.setOrganizationStaffType();
		this.setStaffType();
	}

	handleRouteData() {
		this.staffId = this.route.snapshot.paramMap.get("staffId");
		this.staffType = this.route.snapshot.data["staffType"];
		this.isMedicalParty = this.staffWrapperService.isMedicalParty(this.staffType);
	}

	editStaffPosition(staff: { index: number | null; assign: StaffAssignViewModel | StaffAssignFormModel | null }) {
		this.addStaffPositionDetails(true, true, staff.assign as StaffAssignViewModel, staff.index as number);
	}

	addStaffPositionDetails(
		isEditMode: boolean = false,
		isPopupView: boolean = false,
		staffAssign: StaffAssignViewModel | null = null,
		index?: number
	) {
		this.matDialog
			.open(StaffAssignFormModalComponent, {
				autoFocus: false,
				data: {
					savedStaffAssign: this.savedStaffAssign,
					isMedicalParty: this.isMedicalParty,
					medicalPartyTypeId: this.medicalPartyTypeId,
					staffTypeId: this.staffTypeId,
					showAddMore: false,
					isEditMode: isEditMode,
					organizationId: this.organizationId,
					staffId: this.staffId,
					selectedStaffAssign: staffAssign,
					isPopupView: isPopupView
				},
				width: MODAL_WIDTH
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: (data: StaffAssignViewModel[]) => {
					if (data) {
						this.dataUpdated.emit(data);
					}
				}
			});
	}

	private setOrganizationStaffType() {
		this.masterDataService
			.getMasterTypes(MasterDataEnum.ORGANIZATION_STAFF_TYPE)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					const type = this.isMedicalParty ? OrganizationStaffTypeEnum.MEDICAL : OrganizationStaffTypeEnum.NON_MEDICAL;
					this.medicalPartyTypeId = response.items?.find(item => item.label === type)?.idInt as number;
				}
			});
	}

	private setStaffType() {
		this.staffWrapperService
			.getStaffType(this.isMedicalParty, this.staffType)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					this.staffTypeId = response?.idInt as number;
				}
			});
	}
}
