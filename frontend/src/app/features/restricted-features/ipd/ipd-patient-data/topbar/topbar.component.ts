import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges, ViewChild } from "@angular/core";
import { FormControl } from "@angular/forms";
import { MatDialog } from "@angular/material/dialog";
import { ActivatedRoute, Router } from "@angular/router";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { MedicalRecordsComponent } from "@shared/components/feature/medical-records/medical-records.component";
import { MAIN_MENU_ROUTES } from "@shared/constants/menu-routes";
import { MODAL_WIDTH } from "@shared/constants/utility";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { StaffTypeEnum } from "@shared/enums/staff-type.enum";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { IDoctorInfo } from "@shared/models/interfaces/http/IStaff";
import { AppUserViewModel } from "@shared/models/view/app-user.view";
import { IPDDoctorPatientListViewModel } from "@shared/models/view/ipd-doctor-patient-list.view";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import {
	ComponentConfig,
	IPDRequestStateService
} from "@shared/services/local-services/state/ipd-request-state.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { StaffWrapperService } from "@shared/services/local-services/wrapper/staff-wrapper.service";
import { SelectComponent } from "@ui/controls/select/select.component";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { consultStatusEnum } from "../../patient-management/consultation/consultation-list/consultation-list.component";
import { finalize } from "rxjs";
import { PatientManagementWrapperService } from "@shared/services/local-services/wrapper/patient-management-wrapper.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { IVisit } from "@shared/models/interfaces/http/IVisit";
import { OpdVisitStatusEnum } from "@shared/enums/appointment-status.enum";
import { VisitViewModel } from "@shared/models/view/visit.view";

@Component({
	selector: "app-topbar",
	templateUrl: "./topbar.component.html",
	styleUrls: ["./topbar.component.scss"]
})
export class TopbarComponent extends BaseComponent implements OnInit, OnChanges {
	@ViewChild("doctorSelect") private _doctorSelect: SelectComponent;

	@Input() isLoading: boolean;
	@Input() primaryDoctorId: string;
	@Output() primaryDoctorChanged: EventEmitter<IDoctorInfo> = new EventEmitter<IDoctorInfo>();
  @Input () opdVisitId :string;
  @Input () consultId : number;
  @Input () ipdVisitId : string;
	public organizationId: string;
	public searchDoctor: boolean = false;
	public selectedDoctor: string;
	public currentConfig: ComponentConfig | null;
	public isSaveAllLoading: boolean = false;

	public doctorControl: FormControl<string> = new FormControl();
	public currentAdmissionDetails: IPDDoctorPatientListViewModel;
	public currentUser: AppUserViewModel;
	public isDoctorView: boolean = false;
	public is_started_treatment: boolean = false;
    public isViewOnly: boolean = false;
    public consultationStatus: AutoCompleteOption<any>[];
    public staffTypeEnum = StaffTypeEnum;
    public isUpdatingConsult: boolean=false;
    public currentStaffType: string;
    public  cunsultData: IVisit;
    public opdVisitStatusEnum = OpdVisitStatusEnum;
    public visitStatus :any;
	public consultVisit :VisitViewModel | null
	public completeButtonLoading :boolean=false;

	constructor(
		private translocoService: TranslocoService,
		private staffWrapperService: StaffWrapperService,
		private companyWrapperService: CompanyWrapperService,
		private ipdRequestStateService: IPDRequestStateService,
		private router: Router,
		private route: ActivatedRoute,
		private matDialog: MatDialog,
		private authenticationService: AuthenticationService,
        private patientManagementWrapperService: PatientManagementWrapperService,
		private sharedWrapperService: SharedWrapperService,
        private utilityService: UtilityService,
        private opdWrapperService : OpdWrapperService
	) {
		super();
	}

	ngOnInit(): void {
		this.initializeConfig();
		this.getCompanyDetails();
		this.subscribeToCurrentAdmission();
		this.subscribeToCurrentUser();
		if (this.opdVisitId){
			this.subscribeToCurrentConsultVisit();
		}
		this.getCurrentUser();
		this.checkCurrentUrl();
	}
	
	private initializeConfig(): void {
		this.ipdRequestStateService._ipdConfig$.pipe(this.pickUntil()).subscribe(res => {
			if (res) {
				this.currentConfig = res;
				this.isSaveAllLoading = this.currentConfig?.isSaveAllLoading ?? false;
			}
		});
	}
	
	private subscribeToCurrentAdmission(): void {
		this.ipdRequestStateService._currentIPDAdmission$.pipe(this.pickUntil()).subscribe(res => {
			if (res) {
				this.handleCurrentAdmission(res);
			}
		});
	}
	
	private handleCurrentAdmission(res: any): void {
		this.visitStatus = res.current_visit_status;
		this.currentAdmissionDetails = res;
		this.is_started_treatment = this.currentAdmissionDetails?.is_started_treatment;
	
		if (res?.is_discharged) {
			this.isViewOnly = true;
		}
	}
	
	private subscribeToCurrentUser(): void {
		this.authenticationService.currentUser$.pipe(this.pickUntil()).subscribe(res => {
			this.currentStaffType = res.medType.label;
		});
	}
	
	private subscribeToCurrentConsultVisit(): void {
		this.ipdRequestStateService.currentOpdConsultVisit$.pipe(this.pickUntil()).subscribe(res => {
			this.consultVisit = res; 
		});
	}
	
