import { forkJoin } from "rxjs";

import { Component, OnInit } from "@angular/core";
import { FormArray, FormBuilder, FormGroup } from "@angular/forms";
import { TranslocoService } from "@jsverse/transloco";
import { DEFAULT_PAGE_SIZE, DIALOG_WIDTH } from "@shared/constants/utility";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { FacilityResourceTypesEnum } from "@shared/enums/facility-resource-types.enum";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { NurseStationTypeEnum } from "@shared/enums/nurse-station-type.enum";
import { ScrollTypeEnum } from "@shared/enums/scroll-type.enum";
import { formatDate, formatLocalDateTime, getCurrentLocalDateTime, parseDate } from "@shared/functions/date.functions";
import { ConsultSameVisitForm, ConsultSameVisitFormModel } from "@shared/models/forms/consult-same-visit.form";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { ConsultSameVisitPayload, ConsultTransferPayload } from "@shared/models/payload/consult-same-visit.payload";
import { ConsultSameVisitViewModel } from "@shared/models/view/consult-same-visit.view";
import { VisitViewModel } from "@shared/models/view/visit.view";
import { FormService } from "@shared/services/global-services/base/form.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { IRadio } from "@ui/controls/input-radio/input-radio.interfaces";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { ActivatedRoute, Router } from "@angular/router";
import { BaseComponent } from "@shared/components/base/base.component";
import { DeleteDialogWrapperComponent } from "@shared/components/wrapper/delete-dialog-wrapper/delete-dialog-wrapper.component";
import { MatDialog } from "@angular/material/dialog";
import { DATE_PAYLOAD_FORMAT, DATETIME_DISPLAY_FORMAT } from "@shared/constants/date-time";
import { OPDRequestStateService } from "@shared/services/local-services/state/opd-request-state.service";

