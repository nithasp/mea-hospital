import { finalize, map, Observable, of } from "rxjs";

import { ChangeDetectionStrategy, ChangeDetectorRef, Component, Inject, ViewChild } from "@angular/core";
import { FormGroup } from "@angular/forms";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { BaseComponent } from "@shared/components/base/base.component";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import {
	AdmissionCenterAdmitRequestForm,
	IAdmissionCenterAdmitRequestForm
} from "@shared/models/forms/admission-center-admit-request.form";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { IDepartment } from "@shared/models/interfaces/http/IDepartment";
import { IHospital } from "@shared/models/interfaces/http/IHospital";
import { INurseStation } from "@shared/models/interfaces/http/INurseStation";
import { IPatient } from "@shared/models/interfaces/http/IPatient";
import { IDoctorInfo } from "@shared/models/interfaces/http/IStaff";
import { AdmissionCenterAdmitRequestPayload } from "@shared/models/payload/admission-center-admit-request.payload";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { AdmitRequestWrapperService } from "@shared/services/local-services/wrapper/admit-request-wrapper.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { HospitalWrapperService } from "@shared/services/local-services/wrapper/hospital-wrapper.service";
import { LabBloodStockWrapperService } from "@shared/services/local-services/wrapper/lab-blood-stock-wrapper.service";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { PatientWrapperService } from "@shared/services/local-services/wrapper/patient-wrapper.service";
import { WardSetupWrapperService } from "@shared/services/local-services/wrapper/ward-setup-wrapper.service";
import { IRadio } from "@ui/controls/input-radio/input-radio.interfaces";
import { SelectComponent } from "@ui/controls/select/select.component";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { setValuetoObject } from "@shared/functions";
import { RegistrationStatusEnum } from "@shared/enums/registration-status.enum";
import { PatientStatusEnum } from "@shared/enums/patient-status.enum";
@Component({
	selector: "app-add-update-admit-request-dialog",
	templateUrl: "./add-update-admit-request-dialog.component.html",
	styleUrls: ["./add-update-admit-request-dialog.component.scss"],
	changeDetection: ChangeDetectionStrategy.OnPush
})
export class AddUpdateAdmitRequestDialogComponent extends BaseComponent {
	@ViewChild("departmentSelect") private _departmentSelect: SelectComponent;
	@ViewChild("nurseStationSelect") private _nurseStation: SelectComponent;
	@ViewChild("doctorSelect") private _doctorSelect: SelectComponent;
	@ViewChild("patientIdSelect") private _patientIdSelect: SelectComponent;
	@ViewChild("patientNameSelect") private _patientNameSelect: SelectComponent;

  public isLoading = false;

	protected admitRequestForm: FormGroup<IAdmissionCenterAdmitRequestForm> = new FormGroup(
		new AdmissionCenterAdmitRequestForm()
	);

	protected patientIdFilterApi = (pageConfig: ICommonFilters, search: string) => {
		pageConfig.q.selectedIdOnTop = [];
		pageConfig.q.orSearches = { id: search };

		if(pageConfig.q?.filters) {
			pageConfig.q.filters["status"] = true;
			pageConfig.q.filters["patient_registration_status"] = RegistrationStatusEnum.REGISTERED;
		} else {
			pageConfig.q = {
				...pageConfig.q,
				filters: {
					status: true,
					patient_registration_status: RegistrationStatusEnum.REGISTERED
				}
			}
		}

		return this._patientWrapperService
			.getPatientAutocomplete(this._organizationUuid, pageConfig, ["idUlid"], ["id"])
			.pipe(
				map(res => res.filter(_patient => _patient.data.patientStatus.label != PatientStatusEnum.DECEASED)),
				finalize(() => {
					this._cdr.markForCheck();
				})
			);
	};
	protected patientNameFilterApi = (pageConfig: ICommonFilters, search: string) => {
		pageConfig.q.selectedIdOnTop = [];
    pageConfig.q.orSearches = {
      firstName:search,
      firstName_th:search,
      lastName:search,
      lastName_th:search,
      middleName:search,
      middleName_th:search,
      firstLastName:search,
      firstLastName_th:search,
    };

		if(pageConfig.q?.filters) {
			pageConfig.q.filters["status"] = true;
			pageConfig.q.filters["patient_registration_status"] = RegistrationStatusEnum.REGISTERED;
		} else {
			pageConfig.q = {
				...pageConfig.q,
				filters: {
					status: true,
					patient_registration_status: RegistrationStatusEnum.REGISTERED
				}
			}
		}

		return this._patientWrapperService.getPatientAutocompletefullNameWithoutID(this._organizationUuid, pageConfig).pipe(
			map(res => res.filter(_patient => _patient.data.patientStatus.label != PatientStatusEnum.DECEASED)),
			finalize(() => {
				this._cdr.markForCheck();
			})
		);
	};
	protected hospitalListApi = (pageConfig: ICommonFilters, search: string) => {
		pageConfig.q.selectedIdOnTop = [];
		pageConfig.q.searches = {
			...pageConfig.q.searches,
			hospital: search
		};
    pageConfig.q.filters = {
      status: true
    }
		return this._hospitalWrapperService.getAllHospitalsForAutoComplete(pageConfig).pipe(
			finalize(() => {
				this._cdr.markForCheck();
			})
		);
	};