	private checkCurrentUrl(): void {
		const currentUrl = this.router.url;
		this.isDoctorView = currentUrl.includes(MAIN_MENU_ROUTES.ipdDoctor);
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes["primaryDoctorId"]) {
			this.doctorControl.setValue(changes["primaryDoctorId"].currentValue);

			if (changes["primaryDoctorId"].currentValue) {
				this._doctorSelect?.loadDataFromServer();
			}
		}
	}

	private getCompanyDetails() {
		this.companyWrapperService.getFirstCompanyDetails().pipe(this.pickFirstOrUntil()).subscribe({
			next: data => {
				if (!data?.idUlid) {
					return;
				}
				this.organizationId = data?.idUlid;
			}
		});
	}

	public doctorListApi = (pageConfig: ICommonFilters, search: string) => {
		if (this.doctorControl.value) {
			pageConfig.q.selectedIdOnTop = [this.doctorControl.value];
		}
		pageConfig.q.searches = { ...pageConfig.q.searches, staffFullName: search };
		pageConfig.q.filters = { status: true };
		return this.staffWrapperService.getAllDoctorListForAutocomplete(this.organizationId, pageConfig).pipe();
	};

	public openSearchDoctorDropdown() {
		this.searchDoctor = true;
	}

	public onSelectedDoctorChanges(data: AutoCompleteOption<IDoctorInfo> | AutoCompleteOption<IDoctorInfo>[]) {
		const selectedData = data as AutoCompleteOption<IDoctorInfo>;
		this.selectedDoctor = selectedData?.value as string;
		this.primaryDoctorId = selectedData.id;
		this.primaryDoctorChanged.emit(selectedData.data);
		this.searchDoctor = false;
	}

	goUpOneLevel() {
		this.router.navigate(["../"], { relativeTo: this.route });
	}

	public onSaveAll() {
		this.currentConfig = this.ipdRequestStateService.ipdConfig;
		if (this.currentConfig) {
			const newValue = { ...this.currentConfig, isSaveAllTriggered: !this.currentConfig.isSaveAllTriggered };
			this.ipdRequestStateService.setComponentConfig(newValue);
		}
	}

	public openMedicalRecords() {
		this.matDialog.open(MedicalRecordsComponent, {
			autoFocus: false,
			width: MODAL_WIDTH,
			data: {
				patientId: this.currentAdmissionDetails.patient_uuid,
				visitId: this.currentAdmissionDetails.visit_uuid,
				organizationId: this.organizationId,
				currentUser: this.currentUser
			}
		});
	}

	public getCurrentUser() {
		this.authenticationService.currentUser$.pipe(this.pickUntil()).subscribe({
			next: userData => {
				this.currentUser = userData;
			}
      
		});
	}
  public get isDoctor(): boolean {
		return this.currentStaffType === this.staffTypeEnum.DOCTOR;
	}
	public get isNurse(): boolean {
		return this.currentStaffType === this.staffTypeEnum.NURSE;
	}

   public  completeDoctorVisit() {
      if (!this.opdVisitId && !this.ipdVisitId){
        return
      }
	  this.completeButtonLoading=true;
      const visitIdUlid = this.opdVisitId ?? this.ipdVisitId;
      let payload = { visitIdUlid:visitIdUlid, checkPendingOrders: false };
      this.opdWrapperService
      .onDoctorVisitComplete(visitIdUlid, payload)
      .pipe(this.pickFirstOrUntil())
      .subscribe({
        next: (response: any) => {
          const successMsg =  this.translocoService.translate("patient_visit_completed", {}, "ipd")
          this.utilityService.showSnackBarCloseLabel(successMsg);
		  this.completeButtonLoading=false;
        },
        error: (error: any) => {
			this.completeButtonLoading=false;
        this.utilityService.displayErrorSnackbar(error);
      }
    });
   
    }
	  public getButtonText(): string {
		const isCompleted = 
			(this.opdVisitId && this.consultVisit?.visitStatusValue === "Doctor Complete") ||
			(!this.opdVisitId && this.visitStatus.med_label === this.opdVisitStatusEnum.COMPLETED);
	
		return isCompleted && this.isDoctor ? "Completed" : "Complete";
	}
    public isButtonDisabled(): boolean {
		if (this.isDoctor) {
			if (!this.opdVisitId) {
				return this.visitStatus?.med_label === this.opdVisitStatusEnum?.COMPLETED;
			}
			return this.consultVisit?.visitStatusValue === "Doctor Complete";
		}
	
		if (this.isNurse) {
			if (!this.opdVisitId) {
				return this.visitStatus?.med_label === this.opdVisitStatusEnum?.PENDING;
			}
			return this.consultVisit?.nurseVisitStatusLabel! !== "Waiting Complete";
		}
	
		return true; 
	}
	
	
	  
	public  completeNurseVisit() {
		if (!this.opdVisitId && !this.ipdVisitId){
		  return
		}
		this.completeButtonLoading=true;
		const visitIdUlid = this.opdVisitId ?? this.ipdVisitId;
		let payload = { visitIdUlid:visitIdUlid, checkPendingOrders: false,  "completeReason": "Complete", "undoComplete": false, };
	    this.opdWrapperService
		.onNurseVisitComplete(visitIdUlid, payload)
		.pipe(this.pickFirstOrUntil())
		.subscribe({
		  next: (response: any) => {
			const successMsg =  this.translocoService.translate("patient_visit_completed", {}, "ipd")
			this.utilityService.showSnackBarCloseLabel(successMsg);
			this.completeButtonLoading=false;
		  },
		  error: (error: any) => {
		  this.utilityService.displayErrorSnackbar(error);
		  this.completeButtonLoading=false;
		}
	  });
	 
    }
}
  

