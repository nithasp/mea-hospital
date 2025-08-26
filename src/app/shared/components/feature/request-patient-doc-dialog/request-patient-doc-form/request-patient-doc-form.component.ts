import { EMPTY, finalize, switchMap, tap } from "rxjs";

import { AfterViewInit, ChangeDetectorRef, Component, input, Input, OnChanges, OnInit, SimpleChanges } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { FacilityResourceTypesEnum } from "@shared/enums/facility-resource-types.enum";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { MedicalRecordRequestFromEnum } from "@shared/enums/medical-record-doc-status.enum";
import { getRadioButtonInfoFromMasterData } from "@shared/functions/form.functions";
import {
	MedicalRecordMgmtRequestForm,
	MedicalRecordMgmtRequestFormModel
} from "@shared/models/forms/medical-record-mgmt-request.form";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import { AppUserViewModel } from "@shared/models/view/app-user.view";
import { MedicalRecordViewModel } from "@shared/models/view/medical-record.view";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { DepartmentWrapperService } from "@shared/services/local-services/wrapper/department-wrapper.service";
import { HospitalWrapperService } from "@shared/services/local-services/wrapper/hospital-wrapper.service";
import { MedicalRecordManagementWrapperService } from "@shared/services/local-services/wrapper/medical-record-management-wrapper.service";
import { NurseStationWrapperService } from "@shared/services/local-services/wrapper/nurse-station-wrapper.service";
import { PatientWrapperService } from "@shared/services/local-services/wrapper/patient-wrapper.service";
import { IRadio } from "@ui/controls/input-radio/input-radio.interfaces";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { isArray } from "lodash";
import { WardSetupWrapperService } from "@shared/services/local-services/wrapper/ward-setup-wrapper.service";
import { IWardFilters } from "@shared/models/interfaces/http/IWardSetupWard";

@Component({
	selector: "app-request-patient-doc-form",
	templateUrl: "./request-patient-doc-form.component.html",
	styleUrls: ["./request-patient-doc-form.component.scss"]
})
export class RequestPatientDocFormComponent extends BaseComponent implements OnInit, AfterViewInit, OnChanges {
	@Input() patientDocRequestData: MedicalRecordViewModel | null;
	@Input() isEditMode: boolean = false;
  @Input() isDefaultOpdSelection: boolean;

	medicalRecordMgmtRequestForm: FormGroup<MedicalRecordMgmtRequestForm>;
	currentUser: AppUserViewModel = {} as AppUserViewModel;

	resetDepartmentFlag = false;
	resetStationFlag = false;
	editInstitutionFlag = false;
	editDepartmentFlag = false;
	editStationFlag = false;
	organizationId: string;
	requestReturnData: Array<IRadio> = [];

	requestReturnTypeData: { [key: string]: { medicalRecordReqFrom: number } } = {};
	isProcessing = false;
	isEditPatientName = false;
	isEditPatientId = false;

	patientIds = (pageConfig: ICommonFilters, search: string) => {
		// if (!search && !this.medicalRecordMgmtRequestForm.controls.patientIdUlid.value) {
		// 	return EMPTY;
		// }
		const selectedId = this.medicalRecordMgmtRequestForm.controls.patientIdUlid.value;
		pageConfig.q.selectedIdOnTop = selectedId ? [selectedId] : [];
		pageConfig.q.orSearches = { id: search };
		return this.patientWrapperService.getPatientAutocomplete(this.organizationId, pageConfig, ["idUlid"], ["id"]);
	};
	patientName = (pageConfig: ICommonFilters, search: string) => {
		// if (!search && !this.medicalRecordMgmtRequestForm.controls.patientIdUlid.value) {
		// 	return EMPTY;
		// }
		const selectedId = this.medicalRecordMgmtRequestForm.controls.patientIdUlid.value;
		pageConfig.q.selectedIdOnTop = selectedId ? [selectedId] : [];
		pageConfig.q.orSearches = {
			firstName: search,
			middleName: search,
			lastName: search,
			firstName_th: search,
			middleName_th: search,
			lastName_th: search,
			firstLastName: search,
			patientName: search
		};
		return this.patientWrapperService.getPatientAutocomplete(this.organizationId, pageConfig);
	};
	institution = (pageConfig: ICommonFilters, search: string) => {
    pageConfig.q.filters = {
      status: true
    }
		return this.hospitalWrapperService.getAllHospitalsForAutoComplete(pageConfig);
	};