	protected nurseStationListApi = (pageConfig: ICommonFilters, search: string) => {
		pageConfig.q.selectedIdOnTop = [];

		pageConfig.q.filters = {
			departmentIdUlids: [this.admitRequestForm.value.departmentUuid ?? ""],
			facilityResourceType: this._data.facilityResourceType,
			status: true
		};
		return this._opdWrapperService.getAllNurseStationsForAutoComplete(pageConfig).pipe(
			finalize(() => {
				this._cdr.markForCheck();
			})
		);
	};
	protected doctorListApi = (pageConfig: ICommonFilters, search: string) => {
		pageConfig.q.selectedIdOnTop = [];

		pageConfig.q.searches = { ...pageConfig.q.searches, staffFullName: search };
		pageConfig.q.filters = { department: this.admitRequestForm.value.departmentUuid ?? "" };

		return this._opdWrapperService.getAllDoctorListForAutocomplete(this._data.organizationUuid, pageConfig).pipe(
			finalize(() => {
				this._cdr.markForCheck();
			})
		);
	};
	protected departmentListApi = (pageConfig: ICommonFilters, search: string) => {
		pageConfig.q.selectedIdOnTop = [];
		pageConfig.q.filters = { parentMsoIdUlid: this.admitRequestForm.controls.hospitalUuid.value, department: search };

		if (!this.admitRequestForm.value.hospitalUuid) return of([]);

		return this._opdWrapperService.getDepartmentForAutoComplete(pageConfig).pipe(
			finalize(() => {
				this._cdr.markForCheck();
			})
		);
	};
	protected wardListApi = (filter: ICommonFiltersV2) => {
		return this._wardSetupWrapperService
			.getAllWardForAutoComplete({
				...filter
			})
			.pipe(
				finalize(() => {
					this._cdr.markForCheck();
				})
			);
	};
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

	protected priorityType$: Observable<IRadio[]> = this._sharedWrapperService
		.getEnumType({ enum_type: EnumTypesApiEnum.SEVERITY })
		.pipe(
			map(res => {
				// TODO: The API response has unmatch UI. Only 2 items needed.
				const urgentData: IRadio[] = [
					{
						label: res[0].value as string,
						value: res[0].id,
						status: "success",
						checked: true
					},
					{
						label: res[1].value as string,
						value: res[1].id,
						status: "danger"
					}
				];

				this.admitRequestForm.controls.priorityType.setValue(res[0].id);

				return urgentData;
			})
		);

	private _organizationUuid: string;

