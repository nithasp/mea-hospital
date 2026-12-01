import { ChangeDetectionStrategy, ChangeDetectorRef, Component, Inject, OnInit, ViewChild } from "@angular/core";
import { FormGroup } from "@angular/forms";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { BaseComponent } from "@shared/components/base/base.component";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import {
	IWardSetupInPatientRoomForm,
	WardSetupInPatientRoomForm
} from "@shared/models/forms/ward-setup-in-patient-room.form";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { IHospital } from "@shared/models/interfaces/http/IHospital";
import { INurseStation } from "@shared/models/interfaces/http/INurseStation";
import { IWardSetupWard } from "@shared/models/interfaces/http/IWardSetupWard";
import { WardSetupInPatientRoomPayload } from "@shared/models/payload/ward-setup-in-patient-room.payload";
import { IWardSetupInPatientRoomViewModel } from "@shared/models/view/ward-setup-in-patient-room.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { HospitalWrapperService } from "@shared/services/local-services/wrapper/hospital-wrapper.service";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { WardSetupWrapperService } from "@shared/services/local-services/wrapper/ward-setup-wrapper.service";
import { SelectComponent } from "@ui/controls/select/select.component";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { finalize, of } from "rxjs";

@Component({
	selector: "app-add-in-patient-room",
	templateUrl: "./add-in-patient-room.component.html",
	styleUrls: ["./add-in-patient-room.component.scss"],
	changeDetection: ChangeDetectionStrategy.OnPush
})
export class AddInPatientRoomComponent extends BaseComponent {
	// @ViewChild("hospital") private _hospital: SelectComponent;
	@ViewChild("department") private _department: SelectComponent;
	// @ViewChild("nurseStation") private _nurseStation: SelectComponent;
	@ViewChild("ward") private _ward: SelectComponent;

	protected buildingOption: AutoCompleteOption<any>[] = [];
	protected floorOption: AutoCompleteOption<any>[] = [];
	protected nurseOption: AutoCompleteOption<any>[] = [];
	// protected roomTypeOption: AutoCompleteOption<any>[] = [];

	protected hospitalListApi = (pageConfig: ICommonFilters, search: string) => {
		pageConfig.q.selectedIdOnTop = [];
    pageConfig.q.filters = {
      status: true
    }
		return this._hospitalWrapperService.getAllHospitalsForAutoComplete(pageConfig).pipe(
			finalize(() => {
				this._cdr.markForCheck();
			})
		);
	};
	// protected nurseStationListApi = (pageConfig: ICommonFilters, search: string) => {
	// 	pageConfig.q.selectedIdOnTop = [];

	// 	pageConfig.q.filters = {
	// 		departmentIdUlids: [this.wardSetupInPatientRoomForm.value.departmentUuid ?? ""],
	// 		facilityResourceType: this._data.enumData.facilityResourceType,
	// 		stationType: this._data.enumData.stationType,
	// 		status: true
	// 	};

	// 	if (!this.wardSetupInPatientRoomForm.value.wardId) return of([]);

	// 	return this._opdWrapperService.getAllNurseStationsForAutoComplete(pageConfig).pipe(
	// 		finalize(() => {
	// 			this._cdr.markForCheck();
	// 		})
	// 	);
	// };
	protected departmentListApi = (pageConfig: ICommonFilters, search: string) => {
		pageConfig.q.selectedIdOnTop = [];
		pageConfig.q.filters = { parentMsoIdUlid: this.wardSetupInPatientRoomForm.controls.hospitalUuid.value };

		if (!this.wardSetupInPatientRoomForm.value.hospitalUuid) return of([]);

		return this._opdWrapperService.getDepartmentForAutoComplete(pageConfig).pipe(
			finalize(() => {
				this._cdr.markForCheck();
			})
		);
	};
	// protected roomTypeListApi = (pageConfig: ICommonFilters, search: string) => {
	// 	return this._sharedWrapperService.getEnumType({ enum_type: EnumTypesApiEnum.ROOM_TYPE }).pipe(
	// 		finalize(() => {
	// 			this._cdr.markForCheck();
	// 		})
	// 	);
	// };
  protected roomTypeListApi = (filter: ICommonFiltersV2) => {
		return this._sharedWrapperService
			.getRoomType({
				...filter,
        is_active: 1
			})
			.pipe(
				finalize(() => {
					this._cdr.markForCheck();
				})
			);
	};
	protected wardListApi = (filter: ICommonFiltersV2) => {
		if (!this.wardSetupInPatientRoomForm.value.departmentUuid) return of([]);

		return this._wardSetupWrapperService
			.getAllWardForAutoComplete({
				...filter,
				hospital_uuid: this.wardSetupInPatientRoomForm.value.hospitalUuid ?? undefined,
				department_uuid: this.wardSetupInPatientRoomForm.value.departmentUuid ?? undefined
			})
			.pipe(
				finalize(() => {
					this._cdr.markForCheck();
				})
			);
	};