	departments = (pageConfig: ICommonFilters, search: string) => {
		if (this.medicalRecordMgmtRequestForm.controls.institutionId.value) {
			if (pageConfig.q.filters) {
        pageConfig.q.selectedIdOnTop = Array.isArray(pageConfig.q.selectedIdOnTop) ? pageConfig.q.selectedIdOnTop : [];
				pageConfig.q.filters.parentMsoIdUlid = this.medicalRecordMgmtRequestForm.controls.institutionId
					?.value as string;
			}
			return this.departmentWrapperService.getDepartmentForAutoComplete(pageConfig);
		}
		return EMPTY;
};
public wardListApi = (filter: IWardFilters) => {
  if (this.medicalRecordMgmtRequestForm.controls.institutionId.value) {
    filter.hospital_uuid = this.medicalRecordMgmtRequestForm.controls.institutionId?.value as string;
    filter.department_uuid = this.medicalRecordMgmtRequestForm.controls.departmentId?.value as string;
    return this.wardSetupWrapperService.getAllWardForAutoComplete(filter);
  }
  return EMPTY;
};

	station = (pageConfig: ICommonFilters, search: string) => {
		if (this.medicalRecordMgmtRequestForm.controls.institutionId.value) {
			return this.autocompleteService.getMasterType(MasterDataEnum.FACILITY_RESOURCE_TYPES).pipe(
				tap(response => {
          const resourceTypeId = response.filter(value => value.value === FacilityResourceTypesEnum.NURSE_STATION)[0]
						.id;
					pageConfig.q.filters = {
				//		msoIdUlid: this.medicalRecordMgmtRequestForm.controls.institutionId.value as string,
            department:this.medicalRecordMgmtRequestForm.controls.departmentId.value as string,
            facilityResourceType: resourceTypeId as number,
						status: true
					};
				}),
        switchMap(() => {
          if (this.medicalRecordMgmtRequestForm.controls.departmentId.value) {
            return this.nurseStationWrapperService.getAllNurseStationsForAutoComplete(pageConfig).pipe(
              finalize(() => {
                this._cdr.markForCheck();
              })
            );
          }
          return EMPTY;
        })
      );
    }
    return EMPTY;
  };
  public isIpd: boolean=false;

	constructor(
		private fb: FormBuilder,
		private hospitalWrapperService: HospitalWrapperService,
		private patientWrapperService: PatientWrapperService,
		private departmentWrapperService: DepartmentWrapperService,
		private nurseStationWrapperService: NurseStationWrapperService,
		private autocompleteService: AutocompleteService,
		private medicalRecordManagementWrapperService: MedicalRecordManagementWrapperService,
		private companyWrapperService: CompanyWrapperService,
		private translocoService: TranslocoService,
		private utilityService: UtilityService,
		private authService: AuthenticationService,
    private wardSetupWrapperService: WardSetupWrapperService,
    private _cdr : ChangeDetectorRef
	) {
		super();
	}

	ngOnInit() {
		this.getCurrentUser();
		this.getCompanyDetails();
		this.initializeForm();
	}

	ngAfterViewInit() {
		this.getDocRequestFrom();
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (
			(changes["patientDocRequestData"] && !changes["patientDocRequestData"].firstChange) ||
			(changes["isEditMode"] && !changes["isEditMode"].firstChange && changes["isEditMode"].currentValue)
		) {
			this.patchMedicalRecordData();
		}
	}

	initializeForm() {
		this.medicalRecordMgmtRequestForm = this.fb.group<MedicalRecordMgmtRequestForm>(new MedicalRecordMgmtRequestForm());
	}

	patchMedicalRecordData() {
		if (this.patientDocRequestData && this.isEditMode) {
			const formData = MedicalRecordMgmtRequestFormModel.mapFromView(this.patientDocRequestData);
			this.medicalRecordMgmtRequestForm.patchValue(formData);
			this.editInstitution();
			this.editPatientId();
			this.editPatientName();
		}
	}

	getCurrentUser() {
		this.authService.currentUser$.subscribe({
			next: response => {
				this.currentUser = response;
			}
		});
	}

