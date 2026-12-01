import { EMPTY, switchMap, tap } from "rxjs";
import { finalize } from "rxjs/operators";

import { ChangeDetectorRef, Component, Input, OnInit } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { MatDialog } from "@angular/material/dialog";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { DeleteDialogWrapperComponent } from "@shared/components/wrapper/delete-dialog-wrapper/delete-dialog-wrapper.component";
import { DEFAULT_PAGE_SIZE } from "@shared/constants/utility";
import { FacilityResourceTypesEnum } from "@shared/enums/facility-resource-types.enum";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { HospitalRoomForm, HospitalRoomFormModel, IEquipmentTableForm } from "@shared/models/forms/hospital-room.form";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { IEquipment } from "@shared/models/interfaces/http/IEquipment";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { FormService } from "@shared/services/global-services/base/form.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { BuildingWrapperService } from "@shared/services/local-services/wrapper/building-wrapper.service";
import { DepartmentWrapperService } from "@shared/services/local-services/wrapper/department-wrapper.service";
import { EquipmentWrapperService } from "@shared/services/local-services/wrapper/equipment-wrapper.service";
import { FloorWrapperService } from "@shared/services/local-services/wrapper/floor-wrapper.service";
import { HospitalRoomWrapperService } from "@shared/services/local-services/wrapper/hospital-room-wrapper.service";
import { HospitalWrapperService } from "@shared/services/local-services/wrapper/hospital-wrapper.service";
import { NurseStationWrapperService } from "@shared/services/local-services/wrapper/nurse-station-wrapper.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

