import { ChangeDetectorRef, Component, Inject, TemplateRef, ViewChild } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from '@angular/material/dialog';
import { TranslocoService } from '@jsverse/transloco';
import { BaseComponent } from '@shared/components/base/base.component';
import { DeleteDialogWrapperComponent } from '@shared/components/wrapper/delete-dialog-wrapper/delete-dialog-wrapper.component';
import { DIALOG_WIDTH, TABLE_LOAD_DELAY } from '@shared/constants/utility';
import { FacilityResourceTypesEnum } from '@shared/enums/facility-resource-types.enum';
import { EmarStatusEnum } from '@shared/enums/ipd-emar-status.enum';
import { MasterDataEnum } from '@shared/enums/master-data.enum';
import { NurseStationTypeEnum } from '@shared/enums/nurse-station-type.enum';
import { OrganizationStaffTypeEnum } from '@shared/enums/organization-staff-type.enum';
import { StaffTypeEnum } from '@shared/enums/staff-type.enum';
import { formatDate, formatDateTime, formatLocalDateTime, formatTime, getCurrentDateTime, getCurrentLocalDateTime, getCurrentLocalTime } from '@shared/functions';
import { IPageableData } from '@shared/models/interfaces/base/IBase';
import { ICommonFilters } from '@shared/models/interfaces/base/IFilters';
import { IMasterData } from '@shared/models/interfaces/base/IMasterData';
import { SkippedUpdatePayload } from '@shared/models/interfaces/http/IEmarList';
import { CompanyViewModel } from '@shared/models/view/company.view';
import { UtilityService } from '@shared/services/global-services/base/utility.service';
import { AuthenticationService } from '@shared/services/global-services/http/authentication.service';
import { MasterDataService } from '@shared/services/global-services/http/master-data.service';
import { CompanyWrapperService } from '@shared/services/local-services/wrapper/company-wrapper.service';
import { OpdWrapperService } from '@shared/services/local-services/wrapper/opd-wrapper.service';
import { PatientOrderWrapperService } from '@shared/services/local-services/wrapper/patient-order-wrapper.service';
import { StaffWrapperService } from '@shared/services/local-services/wrapper/staff-wrapper.service';
import { IChipStatus } from '@ui/chips/chips.interfaces';
import { SelectComponent } from '@ui/controls/select/select.component';
import { AutoCompleteOption } from '@ui/shared-resources/class/auto-complete.class';
import { ITableColumn } from '@ui/tables/generic-table/model/generic-table.model';
import { EMPTY, finalize, forkJoin, switchMap } from 'rxjs';

@Component({
  selector: 'app-medication-administration-dialog',
  templateUrl: './medication-administration-dialog.component.html',
  styleUrls: ['./medication-administration-dialog.component.scss']
})

export class MedicationAdministrationDialogComponent extends BaseComponent {
	@ViewChild("orderTypeTemplate") orderTypeTemplate!: TemplateRef<any>;
  @ViewChild("prescription_template")prescription_template!:TemplateRef<any>;
  @ViewChild("medicationTemplate")medicationTemplate!:TemplateRef<any>;
  @ViewChild("first") private first: SelectComponent;
  @ViewChild("secondary") private secondary: SelectComponent;

  public isLoading = false;
  public isSkipLoading: boolean = false;
	columns: ITableColumn<any>[]= [];
  public tableData: any[] = [
    { medication_name: 'Medicol Getosis 200mg Pack of 10', prescription_template: 'Take two before launch',order_type: 'continue' },  ];
 	firstNurse = new FormControl(null,[Validators.required]);
	secondaryNurse = new FormControl(null);
	notes = new FormControl("");
	onGoing = new FormControl<boolean>(false);
	skipReasonNotes:string = '';
	public todayDate:any = getCurrentLocalDateTime('DD-MM-YYYY');
	public currentTime:any = getCurrentLocalDateTime('HH:mm');
	inputTimeWithValue = new FormControl("");
	inputDateWithValue = new FormControl("");
  isFiltersLoading: boolean;
  isEnumDataLoading: boolean;
  isShowSkip:boolean = false;
  isShowCheckbox:boolean = true;
  isHideCheckbox:boolean = true;
  isOngoing:boolean;
  isDue:boolean = false;
  isHad:boolean = false;
  facilityResourceType: number;
  stationType: number;
  orderTypeList: IChipStatus[] = [
    { id: 'continue' },
    { id: 'oneDay' }
  ]; 
  public emarStatusEnum = EmarStatusEnum;
  public masterTypes: IPageableData<IMasterData>;
  public staffTypes: IMasterData | undefined;
  private companyDetails?: CompanyViewModel;
  public isNurseView: boolean = false;
  public currentUser:any;

