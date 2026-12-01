import { finalize, forkJoin } from "rxjs";

import { AfterViewInit, ChangeDetectorRef, Component, Inject, OnInit, ViewChild } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from "@angular/material/dialog";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { DEFAULT_PAGE_SIZE, PAGE_LOAD_DELAY } from "@shared/constants/utility";
import { FacilityResourceTypesEnum } from "@shared/enums/facility-resource-types.enum";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { NurseStationTypeEnum } from "@shared/enums/nurse-station-type.enum";
import { WardSetupWardForm, WardSetupWardFormModel } from "@shared/models/forms/ward-setup-ward-form";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { IHospital } from "@shared/models/interfaces/http/IHospital";
import { WardSetupWardPayload } from "@shared/models/payload/ward-setup-ward.payload";
import { FormService } from "@shared/services/global-services/base/form.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { BuildingWrapperService } from "@shared/services/local-services/wrapper/building-wrapper.service";
import { FloorWrapperService } from "@shared/services/local-services/wrapper/floor-wrapper.service";
import { HospitalWrapperService } from "@shared/services/local-services/wrapper/hospital-wrapper.service";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { PatientOrderWrapperService } from "@shared/services/local-services/wrapper/patient-order-wrapper.service";
import { WardSetupWrapperService } from "@shared/services/local-services/wrapper/ward-setup-wrapper.service";
import { SelectComponent } from "@ui/controls/select/select.component";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

@Component({
	selector: "app-ward-create",
	templateUrl: "./ward-create.component.html",
	styleUrls: ["./ward-create.component.scss"]
})
export class WardCreateComponent extends BaseComponent implements OnInit, AfterViewInit {
	@ViewChild("hospital") hospital: SelectComponent;
	@ViewChild("building") building: SelectComponent;
	@ViewChild("floor") floor: SelectComponent;
	@ViewChild("department") department: SelectComponent;
	@ViewChild("station") station: SelectComponent;

	wardFormGroup: FormGroup<WardSetupWardForm>;
	wardId: number;

	buildingOption: AutoCompleteOption<any>[];
	floorOption: AutoCompleteOption<any>[];

	phamacyOption: AutoCompleteOption<any>[];
	labOption: AutoCompleteOption<any>[];
	RadioOption: AutoCompleteOption<any>[];

	wardData: any;
	isEdited: boolean = true;
	resetBuildingFlag: boolean = false;
	resetFloorFlag: boolean = false;
	resetDepartmentFlag: boolean = false;
	resetStationFlag: boolean = false;

	public facilityResourceType: number;
	public stationType: number;
	isEnumDataLoading: boolean;
	isLoading: boolean;

