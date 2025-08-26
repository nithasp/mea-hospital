import { of, switchMap } from "rxjs";

import { CommonModule } from "@angular/common";
import {
	ChangeDetectionStrategy,
	ChangeDetectorRef,
	Component,
	EventEmitter,
	Input,
	Output,
	SimpleChanges
} from "@angular/core";
import { FormControl, Validators } from "@angular/forms";
import { MatMenuModule } from "@angular/material/menu";
import { ActivatedRoute } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { ProgressStatusWrapperComponent } from "@shared/components/wrapper/progress-status-wrapper/progress-status-wrapper.component";
import { FacilityResourceTypesEnum } from "@shared/enums/facility-resource-types.enum";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { MsoTypeEnum } from "@shared/enums/mso-type.enum";
import { getCurrentDepartment, getCurrentUserId } from "@shared/functions/utility.functions";
import { StaffAssignFormModel } from "@shared/models/forms/staff.form";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { StaffAssignViewModel, StaffBasicInfoViewModel } from "@shared/models/view/staff.view";
import { CommonDatePipe } from "@shared/pipes/common-date.pipe";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { CompanyHttpService } from "@shared/services/local-services/http/company-http.service";
import { NurseStationHttpService } from "@shared/services/local-services/http/nurse-station-http.service";
import { StaffHttpService } from "@shared/services/local-services/http/staff-http.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { NurseStationWrapperService } from "@shared/services/local-services/wrapper/nurse-station-wrapper.service";
import { StaffWrapperService } from "@shared/services/local-services/wrapper/staff-wrapper.service";
import { ButtonComponent } from "@ui/button/button.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { InputCheckboxComponent } from "@ui/controls/input-checkbox/input-checkbox.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { IconComponent } from "@ui/icon/icon.component";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { TableBaseComponent } from "@ui/tables/table-base/table-base.component";

@Component({
	selector: "app-staff-assign-table",
	templateUrl: "./staff-assign-table.component.html",
	styleUrls: ["./staff-assign-table.component.scss"],
	providers: [
		{ provide: TRANSLOCO_SCOPE, useValue: "shared" },
		NurseStationWrapperService,
		NurseStationHttpService,
		StaffWrapperService,
		StaffHttpService,
		CompanyWrapperService,
		CompanyHttpService
	],
	imports: [
		CardComponent,
		TranslocoModule,
		TableBaseComponent,
		IsEmptyPipe,
		ChipSetComponent,
		CommonDatePipe,
		IconComponent,
		ButtonComponent,
		MatMenuModule,
		ProgressStatusWrapperComponent,
		CommonModule,
		InputCheckboxComponent,
		SelectComponent
	],
	standalone: true,
	changeDetection: ChangeDetectionStrategy.OnPush
})
export class StaffAssignTableComponent extends BaseComponent {
	@Input() staffDetails: StaffBasicInfoViewModel = {} as StaffBasicInfoViewModel;
	@Input() viewData: StaffAssignViewModel[] = [];
	@Input() formData: StaffAssignFormModel[] = [];
	@Input() mode: "view" | "edit" | "user-view" = "view";
	@Input() editIndex: number;
	@Input() showEdit: boolean = true;
	@Input() elementId: string;

	@Output() editClicked = new EventEmitter<{
		index: number | null;
		assign: StaffAssignViewModel | StaffAssignFormModel | null;
	}>();
	@Output() deleteClicked = new EventEmitter<number>();

	public isEnumDataLoading: boolean = false;
	public selectedPreferredLocation: StaffAssignViewModel = {} as any;
	public facilityResourceType: number;
	public staionValueControl = new FormControl();
	public showStationSelection = false;
	public organizationId: string;
	public staffId: string;
	public counterValueControl = new FormControl();
	public counterStationUulidControl = new FormControl();
	public isStationCounterAvailable: boolean = false;
	public queueCounterOptions: AutoCompleteOption<any>[] = [];

	constructor(
		private masterDataService: MasterDataService,
		private nurseStationWrapperService: NurseStationWrapperService,
		private staffWrapperService: StaffWrapperService,
		private utilityService: UtilityService,
		private companyWrapperService: CompanyWrapperService,
		private activatedRoute: ActivatedRoute,
		private translocoService: TranslocoService,
		private cdr: ChangeDetectorRef
	) {
		super();
	}

	ngOnInit(): void {
		this.getCompanyDetails();
		this.getFacilityStationTypeEnum();
		this.staffId = this.activatedRoute.snapshot.params["userId"] || null;
	}

	ngOnChanges(changes: SimpleChanges) {
		if (
			changes["viewData"]?.previousValue !== changes["viewData"]?.currentValue &&
			changes["viewData"]?.currentValue?.length
		) {
			this.selectedPreferredLocation =
				changes["viewData"]?.currentValue?.find((_x: any) => _x.preferredLocStatus) ?? {};
			this.staionValueControl.setValue(this.selectedPreferredLocation?.preferredLocation);
			if (this.selectedPreferredLocation?.queueSlot) this.isStationCounterAvailable = true;
			this.counterValueControl.setValue(this.selectedPreferredLocation?.queueSlot);
			this.counterStationUulidControl.setValue(this.selectedPreferredLocation?.stationQueueIdUlid);
			if (
				this.selectedPreferredLocation?.institutionTypeLabel &&
				this.selectedPreferredLocation?.institutionTypeLabel != MsoTypeEnum.COMPANY
			) {
				this.showStationSelection = true;
			}
		}
	}