  constructor(
    @Inject(MAT_DIALOG_DATA)
		public data: {
      department: any,
	  viewData:any,
	  value:any,
	  date?:string,
	  clickedStatus:string,
	  noOngoing?:boolean,
	  onGoStarted?:boolean
    },
    private translocoService: TranslocoService,
    private _opdWrapperService:OpdWrapperService,
    private _cdr: ChangeDetectorRef,
    private masterDataService: MasterDataService,
	private patientOrderService: PatientOrderWrapperService,
    private matDialog: MatDialog,
	private utilityService: UtilityService,
	private staffWrapperService: StaffWrapperService,
	private companyWrapperService: CompanyWrapperService,
	private matDialogRef: MatDialogRef<MedicationAdministrationDialogComponent>,
  private authenticationService: AuthenticationService,
 
  ){
	super();
  }
  ngOnInit(): void {
    //this.getFacilityStationTypeEnum();
    this.currentUser = this.authenticationService.currentUser;

		this.isNurseView = this.currentUser.medType.label === StaffTypeEnum.NURSE;
     if(this.currentUser.idUlid && this.isNurseView){
  this.firstNurse.setValue(this.currentUser.staffIdUlid)
    }
	this.getMasterTypes();
	this.getStaffTypes();
	this.companyWrapperService
	.getFirstCompanyDetails()
	.pipe(
		switchMap(response => {
			this.companyDetails = response;
			return EMPTY;
		}),
	)
	.subscribe({
		next: response => {},
		error: err => {}
	});
	
	if(this.data?.viewData?.drug_item_id?.had_status === "Y"){
		this.isHad = true;
	}
	if(this.data?.viewData?.drug_item_id?.due_status === "Y"){
		this.isDue = true;
	}
	if(this.data.clickedStatus.includes('Empty')) {
		this.isShowSkip = true;
	}

	if(this.data.clickedStatus.includes(this.emarStatusEnum.ONGOING)) {
		this.isOngoing = true;
		this.onGoing.setValue(true);
	}

	if(this.data.clickedStatus.includes(this.emarStatusEnum.TO_BE_TAKEN)) {
		this.isShowCheckbox = false;
	}

	if(this.data.clickedStatus.includes(this.emarStatusEnum.MISSED)) {
		this.isShowCheckbox = false;
	}
	if(this.data?.onGoStarted || this.data?.noOngoing || this.todayDate !== this.data.date ) {
		this.isHideCheckbox = false;
	}
	this.inputDateWithValue.setValue(formatDate(getCurrentLocalDateTime(), "DD-MM-YYYY"));
	this.inputTimeWithValue.setValue(this.currentTime);

	if(this.isInvalidFormat(this.data.value?.frequency_date)){
		this.data.value.frequency_date = formatDateTime(this.data.value?.frequency_date, "DD-MM-YYYY");
	}

	if(this.isHad || this.isDue){
		this.secondaryNurse.setValidators([Validators.required]);
  		this.secondaryNurse.updateValueAndValidity();
	}
}


	ngAfterViewInit() {
		setTimeout(() => {
			this.setTableConfig();
		}, TABLE_LOAD_DELAY);
	}