@Component({
	selector: "app-consult-transfer",
	templateUrl: "./consult-transfer.component.html",
	styleUrls: ["./consult-transfer.component.scss"]
})
export class ConsultTransferComponent extends BaseComponent implements OnInit {
	public facilityResourceType: number;
	public stationType: number;
	public organizationId: string;
	public isEnumDataLoading: boolean;
	public isOrganizationLoading: boolean;
	public priorityData: IRadio[];
	public consultationType: IRadio[] = [];
	public typeData: IRadio[] = [];
	public physicalTherapistReason: Array<AutoCompleteOption<string>>;
	public ConsultId: string | null;
	public selectedConsultType: string = "consult";
	public isEnumLoading: boolean = false;
	public primaryDoctor: string;
	public currentVisitData: VisitViewModel;
	public consultSameVisitForm: FormGroup<ConsultSameVisitForm>;
	public editDataIndex: number;
	public consultTypeName: string;
	// todo add scroll listen
	public pageConfig: any = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE
	};
	public totalParentPage: number;
	public totalParentsCount: number = 0;
	public updatedInfo: any[] = [];
	public consultTransferViewData: ConsultSameVisitViewModel[] = [];
	public isListLoading: boolean = false;
	// public consultTransferForm: FormGroup;
	private formService;
	public isLoading: boolean = false;
	public isViewOnly = false;
  public currentOPD: string

	public consultTransferForm: FormGroup = this.fb.group({ consult_transfer_list: this.fb.array([]) });
	public scrollEnum = ScrollTypeEnum;

	get consultTransferArray(): FormArray {
		return this.consultTransferForm?.get("consult_transfer_list") as FormArray;
	}

	get isEdit(): boolean {
		return !!this.ConsultId;
	}

	constructor(
		private fb: FormBuilder,
		private masterDataService: MasterDataService,
		private companyWrapperService: CompanyWrapperService,
		private sharedWrapperService: SharedWrapperService,
		private opdWrapperService: OpdWrapperService,
		private utilityService: UtilityService,
		private translocoService: TranslocoService,
		private activeRoute: ActivatedRoute,
    private router: Router,
		private matDialog: MatDialog,
    private opdRequestStateService: OPDRequestStateService,
	) {
    super()
		this.formService = new FormService(this.translocoService, this.utilityService);
	}

	ngOnInit(): void {
		this.isViewOnly = this.activeRoute.snapshot.data["isViewOnly"];
    this.opdRequestStateService._currentOPDVisit$.pipe(this.pickUntil()).subscribe(res => {
      if (res?.isBillPaid) this.isViewOnly = true;
    });
		this.getFacilityStationTypeEnum();
		this.getCompanyDetails();
		this.getEnumData();
		this.currentVisitData = this.opdWrapperService.getCurrentVisit();
		this.primaryDoctor = this.currentVisitData?.doctor?.idUlid;
		this.consultSameVisitForm = this.fb.group<ConsultSameVisitForm>(new ConsultSameVisitForm());
		this.consultTransferForm = this.fb.group({
			consult_transfer_list: this.fb.array<FormGroup<ConsultSameVisitForm>>([])
		});
		this.pageConfig.visit_uuid = this.currentVisitData.visitIdUlid;
		this.getAllConsultTransfer();
		this.searchScrollListener();
    this.currentOPD = this.router.url.split('/')[1]
	}

	get formArrayValues() {
		return this.consultTransferArray.getRawValue();
	}

	get formValues() {
		return this.consultSameVisitForm.getRawValue();
	}

	public hasChanges() {
		return (
			this.formService.justCompareValues(this.formArrayValues) && this.formService.justCompareValues(this.formValues)
		);
	}

	public saveChanges() {
		let mappedConsultSameVisitForm = ConsultTransferPayload.mapFromFormModel(this.consultTransferForm.getRawValue());
		this.consultSameVisitForm = this.fb.group(new ConsultSameVisitForm());

		this.consultSameVisitForm.patchValue({
			consult_transfer_admit_type: mappedConsultSameVisitForm.consult_transfer_list[0].consult_transfer_admit_type,
			consult_transfer_admit_type_name:
				mappedConsultSameVisitForm.consult_transfer_list[0].consult_transfer_admit_type_name,
			consultation_type: mappedConsultSameVisitForm.consult_transfer_list[0].consultation_type,
			primary_doctor_note: mappedConsultSameVisitForm.consult_transfer_list[0].primary_doctor_note
		});

		this.consultSameVisitForm.markAllAsTouched();
		if (this.consultSameVisitForm.invalid || this.consultTransferForm.invalid) {
			this.isLoading = false;
			return;
		}

		// if (this.consultSameVisitForm.touched) {
		// 	this.addFormMoreValues();
		// }

		const newFormData = this.consultTransferArray.controls.filter(row => !row.getRawValue()?.id);
		if (newFormData.length) {
			this.saveAll();
		}
	}

	public saveAll() {
    this.opdRequestStateService.setSaveAll(true)
		// Need For map muptiple type
		let mappedData = ConsultTransferPayload.mapFromFormModel(this.consultTransferForm.getRawValue());
		mappedData.consult_transfer_list = mappedData.consult_transfer_list.filter(obj => obj.id === null);

    if (mappedData.consult_transfer_list.length === 0) {
			const errMessage = this.translocoService.translate("no_record_to_save", {}, "opd");
			this.utilityService.displayErrorSnackbarWithMessage(errMessage);
      this.opdRequestStateService.setSaveAll(false);
			return;
		}

		mappedData.consult_transfer_list = mappedData.consult_transfer_list.map(item => {
			if (item.consult_physical_therapist === true) {
				item.consult_physical_therapist = "Y";
			} else {
				item.consult_physical_therapist = "N";
			}
			return item;
		});
		this.opdWrapperService.createConsultTransfer(this.currentVisitData.visitIdUlid, mappedData).subscribe({
			next: () => {
				const successMessage = this.translocoService.translate("consult_added_successfully", {}, "opd");
				this.utilityService.showSnackBarCloseLabel(successMessage);
				this.updatedInfo = [];
				this.consultTransferArray.clear();
				this.pageConfig.page_no = 1;
				this.pageConfig.page_size = DEFAULT_PAGE_SIZE;
				this.getAllConsultTransfer();
				this.consultSameVisitForm = this.fb.group(new ConsultSameVisitForm());
				this.consultSameVisitForm.patchValue({
					doctor_organization_id: this.organizationId,
					consult_transfer_admit_type: mappedData.consult_transfer_list[0]?.consult_transfer_admit_type,
					consult_transfer_admit_type_name: mappedData.consult_transfer_list[0]?.consult_transfer_admit_type_name,
					priority_type: this.priorityData[0].value,
					priority_type_name: this.priorityData[0].label,
					consultation_type: mappedData.consult_transfer_list[0]?.consultation_type,
					consultation_type_name: this.consultationType[0].label,
          institution_uuid : this.currentVisitData.institutionId,
          institution_name : this.currentVisitData.institutionName
				});
				this.consultSameVisitForm.controls.date.disable();
        this.opdRequestStateService.setSaveAll(false)
			},
      error: (err) => {
        const errorMessage = err?.error?.data;
        this.utilityService.displayErrorSnackbarWithMessage(errorMessage);
        this.opdRequestStateService.setSaveAll(false);
      }
    });
  }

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
					this.stationType = response[1].items.find(value => value.label === NurseStationTypeEnum.OPD)?.idInt as number;
				},
				complete: () => (this.isEnumDataLoading = false)
			});
	}

	private getCompanyDetails() {
		this.isOrganizationLoading = true;
		this.companyWrapperService.getFirstCompanyDetails().subscribe({
			next: data => {
				if (!data?.idUlid) {
					return;
				}
				this.organizationId = data?.idUlid;
			},
			complete: () => (this.isOrganizationLoading = false)
		});
	}

	public getEnumData() {
		this.isEnumLoading = true;
		const orRequestType: ICommonFiltersV2 = { enum_type: EnumTypesApiEnum.OR_REQUEST_TYPE };
		const consultTransfer: ICommonFiltersV2 = { enum_type: EnumTypesApiEnum.CONSULT_TRANSFER };
		const consultPriority: ICommonFiltersV2 = { enum_type: EnumTypesApiEnum.CONSULT__PRIORITY };
		const therapistReason: ICommonFiltersV2 = { enum_type: EnumTypesApiEnum.THERAPIST_REASON };
		const statusForPriority: Map<string, string> = new Map(
			Object.entries({
				Normal: "success",
				Urgent: "danger",
				Emergency: "error"
			})
		);
		forkJoin([
			this.sharedWrapperService.getEnumType(orRequestType),
			this.sharedWrapperService.getEnumType(consultTransfer),
			this.sharedWrapperService.getEnumType(consultPriority),
			this.sharedWrapperService.getEnumType(therapistReason)
		]).subscribe({
			next: ([orRequestType, consultTransfer, consultPriority, therapistReason]) => {
				this.priorityData = consultPriority.map(({ value, id }) => {
					const label = value.toString();
					return { label: label, value: id, status: statusForPriority.get(label) };
				});
				this.priorityData[0].checked = true;
				this.consultationType = orRequestType.map(({ value, id }) => ({ label: value.toString(), value: id }));
				this.consultationType[0].checked = true;
				this.typeData = consultTransfer.map(({ value, id }) => ({ label: value.toString(), value: id }));
				this.typeData[0].checked = true;
				this.physicalTherapistReason = therapistReason;
			},
			complete: () => (this.isEnumLoading = false)
		});
	}

	private getAllConsultTransfer() {
		this.isListLoading = true;
		this.pageConfig.visit_uuid = this.currentVisitData.visitIdUlid;
		this.opdWrapperService.getAllConsultTransferList(this.pageConfig).subscribe({
			next: response => {
				const secondaryDoctorUuids: string[] = [];
				const DoctorUuids: string[] = [];
				this.totalParentPage = response?.total_pages ?? 0;
				this.totalParentsCount = response.total_elements ?? 0;
				response.content?.map(listData => {
					this.updatedInfo.push({
						requestByName: listData.created_by_name,
						requestByDate: formatLocalDateTime(listData.created_at, DATETIME_DISPLAY_FORMAT),
						doctorByName: listData.doctor_note?.created_by_name,
						doctorByDate: formatLocalDateTime(listData.doctor_note?.created_at, DATETIME_DISPLAY_FORMAT),
						primaryDoctorByName: listData.primary_doctor_note?.created_by_name,
						primaryDoctorByDate: formatLocalDateTime(listData.primary_doctor_note?.created_at,DATETIME_DISPLAY_FORMAT)
					});
					const newFormGroup = this.fb.group(new ConsultSameVisitForm());
					const viewData = ConsultSameVisitViewModel.mapFromHttpModel(listData);
					this.consultTransferViewData.push(viewData);

					const mappedData = ConsultSameVisitFormModel.mapFromViewModel(viewData);			
					const secondaryUuid = mappedData.secondary_doctor_uuid;
					const doctorUuid =mappedData.doctor_uuid;
					if (secondaryUuid && !secondaryDoctorUuids.includes(secondaryUuid) && mappedData.consult_transfer_admit_type_name== "Consult" ) {
						secondaryDoctorUuids.push(secondaryUuid);
					}
					else if (doctorUuid && !DoctorUuids.includes(doctorUuid) && mappedData.consult_transfer_admit_type_name== "Transfer" ){
                        DoctorUuids.push(doctorUuid);
					}
				
			
					newFormGroup.patchValue(mappedData);
					this.consultTransferArray.push(newFormGroup);
					this.formService.setInitialFormValue(this.formValues);
				});
				this.opdRequestStateService.setSecondaryDoctorUuids(secondaryDoctorUuids);
				this.opdRequestStateService.setDoctorUuids(DoctorUuids);
			},
			error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data),
			complete: () => (this.isListLoading = false)
		});
	}

	public addFormMoreValues(formData: any) {
		if (formData.valid) {
			if (formData.value.consult_transfer_admit_type_name === "Transfer") {
				const dateValue = formatDate(formData.controls.date.value ?? "", "DD-MM-YYYY");
				formData.controls.date.setValue(dateValue);
				formData.controls.doctor_organization_id.setValue(this.organizationId);
				this.consultTransferArray.push(formData);
				this.consultSameVisitForm = this.fb.group(new ConsultSameVisitForm());
				this.consultSameVisitForm.patchValue({
					doctor_organization_id: this.organizationId,
					consult_transfer_admit_type: this.typeData[1].value,
					consult_transfer_admit_type_name: this.typeData[1].label,
					priority_type: this.priorityData[0].value,
					priority_type_name: this.priorityData[0].label,
					consultation_type: this.consultationType[0].value,
					consultation_type_name: this.consultationType[0].label,
          institution_uuid: this.currentVisitData.institutionId,
          institution_name: this.currentVisitData.institutionName        

				});
				this.consultSameVisitForm.controls.date.disable();
			} else {
				const dateValue = formatDate(formData.controls.date.value ?? "", "DD-MM-YYYY");
				formData.controls.date.setValue(dateValue);
				formData.controls.doctor_organization_id.setValue(this.organizationId);
				this.consultTransferArray.push(formData);
				this.consultSameVisitForm = this.fb.group(new ConsultSameVisitForm());

				this.consultSameVisitForm.patchValue({
					doctor_organization_id: this.organizationId,
					consult_transfer_admit_type: this.typeData[0].value,
					consult_transfer_admit_type_name: this.typeData[0].label,
					priority_type: this.priorityData[0].value,
					priority_type_name: this.priorityData[0].label,
					consultation_type: this.consultationType[0].value,
					consultation_type_name: this.consultationType[0].label,
          institution_uuid: this.currentVisitData.institutionId,
          institution_name: this.currentVisitData.institutionName     

				});
				this.consultSameVisitForm.controls.date.disable();
			}
		}
	}

	public updatingFormData(index: number) {
		this.updateFormData(this.consultTransferArray.at(index) as FormGroup<ConsultSameVisitForm>);
	}

	public updateFormData(formData: any) {
		if (formData.invalid && !this.ConsultId) {
			return;
		}
		const dateValue = formatDate(formData.controls.date.value ?? "", "DD-MM-YYYY");
		formData.controls.date.setValue(dateValue);
		const payload = ConsultSameVisitPayload.mapFromFormModel(formData.getRawValue() as ConsultSameVisitFormModel);
		this.opdWrapperService.updateConsultTransfer(payload.id, this.currentVisitData.visitIdUlid, payload).subscribe({
			next: () => {
				const successMessage = this.translocoService.translate("consult_updated_successfully", {}, "opd");
				this.utilityService.showSnackBarCloseLabel(successMessage);
        if(payload.consult_transfer_admit_type_name === 'Transfer'){
          this.router.navigateByUrl(`${this.currentOPD}/patient-list/all-patients`);
          return
        }
				this.updatedInfo = [];
				this.consultTransferArray.clear();
				this.pageConfig.page_no = 1;
				this.pageConfig.page_size = DEFAULT_PAGE_SIZE;
				this.getAllConsultTransfer();
				this.consultSameVisitForm = this.fb.group(new ConsultSameVisitForm());
				this.consultSameVisitForm.patchValue({
					consult_transfer_admit_type: payload.consult_transfer_admit_type,
					consult_transfer_admit_type_name: payload.consult_transfer_admit_type_name,
					priority_type: this.priorityData[0].value,
					priority_type_name: this.priorityData[0].label,
					consultation_type: payload.consultation_type,
					consultation_type_name: this.consultationType[0].label,
          institution_uuid: this.currentVisitData.institutionId,
          institution_name: this.currentVisitData.institutionName     

          
				});
				this.consultSameVisitForm.controls.date.disable();
			},
			error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
		});
	}

	public editClicked(index: number) {
		this.consultSameVisitForm = this.fb.group(new ConsultSameVisitForm());
		const mappedData = ConsultSameVisitFormModel.mapFromViewModel(this.consultTransferArray.at(index).getRawValue());
		mappedData.date = parseDate(mappedData.date, "DD-MM-YYYY", "YYYY-MM-DD");
		this.consultSameVisitForm.patchValue(mappedData);
		this.consultSameVisitForm.controls.date.disable();
		this.editDataIndex = index;
	}

	public deleteClicked(index: number) {
		const consultTransferItem = this.consultTransferArray.at(index).value;
    const idToDelete = consultTransferItem.id;

		this.matDialog
			.open(DeleteDialogWrapperComponent, {
				autoFocus: false,
				width: DIALOG_WIDTH,
				data: {
					description: this.translocoService.selectTranslate("once_deleted_data_cannot_recovered", {}, "shared"),
					title: this.translocoService.selectTranslate("delete_entry", {}, "shared"),
					isNoCallBack: idToDelete ? false : true,
					deleteActionCallback: () => this.opdWrapperService.deleteConsultTransfer(idToDelete),
					successMsg: this.translocoService.translate("deleted_entry_success_msg", {}, "shared")
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: (response: boolean) => {
					if(response) {
						this.consultTransferArray.removeAt(index);
						this.consultSameVisitForm.reset();
						this.consultSameVisitForm.controls.date.setValue(getCurrentLocalDateTime(DATE_PAYLOAD_FORMAT));
					}
				}
			});
	}

	public searchScrollListener() {
		this.scrollListener(ScrollTypeEnum.CONSULT_TRANSFER, this.totalParentsCount, 15, () => {
			if (this.totalParentPage > this.pageConfig.page_no) {
				this.pageConfig.page_no++;
				this.getAllConsultTransfer();
			}
		});
	}

	getConsultTypeName(value: any) {
		this.consultTypeName = value;
	}
	override ngOnDestroy(): void {
		super.ngOnDestroy();
		this.opdRequestStateService.setSecondaryDoctorUuids([]);
		this.opdRequestStateService.setDoctorUuids([]);
}
}