	public nurseStationListApi = (pageConfig: ICommonFilters, search: string) => {
		pageConfig.q.selectedIdOnTop = [];
		if (Array.isArray(pageConfig.q.selectedIdOnTop) && pageConfig.q.selectedIdOnTop.length > 0) {
			pageConfig.q.selectedIdOnTop = pageConfig.q.selectedIdOnTop;
		}
		pageConfig.q.filters = {
			department: this.selectedPreferredLocation.departmentId,
			facilityResourceType: this.facilityResourceType,
			status: true
		};
		if (!this.selectedPreferredLocation.departmentId) return of([]);
		return this.nurseStationWrapperService.getAllNurseStationForAutoComplete(pageConfig);
	};

	onEditClicked(index: number, assign: StaffAssignViewModel | StaffAssignFormModel) {
		this.editClicked.emit({ index, assign });
	}

	onDeleteClicked(index: number, assign: StaffAssignViewModel | StaffAssignFormModel) {
		this.deleteClicked.emit(index);
	}

	public preferredLocationChange(isChecked: boolean, data: StaffAssignViewModel) {
		if (isChecked) {
			this.selectedPreferredLocation = data;
			this.staionValueControl.setValidators(Validators.required);
			if (data.institutionTypeLabel == MsoTypeEnum.COMPANY) {
				this.updateStaffPreferredLocation();
			} else {
				this.showStationSelection = true;
			}
		} else {
			this.showStationSelection = false;
			if (data.institutionTypeLabel === MsoTypeEnum.COMPANY) {
				this.updateStaffPreferredLocation(false);
			} else if (!!this.staionValueControl.value) {
				this.updateStaffPreferredLocation(false);
			} else {
				this.selectedPreferredLocation = {} as any;
			}
			this.staionValueControl.setValue(null);
			this.staionValueControl.clearValidators();
		}
	}

	public getPreferredLocCheckboxStatus(data: StaffAssignViewModel) {
		return (
			!!this.selectedPreferredLocation?.departmentId &&
			this.selectedPreferredLocation.departmentId !== data.departmentId
		);
	}

	public setNurseStationInitialValue(data: any) {
		if (data) {
			this.isStationCounterAvailable = true;
			this.getNurseStation(data);
		}
	}

	public nurseStationSelectionChanges(data: any) {
		this.isStationCounterAvailable = false;
		if (data) {
			this.isStationCounterAvailable = true;
			this.getNurseStation(data);
			this.updateStaffPreferredLocation();
		}
	}

	getNurseStation(data?: any) {
		const nsPageConfig: ICommonFilters = { q: { pageSize: 150 } };

		this.masterDataService
			.getMasterTypes(MasterDataEnum.FACILITY_RESOURCE_TYPES)
			.pipe(
				this.pickUntil(),
				switchMap(response => {
					const facilityResourceType = response.items.find(
						value => value.label === FacilityResourceTypesEnum.NURSE_STATION
					)?.idInt as number;

					nsPageConfig.q.filters = {
						department: getCurrentDepartment(),
						facilityResourceType,
						status: true,
						staffIdUlids: [getCurrentUserId()]
					};
					return this.nurseStationWrapperService.getAllNurseStationForAutoComplete(nsPageConfig);
				})
			)
			.pipe(this.pickUntil())
			.subscribe({
				next: response => {
					const selectedStations = data.id;
					this.queueCounterOptions = [];
					if (selectedStations) {
						const matchedStation = response.find(resp => resp.id === selectedStations);
						if (matchedStation?.data?.stationQueues) {
							const stationQueues = matchedStation.data.stationQueues.map(queue => ({
								id: queue.idUlid,
								value: queue.servicePointNameEng,
								thaiValue: queue.servicePointNameThai,
								data: queue
							}));
							this.queueCounterOptions.push(...stationQueues);
						}
					}
					this.cdr.detectChanges();
				}
			});
	}

	public counterValueChanges(data: any) {
		this.counterStationUulidControl.setValue(data.id);
		this.updateStaffPreferredLocation();
	}

	private getCompanyDetails() {
		this.companyWrapperService.getFirstCompanyDetails().subscribe({
			next: data => {
				if (!data?.idUlid) {
					return;
				}
				this.organizationId = data?.idUlid;
			}
		});
	}

	private getFacilityStationTypeEnum() {
		this.isEnumDataLoading = true;
		this.masterDataService
			.getMasterTypes(MasterDataEnum.FACILITY_RESOURCE_TYPES)
			.pipe(this.pickUntil())
			.subscribe({
				next: facilityResp => {
					this.facilityResourceType = facilityResp.items.find(
						value => value.label === FacilityResourceTypesEnum.NURSE_STATION
					)?.idInt as number;
				},
				complete: () => (this.isEnumDataLoading = false)
			});
	}

	private updateStaffPreferredLocation(updatedPreferredLoc = true) {
		let payload: any = {
			msoAssociationIdUlid: this.selectedPreferredLocation.idUlid,
			MsoDeptIdUlid: this.selectedPreferredLocation.departmentId,
			preferredLocationStatus: updatedPreferredLoc,
			preferredLocation: updatedPreferredLoc ? this.staionValueControl.value : null,
			queueSlot: updatedPreferredLoc ? this.counterValueControl.value : null,
			stationQueueIdUlid: updatedPreferredLoc ? this.counterStationUulidControl.value : null
		};

		this.staffWrapperService
			.updateStaffPreferredLocation(this.organizationId, this.staffDetails.idUlid, payload)
			.pipe(this.pickUntil())
			.subscribe({
				next: response => {
					!updatedPreferredLoc ? (this.selectedPreferredLocation = {} as any) : "";
					const successMessage = updatedPreferredLoc
						? this.translocoService.translate("preferred_location_assigned_successfully", {}, "shared")
						: this.translocoService.translate("preferred_location_unassigned_successfully", {}, "shared");
					this.utilityService.showSnackBarCloseLabel(successMessage.toString());
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}
}