	constructor(
		@Inject(MAT_DIALOG_DATA) private _data: IAddUpdateAdmitRequestDialogInput,
		private _matDialogRef: MatDialogRef<AddUpdateAdmitRequestDialogComponent, boolean>,
		private _cdr: ChangeDetectorRef,
		private _opdWrapperService: OpdWrapperService,
		private _hospitalWrapperService: HospitalWrapperService,
		private _utilityService: UtilityService,
		private _sharedWrapperService: SharedWrapperService,
		private _wardSetupWrapperService: WardSetupWrapperService,
		private _bloodStockWrapperService: LabBloodStockWrapperService,
		private _companyWrapperService: CompanyWrapperService,
		private _patientWrapperService: PatientWrapperService,
		private _admitRequestWrapperService: AdmitRequestWrapperService
	) {
		super();

		this._getCompanyDetails();

		if (_data.viewModelData) {
			this._initializeFormValue(_data.viewModelData.id);
		}
	}

	protected patientIdValueChanges(data?: AutoCompleteOption<IPatient>): void {
		this.admitRequestForm.controls.patientId.setValue(data?.data.id as string);
		this.admitRequestForm.controls.patientName.setValue(data?.data.fullName as string);
		this.admitRequestForm.controls.patientNameUuid.setValue(data?.id as string);
		this.admitRequestForm.controls.employeeId.setValue(data?.data.employeeId ?? null);

		this._patientNameSelect.pageConfig.page = this._patientIdSelect.pageConfig.page;
		this._patientNameSelect.displayedOptions = this._patientIdSelect.displayedOptions.map(element => {
			return {
				id: element.id,
				value: element.data.fullName,
				data: element.data
			};
		});
	}

	protected onPatientIdInitialValueSet(data?: AutoCompleteOption<IPatient>): void {
		this.admitRequestForm.controls.patientId.setValue(data?.data.id as string);
		this.admitRequestForm.controls.patientName.setValue(data?.data.fullName as string);
		this.admitRequestForm.controls.patientNameUuid.setValue(data?.id as string);
		this.admitRequestForm.controls.employeeId.setValue(data?.data.employeeId ?? null);

		this._patientNameSelect.pageConfig.page = this._patientIdSelect.pageConfig.page;
		this._patientNameSelect.displayedOptions = this._patientIdSelect.displayedOptions.map(element => {
			return {
				id: element.id,
				value: element.data.fullName,
				data: element.data
			};
		});
	}

	protected patientNameValueChanges(data?: AutoCompleteOption<IPatient>): void {
		this.admitRequestForm.controls.patientId.setValue(data?.data.id as string);
		this.admitRequestForm.controls.patientUuid.setValue(data?.id as string);
		this.admitRequestForm.controls.patientName.setValue(data?.data.fullName as string);
		this.admitRequestForm.controls.employeeId.setValue(data?.data.employeeId ?? null);

		this._patientIdSelect.pageConfig.page = this._patientNameSelect.pageConfig.page;
		this._patientIdSelect.displayedOptions = this._patientNameSelect.displayedOptions.map(element => {
			return {
				id: element.id,
				value: element.data.id,
				data: element.data
			};
		});
	}

	protected onPatientNameInitialValueSet(data?: AutoCompleteOption<IPatient>): void {
		this.admitRequestForm.controls.patientId.setValue(data?.data.id as string);
		this.admitRequestForm.controls.patientUuid.setValue(data?.id as string);
		this.admitRequestForm.controls.patientName.setValue(data?.data.fullName as string);
		this.admitRequestForm.controls.employeeId.setValue(data?.data.employeeId ?? null);

		this._patientIdSelect.pageConfig.page = this._patientNameSelect.pageConfig.page;
		this._patientIdSelect.displayedOptions = this._patientNameSelect.displayedOptions.map(element => {
			return {
				id: element.id,
				value: element.data.id,
				data: element.data
			};
		});
	}

	protected hospitalSelectionChanges(data?: AutoCompleteOption<IHospital>): void {
		this.admitRequestForm.controls.hospitalName.setValue(data?.value as string);
		this.admitRequestForm.controls.departmentUuid.reset();
		this.admitRequestForm.controls.departmentName.reset();
		this.admitRequestForm.controls.nurseUuid.reset();
		this.admitRequestForm.controls.nurseName.reset();
		this.admitRequestForm.controls.doctorUuid.reset();
		this.admitRequestForm.controls.doctorName.reset();

		this._departmentSelect.loadDataFromServer();
		this._nurseStation.loadDataFromServer();
		this._doctorSelect.loadDataFromServer();
	}

