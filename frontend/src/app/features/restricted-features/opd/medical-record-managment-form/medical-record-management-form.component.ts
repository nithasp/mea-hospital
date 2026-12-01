import { EMPTY, forkJoin, switchMap, tap } from "rxjs";
import { finalize } from "rxjs/operators";

import { AfterViewInit, ChangeDetectorRef, Component, OnInit } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { FacilityResourceTypesEnum } from "@shared/enums/facility-resource-types.enum";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { MedicalRecordRequestFromEnum } from "@shared/enums/medical-record-doc-status.enum";
import {
	MedicalRecordMgmtRequestForm,
	MedicalRecordMgmtRequestFormModel
} from "@shared/models/forms/medical-record-mgmt-request.form";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import { MedicalRecordMgmtRequestPayload } from "@shared/models/payload/medical-record.payload";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { DepartmentWrapperService } from "@shared/services/local-services/wrapper/department-wrapper.service";
import { HospitalWrapperService } from "@shared/services/local-services/wrapper/hospital-wrapper.service";
import { MedicalRecordManagementWrapperService } from "@shared/services/local-services/wrapper/medical-record-management-wrapper.service";
import { NurseStationWrapperService } from "@shared/services/local-services/wrapper/nurse-station-wrapper.service";
import { PatientWrapperService } from "@shared/services/local-services/wrapper/patient-wrapper.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

@Component({
	selector: "app-medical-record-management-form",
	templateUrl: "./medical-record-management-form.component.html",
	styleUrls: ["./medical-record-management-form.component.scss"]
})
export class MedicalRecordManagementFormComponent extends BaseComponent implements AfterViewInit, OnInit {
	medicalRecordMgmtRequestForm: FormGroup<MedicalRecordMgmtRequestForm>;
	patientDocRequestData: any;

	resetDepartmentFlag = false;
	resetStationFlag = false;
	requestReturnData = [
		{
			value: "opdRequest",
			label: "Send Request for OPD",
			checked: true
		},
		{
			value: "opdReturn",
			label: "Send Return for OPD",
			checked: false
		},
		{
			value: "ipdRequest",
			label: "Send Request for IPD",
			checked: false
		},
		{
			value: "ipdReturn",
			label: "Send Return for IPD",
			checked: false
		}
	];

	requestReturnTypeData: { [key: string]: { medicalRecordReqType: number; medicalRecordReqFrom: number } } = {};
	organizationId: string;
	isProcessing = false;

	constructor(
		private medicalRecordManagementWrapperService: MedicalRecordManagementWrapperService,
		private companyWrapperService: CompanyWrapperService,
		private changeDetectorRef: ChangeDetectorRef,
		private translocoService: TranslocoService,
		private utilityService: UtilityService,
		private fb: FormBuilder,
		private departmentWrapperService: DepartmentWrapperService,
		private hospitalWrapperService: HospitalWrapperService,
		private patientWrapperService: PatientWrapperService,
		private nurseStationWrapperService: NurseStationWrapperService,
		private autocompleteService: AutocompleteService
	) {
		super();
	}

