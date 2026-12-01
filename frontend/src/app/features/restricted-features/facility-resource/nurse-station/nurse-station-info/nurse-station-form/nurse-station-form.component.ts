import { EMPTY, forkJoin, Observable } from "rxjs";
import { finalize, map, mergeAll } from "rxjs/operators";

import { Component, Input, OnInit } from "@angular/core";
import { FormArray, FormBuilder, FormControl, FormGroup, Validators } from "@angular/forms";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { FacilityResourceTypesEnum } from "@shared/enums/facility-resource-types.enum";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { NurseStationTypeEnum, NurseSubStationTypeEnum } from "@shared/enums/nurse-station-type.enum";
import { NurseStationForm, NurseStationFormModel } from "@shared/models/forms/nurse-station.form";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { FormService } from "@shared/services/global-services/base/form.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { BuildingWrapperService } from "@shared/services/local-services/wrapper/building-wrapper.service";
import { DepartmentWrapperService } from "@shared/services/local-services/wrapper/department-wrapper.service";
import { EquipmentWrapperService } from "@shared/services/local-services/wrapper/equipment-wrapper.service";
import { FloorWrapperService } from "@shared/services/local-services/wrapper/floor-wrapper.service";
import { HospitalRoomWrapperService } from "@shared/services/local-services/wrapper/hospital-room-wrapper.service";
import { NurseStationWrapperService } from "@shared/services/local-services/wrapper/nurse-station-wrapper.service";
import { IRadio } from "@ui/controls/input-radio/input-radio.interfaces";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