	protected wardSetupInPatientRoomForm: FormGroup<IWardSetupInPatientRoomForm>;

	constructor(
		@Inject(MAT_DIALOG_DATA) private _data: IAddInPatientRoomInput,
		private _matDialogRef: MatDialogRef<AddInPatientRoomComponent, boolean>,
		private _cdr: ChangeDetectorRef,
		private _opdWrapperService: OpdWrapperService,
		private _hospitalWrapperService: HospitalWrapperService,
		private _wardSetupWrapperService: WardSetupWrapperService,
		private _utilityService: UtilityService,
		private _sharedWrapperService: SharedWrapperService
	) {
		super();

		if (_data.viewModelData) {
			this._initializeFormValue(_data.viewModelData.id);
		} else {
			this.wardSetupInPatientRoomForm = new FormGroup(new WardSetupInPatientRoomForm());
		}
	}

	protected hospitalSelectionChanges(data?: AutoCompleteOption<IHospital>): void {
		this.wardSetupInPatientRoomForm.controls.departmentUuid.reset();
		this.wardSetupInPatientRoomForm.controls.nurseUuid.reset();
		this.wardSetupInPatientRoomForm.controls.wardId.reset();
		this.wardSetupInPatientRoomForm.controls.wardName.reset();
		this.wardSetupInPatientRoomForm.controls.buildingUuid.reset();
		this.wardSetupInPatientRoomForm.controls.floorUuid.reset();
		this.wardSetupInPatientRoomForm.controls.nurseUuid.reset();

		this._department.loadDataFromServer();
		this._ward.loadDataFromServerV2();
	}

	protected onHospitalInitialValueSet(data?: AutoCompleteOption<IHospital>): void {
		this._department.loadDataFromServer();
	}

	protected departmentSelectionChanges(data?: AutoCompleteOption<INurseStation>): void {
		this.wardSetupInPatientRoomForm.controls.nurseUuid.reset();
		this.wardSetupInPatientRoomForm.controls.wardId.reset();
		this.wardSetupInPatientRoomForm.controls.wardName.reset();
		this.wardSetupInPatientRoomForm.controls.buildingUuid.reset();
		this.wardSetupInPatientRoomForm.controls.floorUuid.reset();
		this.wardSetupInPatientRoomForm.controls.nurseUuid.reset();
		this.wardSetupInPatientRoomForm.controls.roomTypeId.reset();

		this.buildingOption = [];
		this.floorOption = [];
		this.nurseOption = [];
		// this.roomTypeOption = [];

		this._ward.loadDataFromServerV2();
	}

	protected onDepartmentInitialValueSet(data?: AutoCompleteOption<INurseStation>): void {
		this._ward.loadDataFromServerV2();
	}

	protected wardSelectionChanges(data?: AutoCompleteOption<IWardSetupWard>): void {
		this.wardSetupInPatientRoomForm.controls.wardName.setValue(data?.id as string);
		this.wardSetupInPatientRoomForm.controls.buildingUuid.setValue(data?.data.building_uuid as string);
		this.wardSetupInPatientRoomForm.controls.floorUuid.setValue(data?.data.floor_uuid as string);
		this.wardSetupInPatientRoomForm.controls.nurseUuid.setValue(data?.data.station_uuid as string);

		this.buildingOption = [
			{
				id: data?.data.building_uuid,
				value: data?.data.building_name ?? "",
				data: data?.data.building_name
			}
		];
		this.floorOption = [
			{
				id: data?.data.floor_uuid,
				value: data?.data.floor_name ?? "",
				data: data?.data.floor_uuid
			}
		];
		this.nurseOption = [
			{
				id: data?.data.station_uuid,
				value: data?.data.station_name ?? "",
				data: data?.data.station_uuid
			}
		];
		// this.roomTypeOption =
		// 	data?.data.room_type_list?.map(element => {
		// 		return {
		// 			id: element.id,
		// 			value: element.name,
		// 			data: element
		// 		};
		// 	}) ?? [];
	}