	patientIds = (pageConfig: ICommonFilters, search: string) => {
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
				pageConfig.q.filters.parentMsoIdUlid = this.medicalRecordMgmtRequestForm.controls.institutionId
					?.value as string;
			}
			return this.departmentWrapperService.getDepartmentForAutoComplete(pageConfig);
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
						msoIdUlid: this.medicalRecordMgmtRequestForm.controls.institutionId.value as string,
						facilityResourceType: resourceTypeId as number,
						status: true
					};
				}),
				switchMap(response => {
					return this.nurseStationWrapperService.getAllNurseStationsForAutoComplete(pageConfig);
				})
			);
		}
		return EMPTY;
	};

	ngOnInit() {
		this.getCompanyDetails();
		this.initilizeForm();
	}

	initilizeForm() {
		this.medicalRecordMgmtRequestForm = this.fb.group<MedicalRecordMgmtRequestForm>(new MedicalRecordMgmtRequestForm());
	}

	ngAfterViewInit() {
		this.getDocRequestTypeAndFrom();
	}

	getDocRequestTypeAndFrom() {
		const requestType$ = this.autocompleteService.getMasterType(MasterDataEnum.MEDICAL_RECORD_DOC_REQUEST_TYPE);
		const requestFrom$ = this.autocompleteService.getMasterType(MasterDataEnum.MEDICAL_RECORD_DOC_REQUEST_FROM);

		forkJoin([requestType$, requestFrom$])
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: ([medicalRecordDocRequestType, medicalRecordDocRequestFrom]) => {
					this.generateDocRequestRadioData(medicalRecordDocRequestType, medicalRecordDocRequestFrom);
					this.setDefaultRequestType();
				}
			});
	}

	addRequest() {
		this.medicalRecordMgmtRequestForm.markAllAsTouched();
		if (this.medicalRecordMgmtRequestForm.invalid) {
			return;
		}
		this.isProcessing = true;
		const formData = this.medicalRecordMgmtRequestForm.value as MedicalRecordMgmtRequestFormModel;

		let payload = MedicalRecordMgmtRequestPayload.mapFromFormModel(formData);
		payload = { ...payload, orgIdUlid: this.organizationId };
		this.medicalRecordManagementWrapperService
			.addMedicalRecordRequest(payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					this.isProcessing = false;
					this.changeDetectorRef.detectChanges();
				})
			)
			.subscribe({
				next: response => {
					const message = this.translocoService.translate(
						"Medical record document request successfully",
						{},
						"registration"
					);
					this.utilityService.showSnackBarCloseLabel(message);
					this.medicalRecordMgmtRequestForm.reset();
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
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

	cancelHandler() {}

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
	}

	stationSelection(data: Array<AutoCompleteOption<any>> | AutoCompleteOption<any>) {
		if (data) {
			this.medicalRecordMgmtRequestForm.controls.stationLabel.setValue(
				(data as AutoCompleteOption<any>).value as string
			);
		}
	}

	private generateDocRequestRadioData(
		medicalRecordDocRequestType: AutoCompleteOption<IMasterData>[],
		medicalRecordDocRequestFrom: AutoCompleteOption<IMasterData>[]
	) {
		const getTypeById = (typeArray: AutoCompleteOption<IMasterData>[], targetType: string) =>
			typeArray.find(type => type.value === targetType)?.id;

		const approvalId = getTypeById(medicalRecordDocRequestType, MedicalRecordRequestFromEnum.APPROVAL);
		const receiveId = getTypeById(medicalRecordDocRequestType, MedicalRecordRequestFromEnum.RECEIVE);
		const opdId = getTypeById(medicalRecordDocRequestFrom, MedicalRecordRequestFromEnum.OPD);
		const ipdId = getTypeById(medicalRecordDocRequestFrom, MedicalRecordRequestFromEnum.IPD);

		this.requestReturnTypeData = {
			opdRequest: {
				medicalRecordReqType: approvalId,
				medicalRecordReqFrom: opdId
			},
			opdReturn: {
				medicalRecordReqType: receiveId,
				medicalRecordReqFrom: opdId
			},
			ipdRequest: {
				medicalRecordReqType: approvalId,
				medicalRecordReqFrom: ipdId
			},
			ipdReturn: {
				medicalRecordReqType: receiveId,
				medicalRecordReqFrom: ipdId
			}
		};
	}

	private setDefaultRequestType() {
		if (!this.patientDocRequestData) {
			const requestItem = this.requestReturnTypeData["opdRequest"];
			this.medicalRecordMgmtRequestForm.controls.requestTypeId.setValue(requestItem.medicalRecordReqType);
			this.medicalRecordMgmtRequestForm.controls.requestFromId.setValue(requestItem.medicalRecordReqFrom);
		}
	}

	requestReturnSelection(selectedValue: string) {
		if (selectedValue) {
			const requestItem = this.requestReturnTypeData[selectedValue];
			this.medicalRecordMgmtRequestForm.controls.requestTypeId.setValue(requestItem.medicalRecordReqType);
			this.medicalRecordMgmtRequestForm.controls.requestFromId.setValue(requestItem.medicalRecordReqFrom);
		}
	}

	private resetDepartmentAndStation() {
		this.resetDepartmentFlag = !this.resetDepartmentFlag;
		this.resetStationFlag = !this.resetStationFlag;
	}
}