  private setTableConfig() {
		this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate("Medication_name", {}, "ipd"),
				fieldId: "medication_name",
          		cellTemplate:this.medicationTemplate,
				width: "20%"

			},
			{
				columnLabel: this.translocoService.selectTranslate("prescription_template", {}, "ipd"),
				fieldId: "prescription_template",
        		cellTemplate:this.prescription_template,
        		width: "20%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("order_type", {}, "ipd"),
				fieldId: "order_type",
        		cellTemplate: this.orderTypeTemplate,
        		width: "20%"
			},
    ]
  }

	public getStaffTypes() {
		this.staffWrapperService
		  .getStaffType(true, StaffTypeEnum.NURSE)
		  .pipe(this.pickFirstOrUntil())
		  .subscribe({
			next: response => {
			  this.staffTypes = response;
			}
		  });
	  }

	  private getMasterTypes() {
		this.masterDataService
		  .getMasterTypes(MasterDataEnum.ORGANIZATION_STAFF_TYPE)
		  .pipe(this.pickFirstOrUntil())
		  .subscribe({
			next: response => {
			  this.masterTypes = response;
			}
		  });
	  }

	// public nurseStationApi = (pageConfig: ICommonFilters, search: string) => {
	// 	pageConfig.q.searches = { ...pageConfig.q.searches, staffFullName: search };
	// 	pageConfig.q.filters = {
	// 		departmentIdUlids: [this.data.department],
	// 		facilityResourceType: this.facilityResourceType,
	// 		status: true
	// 	};
	// 	return this._opdWrapperService.getAllNurseStationsForAutoComplete(pageConfig).pipe(
	// 		finalize(() => {
				
	// 		})
	// 	);
	// };

	getNurses = (pageConfig: ICommonFilters, search: string) => {
		if (search.length) {
			pageConfig.q.searches = { ...pageConfig.q.searches, staffFullName: search };
		} else {
			pageConfig.q.searches = { ...pageConfig.q.searches, staffFullName: "" };
		}
    pageConfig.q.selectedIds = [this.currentUser.staffIdUlid]

		if (!pageConfig.q.filters) {
			pageConfig.q.filters = {};
		}
		pageConfig.q.filters.status = true;
		pageConfig.q.filters.medicalPartyType = this.staffTypes?.idInt as number;
		pageConfig.q.filters.orgStaffType = this.masterTypes?.items?.find(
			(item: any) => item.label === OrganizationStaffTypeEnum.MEDICAL
		)?.idInt as number;

		if (pageConfig.q?.selectedIdOnTop && typeof pageConfig.q?.selectedIdOnTop === "string") {
			pageConfig.q.selectedIdOnTop = [pageConfig.q.selectedIdOnTop];
		}

		return this.staffWrapperService.getAllStaffAutoComplete(this.companyDetails?.idUlid as string, pageConfig).pipe(
			finalize(() => {}) );
	};

	toggleAll(event: any): void {
	}

	openConfirmSkipDialog() {
		this.skipReasonNotes = this.data?.value?.skip_reason ?? '';
		this.matDialog
			.open(DeleteDialogWrapperComponent, {
				autoFocus: false,
				width: DIALOG_WIDTH,
				data: {
					description: this.translocoService.selectTranslate("Do you want to skip the Dose?", {}, "ipd"),
					title: this.translocoService.selectTranslate("Skip Dose", {}, "ipd"),
					successMsg: this.translocoService.translate("Team deleted successfully", {}, "ipd"),
					confirmText: this.translocoService.translate("Skip", {}, "ipd"),
					isNoCallBack: true,
					isNote:true,
					notes: this.data?.value?.skip_reason ?? "",
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: (response: any) => {
					if (response?.isNote) {
						this.skipReasonNotes = response?.note;
						this.skipEmar();
					}
				}
			});
	}

	public skipEmar() {
		this.firstNurse.markAllAsTouched();
		if(this.firstNurse.invalid) this.utilityService.scrollToError();
		if(this.isHad || this.isDue) {
			this.secondaryNurse.markAllAsTouched();
			if(this.secondaryNurse.invalid) return this.utilityService.scrollToError();
		};
		if(this.skipReasonNotes === '') return;
		this.isSkipLoading = true;
		let payload : SkippedUpdatePayload = {
			order_item_id: this.data?.viewData?.order_item_id,
			frequency_date: this.data?.value?.frequency_date,
			frequency_time: this.data?.value?.frequency_time.split(":").slice(0, 2).join(":") ?? "",
			first_nurse_uuid: this.firstNurse.value,
			secondary_nurse_uuid: this.secondaryNurse.value,
			notes: this.notes.value as string,
			skip_reason: this.skipReasonNotes,
		}

		payload.on_going_status = this.onGoing.value ? 1 : 0;
		this.patientOrderService
		.updateEmarAsSkipped(payload)
		.pipe(
			finalize(() => (this.isSkipLoading = false))
		)
		.subscribe({
			next: res => {
				const msg = res?.data.toString();
				this.utilityService.showSnackBarCloseLabel(msg);
				this.closeDialog();
			},
			error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
		});
	}

	taken() {
		this.firstNurse.markAllAsTouched();
		if(this.firstNurse.invalid) return this.utilityService.scrollToError();
		if(this.isHad || this.isDue) {
			this.secondaryNurse.markAllAsTouched();
			if(this.secondaryNurse.invalid) return this.utilityService.scrollToError();
		};
		this.isLoading = true;
		let payload : SkippedUpdatePayload = {
			order_item_id: this.data?.viewData?.order_item_id,
			frequency_date: this.data?.value?.frequency_date,
			frequency_time: this.data?.value?.frequency_time.split(":").slice(0, 2).join(":") ?? "",
			first_nurse_uuid: this.firstNurse.value,
			secondary_nurse_uuid: this.secondaryNurse.value,
			notes: this.notes.value as string,
		}

		if(this.isShowCheckbox){
			payload.on_going_status = this.onGoing.value ? 1 : 0;
			if(payload.on_going_status === 1) payload.on_going_start = this.todayDate +', '+ this.data?.value?.frequency_time.split(":").slice(0, 2).join(":") ?? "";
		}

		this.patientOrderService
		.updateEmarAsTaken(payload)
		.pipe(
			finalize(() => (this.isLoading = false))
		)
		.subscribe({
			next: res => {
				const msg = res?.data.toString();
				this.utilityService.showSnackBarCloseLabel(msg);
				this.closeDialog();
			},
			error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
		});
	}

	onGoingComplete() {
		this.firstNurse.markAllAsTouched();
		if(this.firstNurse.invalid) this.utilityService.scrollToError();
		this.isLoading = true;
		let payload : SkippedUpdatePayload = {
			order_item_id: this.data?.viewData?.order_item_id,
			frequency_date: this.data?.value?.frequency_date,
			frequency_time: this.data?.value?.frequency_time.split(":").slice(0, 2).join(":") ?? "",
			first_nurse_uuid: this.firstNurse.value,
			secondary_nurse_uuid: this.secondaryNurse.value,
			notes: this.notes.value as string,
			on_going_start: this.data?.value?.on_going_start
		}

		payload.on_going_status =  1 ;
		this.data?.viewData?.patient_emars.forEach((ele: any) => {
			if (ele?.on_going_status === 1) {
				return payload.on_going_start = formatDate(ele?.on_going_start, "DD-MM-YYYY") +', '+ formatTime(ele?.frequency_time, "HH:mm"); 
			}
			else{
				return 
			}
		});
		payload.on_going_end = this.todayDate +', '+ this.data?.value?.frequency_time.split(":").slice(0, 2).join(":") ?? "";

		this.patientOrderService
		.updateEmarAsOngoingComplete(payload)
		.pipe(
			finalize(() => (this.isLoading = false))
		)
		.subscribe({
			next: res => {
				const msg = res?.data.toString();
				this.utilityService.showSnackBarCloseLabel(msg);
				this.closeDialog();
			},
			error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
		});
	}

    closeDialog() {
		this.matDialogRef.close(true);
    }

	//helper

	isInvalidFormat(dateString:string) {
		const regex = /^\d{4}-\d{2}-\d{2}$/;
		if (!regex.test(dateString)) return false;
	  
		const [year, month, day] = dateString.split('-').map(Number);
		const date = new Date(year, month - 1, day);
	  
		return date.getFullYear() === year && 
			   date.getMonth() === month - 1 && 
			   date.getDate() === day;
	  }
}