	protected onWardInitialValueSet(data?: AutoCompleteOption<IWardSetupWard>): void {
		this.wardSetupInPatientRoomForm.controls.wardName.setValue(data?.id as string);
		this.wardSetupInPatientRoomForm.controls.buildingUuid.setValue(data?.data.building_uuid as string);
		this.wardSetupInPatientRoomForm.controls.floorUuid.setValue(data?.data.floor_uuid as string);
		this.wardSetupInPatientRoomForm.controls.nurseUuid.setValue(data?.data.station_uuid as string);

		this.buildingOption = [
			{
				id: data?.data.building_uuid,
				value: data?.data.building_name ?? "",
				data: data?.data.building_uuid
			}
		];
		this.floorOption = [
			{
				id: data?.data.floor_uuid,
				value: data?.data.floor_name ?? "",
				data: data?.data.floor_uuid
			}
		];
		this.nurseOption = [
			{
				id: data?.data.station_uuid,
				value: data?.data.station_name ?? "",
				data: data?.data.station_uuid
			}
		];
		// this.roomTypeOption =
		// 	data?.data.room_type_list?.map(element => {
		// 		return {
		// 			id: element.id,
		// 			value: element.name,
		// 			data: element
		// 		};
		// 	}) ?? [];
	}

	protected confirmSave() {
		if (this.wardSetupInPatientRoomForm.invalid) {
			this.wardSetupInPatientRoomForm.markAllAsTouched();
		}
		if (this._data.viewModelData) {
			this._wardSetupWrapperService
				.updateInPatientRoom(
					this._data.viewModelData.id,
					WardSetupInPatientRoomPayload.mapFromFormModel(this.wardSetupInPatientRoomForm.value)
				)
				.pipe(this.pickFirstOrUntil())
				.subscribe({
					next: res => {
						this._utilityService.showSnackBarCloseLabel("In Patient Room Updated Successfully");
						this._matDialogRef.close(true);
					},
					error: err => this._utilityService.displayErrorSnackbarWithMessage(err.error.data)
				});
		} else {
			this._wardSetupWrapperService
				.addInPatientRoom(WardSetupInPatientRoomPayload.mapFromFormModel(this.wardSetupInPatientRoomForm.value))
				.pipe(this.pickFirstOrUntil())
				.subscribe({
					next: res => {
						this._utilityService.showSnackBarCloseLabel("In Patient Room Added Successfully");
						this._matDialogRef.close(true);
					},
					error: err => this._utilityService.displayErrorSnackbarWithMessage(err.error.data)
				});
		}
	}

	protected close() {
		this._matDialogRef.close(undefined);
	}

	private _initializeFormValue(id: number): void {
		this._wardSetupWrapperService
			.getInPatientRoomById(id)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: res => {
					this.wardSetupInPatientRoomForm = new FormGroup(WardSetupInPatientRoomForm.mapFromViewModel(res));

					this.buildingOption = [
						{
							id: res.buildingUuid,
							value: res.building ?? "",
							data: res.buildingUuid
						}
					];
					this.floorOption = [
						{
							id: res.floorUuid,
							value: res.floor ?? "",
							data: res.floorUuid
						}
					];
					this.nurseOption = [
						{
							id: res.nurseStationUuid,
							value: res.nurseStation ?? "",
							data: res.nurseStationUuid
						}
					];

					this._cdr.markForCheck();
				},
				error: err => {
					this._utilityService.displayErrorSnackbarWithMessage(err.error.data);
				}
			});
	}
}

export interface IAddInPatientRoomInput {
	enumData: {
		facilityResourceType: number;
		stationType: number;
	};
	viewModelData: IWardSetupInPatientRoomViewModel | undefined;
}