@Component({
	selector: "app-hospital-room-form",
	templateUrl: "./hospital-room-form.component.html",
	styleUrls: ["./hospital-room-form.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "facilityResource" }]
})
export class HospitalRoomFormComponent extends BaseComponent implements OnInit {
	@Input() hospitalRoomIdUlid: string | null;
	@Input() isEditMode: boolean = false;

	isLoading = false;

	hospitalRoomFormGroup: FormGroup<HospitalRoomForm>;

	pageConfig: ICommonFilters = {
		q: { filters: {}, searches: {}, pageSize: DEFAULT_PAGE_SIZE },
		page: 1
	};
	equipmentData: Array<AutoCompleteOption<IEquipment>> = [];

	// flags

	departmentResetFlag: boolean = false;
	buildingResetFlag: boolean = false;
	floorResetFlag: boolean = false;

	institution = (pageConfig: ICommonFilters, search: string) => {
    pageConfig.q.filters = {
      status: true
    }
		return this.hospitalWrapperService.getAllHospitalsForAutoComplete(pageConfig);
	};
	roomType = (pageConfig: ICommonFilters, search: string) => {
		return this.autocompleteService.getMasterType(MasterDataEnum.RESOURCE_CONTAINER_TYPES).pipe(
			tap(response => {
				const resourceContainerTypeId = response.filter(value => value.value === "Room")[0].id;
				this.hospitalRoomFormGroup.controls.resourceContainerId.patchValue(resourceContainerTypeId as number);
			}),
			switchMap(response => {
				return this.autocompleteService.getMasterType(MasterDataEnum.ROOM_CONTAINER_CATEGORY);
			})
		);
	};
	stations = (pageConfig: ICommonFilters, search: string) => {
		return this.autocompleteService.getMasterType(MasterDataEnum.FACILITY_RESOURCE_TYPES).pipe(
			tap(response => {
				const resourceTypeId = response.filter(value => value.value === FacilityResourceTypesEnum.NURSE_STATION)[0].id;
				this.pageConfig.q.filters = {
					facilityResourceType: resourceTypeId as number,
					status: true
				};
			}),
			switchMap(response => {
				return this.nurseStationWrapperService.getAllNurseStationsForAutoComplete(this.pageConfig);
			})
		);
	};
	equipments = (pageConfig: ICommonFilters, search: string) => {
		return this.autocompleteService.getMasterType(MasterDataEnum.FACILITY_RESOURCE_TYPES).pipe(
			tap(response => {
				const resourceTypeId = response.filter(value => value.value === FacilityResourceTypesEnum.EQUIPMENT)[0].id;
				this.pageConfig.q.filters = {
					facilityResourceType: resourceTypeId as number,
					status: true
				};
			}),
			switchMap(response => {
				return this.equipmentWrapperService.getAllEquipmentForAutoComplete(this.pageConfig).pipe(
					tap(response => {
						this.equipmentData = response;
						this.patchToEquipmentTable();
					})
				);
			})
		);
	};

	constructor(
		private fb: FormBuilder,
		private formService: FormService,
		private router: Router,
		private route: ActivatedRoute,
		private hospitalRoomWrapperService: HospitalRoomWrapperService,
		private utilityService: UtilityService,
		private hospitalWrapperService: HospitalWrapperService,
		private buildingWrapperService: BuildingWrapperService,
		private floorWrapperService: FloorWrapperService,
		private departmentWrapperService: DepartmentWrapperService,
		private autocompleteService: AutocompleteService,
		private nurseStationWrapperService: NurseStationWrapperService,
		private equipmentWrapperService: EquipmentWrapperService,
		private changeDetectorRef: ChangeDetectorRef,
		private translocoService: TranslocoService,
		private matDialog: MatDialog
	) {
		super();
	}

	ngOnInit(): void {
		this.initializeForm();
		if (this.hospitalRoomIdUlid) {
			this.loadAndPatch();
		}
	}

	initializeForm() {
		this.hospitalRoomFormGroup = this.fb.group<HospitalRoomForm>(new HospitalRoomForm());
	}

	onDeleteClicked(i: number, details: IEquipmentTableForm) {
		const updatedAttachEquipmentLabel = this.hospitalRoomFormGroup.controls.assignEquipmentLabel.value;
		const updatedAttachEquipmentId = this.hospitalRoomFormGroup.controls.assignEquipmentId.value;
		const updatedAttachEquipmentTable = this.hospitalRoomFormGroup.controls.assignEquipmentTable.value;
		updatedAttachEquipmentLabel?.splice(i, 1);
		updatedAttachEquipmentId?.splice(i, 1);
		updatedAttachEquipmentTable?.splice(i, 1);

		this.hospitalRoomFormGroup.patchValue({
			assignEquipmentId: updatedAttachEquipmentId,
			assignEquipmentLabel: updatedAttachEquipmentLabel,
			assignEquipmentTable: updatedAttachEquipmentTable
		});
	}

	onAssignEquipmentChange($event: Array<AutoCompleteOption<any>> | AutoCompleteOption<any>) {
		const equipments = $event as Array<AutoCompleteOption<any>>;
		this.hospitalRoomFormGroup.controls.assignEquipmentId.patchValue(equipments.map(value => value.id as string));

		this.hospitalRoomFormGroup.controls.assignEquipmentTable.patchValue(
			equipments.map(
				value =>
					({
						equipmentName: value.value,
						serialNumber: value.data.serialNo,
						type: value.data.equipmentType?.label
					} as IEquipmentTableForm)
			)
		);
	}

	loadAndPatch() {
		this.isLoading = true;
		this.hospitalRoomWrapperService
			.getHospitalRoom(this.hospitalRoomIdUlid as string)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					const hospitalRoomFormModel = HospitalRoomFormModel.mapFromViewModel(response);
					this.hospitalRoomFormGroup.patchValue(hospitalRoomFormModel);
					if (this.isEditMode) {
						this.formService.setInitialFormValue(this.hospitalRoomFormGroup.value);
					}
					if (!this.isEditMode) {
						this.equipments(this.pageConfig, "")
							.pipe(this.pickFirstOrUntil())
							.subscribe({
								next: () => {}
							});
					}
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	openDeleteModal() {
		this.matDialog
			.open(DeleteDialogWrapperComponent, {
				autoFocus: false,
				width: "400px",
				data: {
					description: this.translocoService.selectTranslate(
						"Once deleted, the room will become inactive and linked stations and equipment will be detached automatically. Are you sure you want to delete this room?",
						{},
						"shared"
					),
					title: this.translocoService.selectTranslate("Delete Room", {}, "shared"),
					deleteActionCallback: this.deleteHospitalRoom,
					successMsg: this.translocoService.translate("Hospital Room Deleted successfully", {}, "facilityResource")
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: (response: boolean) => {
					if (response) {
						this.navigateToListingWithPageState(this.router, [".."], { relativeTo: this.route });
					}
				}
			});
	}

	private deleteHospitalRoom = () => {
		return this.hospitalRoomWrapperService.inactiveHospitalRoom(this.hospitalRoomIdUlid as string);
	};

	patchToEquipmentTable() {
		let patchEquipmentTable: IEquipmentTableForm[] = this.equipmentData
			.filter(value => this.hospitalRoomFormGroup.controls.assignEquipmentId.value?.includes(value.id as string))
			.map(
				value =>
					({
						equipmentName: value.value,
						serialNumber: value.data.serialNo,
						type: value.data.equipmentType?.label
					} as IEquipmentTableForm)
			);
		this.hospitalRoomFormGroup.controls.assignEquipmentTable.patchValue(patchEquipmentTable);
	}

	loadBuildings = (pageConfig: ICommonFilters, search: string) => {
		if (this.hospitalRoomFormGroup.controls.institutionId.value) {
			if (this.pageConfig.q.filters) {
				this.pageConfig.q.filters = {
					parentMsoIdUlid: this.hospitalRoomFormGroup.controls.institutionId?.value as string
				};
			}
			return this.buildingWrapperService.getBuildingsForAutoComplete(
				this.hospitalRoomFormGroup.controls.institutionId.value as string,
				this.pageConfig
			);
		} else {
			return EMPTY;
		}
	};

	loadBuildingFloors = (pageConfig: ICommonFilters, search: string) => {
		if (this.hospitalRoomFormGroup.controls.buildingId.value) {
			return this.floorWrapperService.getBuildingFloorsForAutoComplete(
				this.hospitalRoomFormGroup.controls.buildingId.value as string,
				this.pageConfig
			);
		} else {
			return EMPTY;
		}
	};
	loadDepartments = (pageConfig: ICommonFilters, search: string) => {
		if (this.hospitalRoomFormGroup.controls.institutionId.value) {
			if (this.pageConfig.q.filters) {
				this.pageConfig.q.filters = {
					parentMsoIdUlid: this.hospitalRoomFormGroup.controls.institutionId?.value as string
				};
			}
			return this.departmentWrapperService.getDepartmentForAutoComplete(this.pageConfig);
		} else {
			return EMPTY;
		}
	};

	setInstitution() {
		this.resetBuildingFlag();
		this.resetDepartmentFlag();
	}

	setBuilding(building: Array<AutoCompleteOption<any>> | AutoCompleteOption<any>) {
		this.hospitalRoomFormGroup.controls.buildingLabel.patchValue(
			(building as AutoCompleteOption<any>)?.value as string
		);
		this.resetFloorFlag();
	}

	setBuildingFloor(floor: Array<AutoCompleteOption<any>> | AutoCompleteOption<any>) {
		this.hospitalRoomFormGroup.controls.floorLabel.patchValue((floor as AutoCompleteOption<any>)?.value as string);
	}

	setDepartment(departement: Array<AutoCompleteOption<any>> | AutoCompleteOption<any>) {
		this.hospitalRoomFormGroup.controls.departmentLabel.patchValue(
			(departement as AutoCompleteOption<any>)?.value as string
		);
	}

	setRoomType(roomType: Array<AutoCompleteOption<any>> | AutoCompleteOption<any>) {
		this.hospitalRoomFormGroup.controls.roomTypeLabel.patchValue(
			(roomType as AutoCompleteOption<any>)?.value as string
		);
	}

	setStation(station: Array<AutoCompleteOption<any>> | AutoCompleteOption<any>) {
		this.hospitalRoomFormGroup.controls.assignStationChip.patchValue(station as Array<AutoCompleteOption<any>>);
	}

	private resetDepartmentFlag() {
		this.departmentResetFlag = !this.departmentResetFlag;
	}

	private resetBuildingFlag() {
		this.buildingResetFlag = !this.buildingResetFlag;
		this.floorResetFlag = !this.floorResetFlag;
	}

	private resetFloorFlag() {
		this.floorResetFlag = !this.floorResetFlag;
	}
}