	protected onHospitalInitialValueSet(data?: AutoCompleteOption<IHospital>): void {
		this.admitRequestForm.controls.hospitalName.setValue(data?.value as string);
		this._departmentSelect.loadDataFromServer();
	}

	protected departmentSelectionChanges(data?: AutoCompleteOption<IDepartment>): void {
		this.admitRequestForm.controls.departmentName.setValue(data?.value as string);
		this.admitRequestForm.controls.nurseUuid.reset();
		this.admitRequestForm.controls.nurseName.reset();
		this.admitRequestForm.controls.doctorUuid.reset();
		this.admitRequestForm.controls.doctorName.reset();

		this._nurseStation.loadDataFromServer();
		this._doctorSelect.loadDataFromServer();
	}

	protected onDepartmentInitialValueSet(data?: AutoCompleteOption<IDepartment>): void {
		this.admitRequestForm.controls.departmentName.setValue(data?.value as string);

		this._nurseStation.loadDataFromServer();
		this._doctorSelect.loadDataFromServer();
	}

	protected nurseStationSelectionChanges(data?: AutoCompleteOption<INurseStation>): void {
		this.admitRequestForm.controls.nurseName.setValue(data?.value as string);
	}

	protected onNurseStationInitialValueSet(data?: AutoCompleteOption<INurseStation>): void {
		this.admitRequestForm.controls.nurseName.setValue(data?.value as string);
	}

	protected doctorSelectionChanges(data?: AutoCompleteOption<IDoctorInfo>): void {
		this.admitRequestForm.controls.doctorName.setValue(data?.value as string);
	}

	protected onDoctorInitialValueSet(data?: AutoCompleteOption<IDoctorInfo>): void {
		this.admitRequestForm.controls.doctorName.setValue(data?.value as string);
	}

	protected confirmSave() {
		if (this.admitRequestForm.invalid) {
			this.admitRequestForm.markAllAsTouched();
		}
    this.isLoading = true;

		if (this._data.viewModelData) {
			this._admitRequestWrapperService
				.updateAdmitRequest(
					this._data.viewModelData.id,
					AdmissionCenterAdmitRequestPayload.mapFromFormModel(this.admitRequestForm.value)
				)
				.pipe(
          this.pickFirstOrUntil(),
          finalize(() => (this.isLoading = false))
        )
				.subscribe({
					next: res => {
						this._utilityService.showSnackBarCloseLabel("Admit Request Updated Successfully");
						this._matDialogRef.close(true);
					},
					error: err => this._utilityService.displayErrorSnackbarWithMessage(err.error.data)
				});
		} else {
			this._admitRequestWrapperService
				.addAdmitRequest(AdmissionCenterAdmitRequestPayload.mapFromFormModel(this.admitRequestForm.value))
        .pipe(
          this.pickFirstOrUntil(),
          finalize(() => (this.isLoading = false))
        )
				.subscribe({
					next: res => {
						this._utilityService.showSnackBarCloseLabel("Admit Request Added Successfully");
						this._matDialogRef.close(true);
					},
					error: err => this._utilityService.displayErrorSnackbarWithMessage(err.error.data)
				});
		}
	}

	protected close() {
		this._matDialogRef.close(undefined);
	}

	private _getCompanyDetails(): void {
		this._companyWrapperService
			.getFirstCompanyDetails()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: data => {
					if (!data.idUlid) return;
					this._organizationUuid = data.idUlid;
				},
				error: err => this._utilityService.displayErrorSnackbar(err)
			});
	}

	private _initializeFormValue(id: number): void {
		this._admitRequestWrapperService
			.getAdmitRequestById(id)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: res => {
					this.admitRequestForm = new FormGroup(AdmissionCenterAdmitRequestForm.mapFromViewModel(res));
				},
				error: err => {
					this._utilityService.displayErrorSnackbarWithMessage(err.error.data);
				}
			});
	}
}

export interface IAddUpdateAdmitRequestDialogInput {
	facilityResourceType: number;
	organizationUuid: string;
	viewModelData: any | undefined;
}