	public pageConfigLab: any = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		type:'lab'
	};

	public pageConfigRadiology: any = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		type:'radiology'
	};

	public pageConfigPharmacy: any = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		type:'pharmacy'
	};

	constructor(
		@Inject(MAT_DIALOG_DATA) public dialogData: any,
		private matDialog: MatDialog,
		private translocoService: TranslocoService,
		private matDialogRef: MatDialogRef<WardCreateComponent>,
		private utilityService: UtilityService,
		private fb: FormBuilder,
		private cdRef: ChangeDetectorRef,
		private wardSetupWrapperService: WardSetupWrapperService,
		private opdWrapperService: OpdWrapperService,
		private hospitalWrapperService: HospitalWrapperService,
		private buildingWrapperService: BuildingWrapperService,
		private floorWrapperService: FloorWrapperService,
		private patientOrderWrapperService: PatientOrderWrapperService,
		private masterDataService: MasterDataService,
		private formService: FormService
	) {
		super();
		this.wardData = dialogData;
	}
	ngOnInit(): void {
		if (!this.wardData.rowId) this.isEdited = false;
		this.initializeForm();
		this.getFacilityStationTypeEnum();
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this.getFacilityStationTypeEnum();
		}, PAGE_LOAD_DELAY);
	}

	private initializeForm() {
		this.wardFormGroup = this.fb.group<WardSetupWardForm>(new WardSetupWardForm());
		if (this.isEdited) {
			this.wardSetupWrapperService
				.getWardsItemById(Number(this.wardData.rowId))
				.pipe(
					this.pickFirstOrUntil(),
					finalize(() => (this.isLoading = false))
				)
				.subscribe({
					next: response => {
						const mappedData = WardSetupWardFormModel.mapFromViewModel(response);
						this.wardFormGroup.patchValue(mappedData);
						this.formService.setInitialFormValue(this.wardFormGroup.getRawValue());
						this.loadBuildings(mappedData.hospital_uuid);
						this.loadFloors(mappedData.building_uuid);
						this.department.loadDataFromServer();
						// this.building.loadDataFromServer();
						this.station.loadDataFromServer();
					},
					error: err => {
						this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
					}
				});
		}
	}

	public hospitalListApi = (pageConfig: ICommonFilters, search: string) => {
		pageConfig.q.selectedIdOnTop = [];
    pageConfig.q.filters = {
      status: true
    }
		return this.hospitalWrapperService.getAllHospitalsForAutoComplete(pageConfig);
	};

	public onHospitalInitialValueSet(data?: AutoCompleteOption<IHospital>): void {
		this.hospital.loadDataFromServer();
		if (data) {
			this.wardFormGroup.controls.hospital_name.setValue(data.value as string);
			this.wardFormGroup.controls.hospital_uuid.setValue(data.id);
			this.loadBuildings(data.id);
			this.department.loadDataFromServer();
		}
	}

	hospitalSelectionChanges(data: any) {
		this.wardFormGroup.controls.hospital_name.setValue(data.value);
		this.wardFormGroup.controls.hospital_uuid.setValue(data.id);
		this.resetBuildingFlag = !this.resetBuildingFlag;
		this.resetFloorFlag = !this.resetFloorFlag;
		this.resetDepartmentFlag = !this.resetDepartmentFlag;
		this.resetStationFlag = !this.resetStationFlag;
		this.loadBuildings(data.id);
		this.wardFormGroup.controls.department_name.reset();
		this.wardFormGroup.controls.department_uuid.reset();
		this.department.loadDataFromServer();
	}

	loadBuildings(hospitalId: string) {
		this.buildingWrapperService.getBuildingsForAutoComplete(hospitalId).subscribe(buildings => {
			this.buildingOption = buildings;
			this.cdRef.detectChanges();
		});
	}

	buildingSelection(data: any) {
		this.wardFormGroup.controls.building_name.setValue(data.value);
		this.wardFormGroup.controls.building_uuid.setValue(data.id);
		this.resetFloorFlag = !this.resetFloorFlag;
		this.loadFloors(data.id);
	}

	loadFloors(buildingId: any) {
		this.floorWrapperService.getBuildingFloorsForAutoComplete(buildingId).subscribe(floors => {
			this.floorOption = floors;
			this.cdRef.detectChanges();
		});
	}

	floortSelectedChanges(data: any) {
		this.wardFormGroup.controls.floor_name.setValue(data.value);
		this.wardFormGroup.controls.floor_uuid.setValue(data.id);
	}

	useDepartmentApi = (pageConfig: ICommonFilters, search: string) => {
		pageConfig.q.filters = {
			parentMsoIdUlids: [this.wardFormGroup.controls.hospital_uuid.value ?? ""]
		};

		pageConfig.q.selectedIdOnTop = [];
		if (Array.isArray(pageConfig.q.selectedIdOnTop) && pageConfig.q.selectedIdOnTop.length > 0) {
			pageConfig.q.selectedIdOnTop = pageConfig.q.selectedIdOnTop;
		}
		return this.opdWrapperService.getDepartmentForAutoComplete(pageConfig);
	};

	public departmentSelectedChanges(data: any) {
		this.wardFormGroup.controls.department_name.setValue(data.value);
		this.wardFormGroup.controls.department_uuid.setValue(data.id);
		this.resetStationFlag = !this.resetStationFlag;
		this.wardFormGroup.controls.station_uuid.reset();
		this.wardFormGroup.controls.station_name.reset();
		this.station.loadDataFromServer();
	}

	nurseStationApi = (pageConfig: ICommonFilters, search: string) => {
		pageConfig.q.selectedIdOnTop = [];
		if (Array.isArray(pageConfig.q.selectedIdOnTop) && pageConfig.q.selectedIdOnTop.length > 0) {
			pageConfig.q.selectedIdOnTop = pageConfig.q.selectedIdOnTop;
		}
		pageConfig.q.filters = {
			departmentIdUlids: [this.wardFormGroup.controls.department_uuid.value ?? ""],
			facilityResourceType: this.facilityResourceType,
			stationType: this.stationType,
			status: true
		};
		return this.opdWrapperService.getAllNurseStationsForAutoComplete(pageConfig);
	};

	private getFacilityStationTypeEnum() {
		this.isEnumDataLoading = true;
		forkJoin([
			this.masterDataService.getMasterTypes(MasterDataEnum.FACILITY_RESOURCE_TYPES),
			this.masterDataService.getMasterTypes(MasterDataEnum.NURSE_STATION_TYPES)
		])
			.pipe()
			.subscribe({
				next: response => {
					this.facilityResourceType = response[0].items.find(
						value => value.label === FacilityResourceTypesEnum.NURSE_STATION
					)?.idInt as number;
					this.stationType = response[1].items.find(value => value.label === NurseStationTypeEnum.IPD)?.idInt as number;
				},
				complete: () => (this.isEnumDataLoading = false)
			});
	}

	stationSelectedChanges(data: any) {
		this.wardFormGroup.controls.station_name.setValue(data.value);
		this.wardFormGroup.controls.station_uuid.setValue(data.id);
	}

	pharmaSelectedChanges(data: any) {
		this.wardFormGroup.controls.pharmacy_outlet.setValue(data.id);
	}

	public getOutlets() {
		this.patientOrderWrapperService
			.getOutletAutoCompeleteOptions({
				page_no: 1,
				page_size: 100,
				is_active: 1,
				sort_as: "desc",
				sort_on: "updated_at"
			})
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: (res: any) => (this.phamacyOption = res?.content ?? []),
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	public getOutletsLab = () => {
		return this.patientOrderWrapperService
			.getOutletListAutoCompeleteOptions(this.pageConfigLab)
	};

	public getOutletsRadiology = () => {
		return this.patientOrderWrapperService
			.getOutletListAutoCompeleteOptions(this.pageConfigRadiology)
	};

	public getOutletsPharmacy = () => {
		return this.patientOrderWrapperService
			.getOutletListAutoCompeleteOptions(this.pageConfigPharmacy)
	};

	public onSubmitWard() {
		this.wardFormGroup.markAllAsTouched();

		if (this.wardFormGroup.invalid) {
			this.utilityService.scrollToError();
			const successMessage = this.translocoService.translate("ward_invalid_input", {}, "wardSetup");
			this.utilityService.displayErrorSnackbarWithMessage(successMessage);
			return;
		}
		let payload = WardSetupWardPayload.mapFromFormModel(this.wardFormGroup.getRawValue() as WardSetupWardFormModel);
		this.isLoading = true;
		if (!this.isEdited) {
			this.addWardItem(payload);
		} else {
			this.updateWardItem(payload);
		}
	}

	addWardItem(payload: WardSetupWardPayload) {
		this.wardSetupWrapperService
			.postWardsItem(payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: res => {
					const successMessage = this.translocoService.translate("ward_created_successfully", {}, "wardSetup");
					this.utilityService.showSnackBarCloseLabel(successMessage);
					this.close();
				},
				error: err => {
					this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
				}
			});
	}

	updateWardItem(payload: WardSetupWardPayload) {
		this.wardSetupWrapperService
			.updateWardsItemById(this.wardData.rowId, payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: res => {
					const successMessage = this.translocoService.translate("ward_update_successfully", {}, "wardSetup");
					this.utilityService.showSnackBarCloseLabel(successMessage);
					this.close();
				},
				error: err => {
					this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
				}
			});
	}
	public close() {
		this.matDialogRef.close(false);
	}
}