	getCompanyDetails() {
		this.companyWrapperService
			.getFirstCompanyDetails()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					this.organizationId = response?.idUlid;
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	institutionSelection(data: Array<AutoCompleteOption<any>> | AutoCompleteOption<any>) {
		if (data) {
			this.medicalRecordMgmtRequestForm.controls.institutionLabel.setValue(
				(data as AutoCompleteOption<any>).value as string
			);
		}
		this.resetDepartmentAndStation();
	}

	departmentSelection(data: Array<AutoCompleteOption<any>> | AutoCompleteOption<any>) {
		if (data) {
			this.medicalRecordMgmtRequestForm.controls.departmentLabel.setValue(
				(data as AutoCompleteOption<any>).value as string
			);
		}
    this.resetStation();
	}

	stationSelection(data: Array<AutoCompleteOption<any>> | AutoCompleteOption<any>) {
		if (data) {
			this.medicalRecordMgmtRequestForm.controls.stationLabel.setValue(
				(data as AutoCompleteOption<any>).value as string
			);
		}
	}

  wardSelection(data: Array<AutoCompleteOption<any>> | AutoCompleteOption<any>) {
		if (data) {
			this.medicalRecordMgmtRequestForm.controls.wardLabel.setValue(
				(data as AutoCompleteOption<any>).value as string
			);
		}
	}

	getDocRequestFrom() {
		this.autocompleteService
			.getMasterType(MasterDataEnum.MEDICAL_RECORD_DOC_REQUEST_FROM)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					this.requestReturnData = response.map(item => ({
						...getRadioButtonInfoFromMasterData(item.data),
						labelInitials: "Send Request for "
					}));
					this.setDefaultRequestType();
				}
			});
	}

	onPatientIdChange(data: AutoCompleteOption<any> | Array<AutoCompleteOption<any>>) {
    if(!isArray(data)){
		if (!data) {
			this.medicalRecordMgmtRequestForm.controls.patientIdUlid.reset();
			return;
		}
		this.medicalRecordMgmtRequestForm.controls.patientIdUlid.patchValue(data.id);
    this.editPatientName();
    }
	}

	onPatientNameChange(data: AutoCompleteOption<any> | Array<AutoCompleteOption<any>>) {
    if(!isArray(data)){
		if (!data) {
			this.medicalRecordMgmtRequestForm.controls.patientId.reset();
			return;
		}
		this.medicalRecordMgmtRequestForm.controls.patientId.patchValue(data.id);
      this.editPatientId();
    }
	}


	private generateDocRequestRadioData(medicalRecordDocRequestFrom: AutoCompleteOption<IMasterData>[]) {
		const getTypeById = (typeArray: AutoCompleteOption<IMasterData>[], targetType: string) =>
			typeArray.find(type => type.value === targetType)?.id;

		const opdId = getTypeById(medicalRecordDocRequestFrom, MedicalRecordRequestFromEnum.OPD);
		const ipdId = getTypeById(medicalRecordDocRequestFrom, MedicalRecordRequestFromEnum.IPD);

		this.requestReturnTypeData = {
			opdRequest: {
				medicalRecordReqFrom: opdId
			},
			ipdRequest: {
				medicalRecordReqFrom: ipdId
			}
		};
	}
	private setDefaultRequestType() {
		if (!this.patientDocRequestData) {
      if (this.isDefaultOpdSelection===false){
        const requestItem = this.requestReturnData.find(item => item.label === MedicalRecordRequestFromEnum.IPD)?.value;
        this.medicalRecordMgmtRequestForm.controls.requestFromId.setValue(requestItem as number);
        this.isIpd=true
      }
      else{
			const requestItem = this.requestReturnData.find(item => item.label === MedicalRecordRequestFromEnum.OPD)?.value;
			this.medicalRecordMgmtRequestForm.controls.requestFromId.setValue(requestItem as number);
		}
  }
	}

	requestReturnSelection(selectedValue: string) {
		if (selectedValue) {
			const requestItem = this.requestReturnTypeData[selectedValue];
			this.medicalRecordMgmtRequestForm.controls.requestFromId.setValue(requestItem.medicalRecordReqFrom);
		}
	}
	private resetDepartmentAndStation() {
		this.resetDepartmentFlag = !this.resetDepartmentFlag;
		this.resetStationFlag = !this.resetStationFlag;
	}
	private editPatientName() {
		this.isEditPatientName = !this.isEditPatientName;
	}
	private editPatientId() {
		this.isEditPatientId = !this.isEditPatientId;
	}
	private editInstitution() {
		this.editInstitutionFlag = !this.editInstitutionFlag;
		this.editDepartmentAndStation();
	}
	private editDepartmentAndStation() {
		this.editDepartmentFlag = !this.editDepartmentFlag;
		this.editStationFlag = !this.editStationFlag;
	}
  inputRadiochanged(selectedValue: number): void {
    this.medicalRecordMgmtRequestForm.controls.requestFromId.setValue(selectedValue);

    this.isIpd = selectedValue === this.requestReturnData.find(item => item.label === MedicalRecordRequestFromEnum.IPD)?.value;

  }
  private resetStation() {
		this.resetStationFlag = !this.resetStationFlag;
	}
}