@Component({
	selector: "app-nurse-station-form",
	templateUrl: "./nurse-station-form.component.html",
	styleUrls: ["./nurse-station-form.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "facilityResource" }]
})
export class NurseStationFormComponent extends BaseComponent implements OnInit {
	@Input() nurseStationIdUlid: string | null;
	@Input() isEditMode: boolean = false;

	isLoading = false;

	nurseStationFormGroup: FormGroup<NurseStationForm>;
	nurseStationTypeEnum = NurseStationTypeEnum;

	nurseSubStationTypeEnum = NurseSubStationTypeEnum;

	departmentResetFlag: boolean = false;
	buildingResetFlag: boolean = false;
	floorResetFlag: boolean = false;
	preferStationResetFlag: boolean = false;
	buildings = (pageConfig: ICommonFilters, search: string) => {
		if (this.nurseStationFormGroup.controls.institutionId.value) {
			if (pageConfig.q.filters) {
				pageConfig.q.filters.parentMsoIdUlid = this.nurseStationFormGroup.controls.institutionId?.value as string;
			}
			return this.buildingWrapperService.getBuildingsForAutoComplete(
				this.nurseStationFormGroup.controls.institutionId.value as string,
				pageConfig
			);
		} else {
			return EMPTY;
		}
	};
	floors = (pageConfig: ICommonFilters, search: string) => {
		if (this.nurseStationFormGroup.controls.buildingId.value) {
			return this.floorWrapperService.getBuildingFloorsForAutoComplete(
				this.nurseStationFormGroup.controls.buildingId.value as string,
				pageConfig
			);
		} else {
			return EMPTY;
		}
	};
	departments = (pageConfig: ICommonFilters, search: string) => {
		pageConfig.q.selectedIdOnTop = [];
		if (this.nurseStationFormGroup.controls.institutionId.value) {
			if (pageConfig.q.filters) {
				pageConfig.q.filters.parentMsoIdUlid = this.nurseStationFormGroup.controls.institutionId?.value as string;
			}
			return this.departmentWrapperService.getDepartmentForAutoComplete(pageConfig);
		} else {
			return EMPTY;
		}
	};
	stationType = (pageConfig: ICommonFilters, search: string) => {
		return this.autocompleteService.getMasterType(MasterDataEnum.NURSE_STATION_TYPES);
	};
	supportType = (pageConfig: ICommonFilters, search: string) => {
		return this.autocompleteService.getMasterType(MasterDataEnum.SUB_STATION_TYPES);
	};
	assignRoom = (pageConfig: ICommonFilters, search: string) => {
		pageConfig.q.filters = { ...pageConfig.q.filters, status: true };
		return this.hospitalRoomWrapperService.getAllHospitalRoomsForAutoComplete(pageConfig);
	};
	assignEquipment = (pageConfig: ICommonFilters, search: string) => {
		return this.masterDataService
			.getMasterTypes(MasterDataEnum.FACILITY_RESOURCE_TYPES)
			.pipe(
				this.pickFirstOrUntil(),
				map(response => {
					const type = response.items.filter(value => value.label === FacilityResourceTypesEnum.EQUIPMENT)[0].idInt;
					pageConfig.q.filters = { ...pageConfig.q.filters, facilityResourceType: type, status: true };

					if (pageConfig.q.selectedIdOnTop && !Array.isArray(pageConfig.q.selectedIdOnTop)) {
						pageConfig.q.selectedIdOnTop = [pageConfig.q.selectedIdOnTop];
					}

					if (!pageConfig.q.selectedIdOnTop) pageConfig.q.selectedIdOnTop = [];

					return this.equipmentWrapperService.getEquipmentAutoComplete(pageConfig);
				})
			)
			.pipe(mergeAll());
	};
	preferPharmacyOutlet = (pageConfig: ICommonFilters, search: string) => {
		if (this.nurseStationFormGroup.controls.institutionId.value) {
			if (pageConfig.q.filters) {
				pageConfig.q.filters.msoIdUlid = this.nurseStationFormGroup.controls.institutionId.value as string;
			}
			return this.getPreferredStations(pageConfig, NurseSubStationTypeEnum.PHARMACY);
		} else {
			return EMPTY;
		}
	};
	preferLaboratoryStation = (pageConfig: ICommonFilters, search: string) => {
		if (this.nurseStationFormGroup.controls.institutionId.value) {
			if (pageConfig.q.filters) {
				pageConfig.q.filters.msoIdUlid = this.nurseStationFormGroup.controls.institutionId.value as string;
			}
			return this.getPreferredStations(pageConfig, NurseSubStationTypeEnum.LAB);
		} else {
			return EMPTY;
		}
	};
	preferRadiologyStation = (pageConfig: ICommonFilters, search: string) => {
		if (this.nurseStationFormGroup.controls.institutionId.value) {
			if (pageConfig.q.filters) {
				pageConfig.q.filters.msoIdUlid = this.nurseStationFormGroup.controls.institutionId.value as string;
			}
			return this.getPreferredStations(pageConfig, NurseSubStationTypeEnum.X_RAY);
		} else {
			return EMPTY;
		}
	};

	getPreferredStations = (
		pageConfig: ICommonFilters,
		subStationString: string
	): Observable<AutoCompleteOption<any>[]> => {
		return forkJoin([
			this.masterDataService.getMasterTypes(MasterDataEnum.FACILITY_RESOURCE_TYPES),
			this.masterDataService.getMasterTypes(MasterDataEnum.SUB_STATION_TYPES),
			this.masterDataService.getMasterTypes(MasterDataEnum.NURSE_STATION_TYPES)
		])
			.pipe(
				this.pickFirstOrUntil(),
				map(([facilityResourceType, subStationType, stationType]) => {
					const facilityResourceTypeId = facilityResourceType.items.filter(
						value => value.label === FacilityResourceTypesEnum.NURSE_STATION
					)[0].idInt;
					const stationTypeId = stationType.items.filter(value => value.label === NurseStationTypeEnum.SUPPORT)[0]
						.idInt;
					const subStationTypeId = subStationType.items.filter(value => value.label === subStationString)[0].idInt;
					pageConfig.q.selectedIdOnTop = [];
					pageConfig.q.filters = {
						...pageConfig.q.filters,
						facilityResourceType: facilityResourceTypeId,
						stationType: stationTypeId,
						subStationType: [subStationTypeId],
						status: true
					};
					return this.nurseStationWrapperService.getNurseStationAutoComplete(pageConfig);
				})
			)
			.pipe(mergeAll());
	};
	subStockRadioConfig: Array<IRadio> = [
		{ value: true, label: this.translocoService.translate("Yes", {}, "facilityResource") },
		{ value: false, label: this.translocoService.translate("No", {}, "facilityResource") }
	];

	nuresStationData: any;

	constructor(
		private fb: FormBuilder,
		private nurseStationWrapperService: NurseStationWrapperService,
		private translocoService: TranslocoService,
		private utilityService: UtilityService,
		private buildingWrapperService: BuildingWrapperService,
		private departmentWrapperService: DepartmentWrapperService,
		private autocompleteService: AutocompleteService,
		private masterDataService: MasterDataService,
		private equipmentWrapperService: EquipmentWrapperService,
		private floorWrapperService: FloorWrapperService,
		private hospitalRoomWrapperService: HospitalRoomWrapperService,
		private formService: FormService
	) {
		super();
	}

	ngOnInit(): void {
		this.initializeForm();
		if (this.nurseStationIdUlid) {
			this.loadAndPatch();
		}
	}

	initializeForm() {
		this.nurseStationFormGroup = this.fb.group<NurseStationForm>(new NurseStationForm());
	}

	onNurseStationTypeChange($event: Array<AutoCompleteOption<any>> | AutoCompleteOption<any>) {
		const nurseStationType = $event as AutoCompleteOption<any>;
		this.nurseStationFormGroup.controls.stationTypeLabel.patchValue(nurseStationType?.value as string);
		this.setValidatorsOnSubStation(nurseStationType?.value as string);
		this.nurseStationFormGroup.controls.preferPharmacyOutletId.reset();
		this.nurseStationFormGroup.controls.preferLaboratoryStationId.reset();
		this.nurseStationFormGroup.controls.preferRadiologyStationId.reset();
	}

	private setValidatorsOnSubStation(nurseStationType: string) {
		this.nurseStationFormGroup.controls.subStationTypeId.setValidators(
			nurseStationType === this.nurseStationTypeEnum.SUPPORT ? [Validators.required] : null
		);
		this.nurseStationFormGroup.controls.subStationTypeId.updateValueAndValidity();
	}

	loadAndPatch() {
		this.isLoading = true;
		this.nurseStationWrapperService
			.getNurseStation(this.nurseStationIdUlid as string)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.nuresStationData = response;
					const nurseStationFormModel = NurseStationFormModel.mapFromViewModel(response);
					this.nurseStationFormGroup.patchValue(nurseStationFormModel);
					const queueCounterFormArray = new FormArray(
						nurseStationFormModel.queue_counter_list.map(
							item =>
								new FormGroup({
									idUlid: new FormControl(item.idUlid),
									servicePointNameEng: new FormControl(item.servicePointNameEng),
									servicePointNameThai: new FormControl(item.servicePointNameThai),
									organizationId_Ulid: new FormControl(item.organizationId_Ulid)
								})
						)
					);
					this.nurseStationFormGroup.setControl("queue_counter_list", queueCounterFormArray);

					this.setValidatorsOnSubStation(this.nurseStationFormGroup.controls.stationTypeLabel.value as string);
					this.formService.setInitialFormValue(this.nurseStationFormGroup.value);
					this.disableFormControlsOnEdit();
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	onInstitutionChange() {
		this.resetBuildingFlag();
		this.resetDepartmentFlag();
		this.resetPreferStationFlag();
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

	private resetPreferStationFlag() {
		this.preferStationResetFlag = !this.preferStationResetFlag;
	}

	setBuilding(building: Array<AutoCompleteOption<any>> | AutoCompleteOption<any>) {
		this.resetFloorFlag();
	}

	private disableFormControlsOnEdit() {
		this.nurseStationFormGroup.controls.parentMsoTypeId.disable();
		this.nurseStationFormGroup.controls.institutionId.disable();
		this.nurseStationFormGroup.controls.buildingId.disable();
		this.nurseStationFormGroup.controls.floorId.disable();
		this.nurseStationFormGroup.controls.departmentId.disable();
		this.nurseStationFormGroup.controls.stationSubStock.disable();
	}
}
