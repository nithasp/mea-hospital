import { forkJoin, tap, throwError } from "rxjs";
import { catchError, defaultIfEmpty, finalize } from "rxjs/operators";

import { ChangeDetectorRef, Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from "@angular/core";
import { MatDialog } from "@angular/material/dialog";
import { ActivatedRoute } from "@angular/router";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { PatientDetailsModalComponent } from "@shared/components/feature/patient-details-modal/patient-details-modal.component";
import { PatientVisitPrintModalComponent } from "@shared/components/feature/patient-visit-print-modal/patient-visit-print-modal.component";
import { PaymentTypeDetailDialogWrapperComponent } from "@shared/components/wrapper/payment-type-detail-dialog-wrapper/payment-type-detail-dialog-wrapper.component";
import { AgeDisplayFormatEnum } from "@shared/enums/age-display-format.enum";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { GenderEnum } from "@shared/enums/gender.enum";
import { PatientDetailDrawerEnum } from "@shared/enums/patient-detail-drawer.enum";
import { PaymentTypeEnum } from "@shared/enums/payment-type.enum";
import { getUTCEndOfDay, getUTCStartOfDay } from "@shared/functions/date.functions";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { IPatientNoteCount } from "@shared/models/interfaces/http/INoteAlert";
import { IPDDoctorPatientListViewModel } from "@shared/models/view/ipd-doctor-patient-list.view";
import { PatientViewModel } from "@shared/models/view/patient.view";
import { VisitViewModel } from "@shared/models/view/visit.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { NoteAlertStateService } from "@shared/services/global-services/state/note-alert-state.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { IPDRequestStateService } from "@shared/services/local-services/state/ipd-request-state.service";
import { AppointmentWrapperService } from "@shared/services/local-services/wrapper/appointment-wrapper.service";
import { IpdWrapperService } from "@shared/services/local-services/wrapper/ipd-wrapper.service.";
import { NoteAlertWrapperService } from "@shared/services/local-services/wrapper/note-alert-wrapper.service";
import { PatientWrapperService } from "@shared/services/local-services/wrapper/patient-wrapper.service";
import { IChipSet, IChipStatus } from "@ui/chips/chips.interfaces";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

import { PatientInfoPrintModalComponent } from "../patient-info-print-modal/patient-info-print-modal.component";
import { BedOccupancyEnum } from "@shared/enums/admit-request.enum";
import { OPDRequestStateService } from "@shared/services/local-services/state/opd-request-state.service";
import { OpdVisitTypeEnum } from "@shared/enums/opd-visit-type.enum";
import { Person } from "@shared/models/view/person.view";
import { NameTranslationPipe } from "@shared/pipes/name-translation.pipe";

@Component({
	selector: "app-patient-banner",
	templateUrl: "./patient-banner.component.html",
	styleUrls: ["./patient-banner.component.scss"]
})
export class PatientBannerComponent extends BaseComponent implements OnInit, OnChanges {
	@Input() patientId: string;
	@Input() visitId: string;
	@Input() appointmentId: string;
	@Input() admissionId: number | null;
	@Input() isAppointmentView = false;
	@Input() isViewMode: boolean = true;
	@Input() showAllowVisitRestriction: boolean = true;
	@Input() isNpoChangeable: boolean = false;
	@Input() classRoot: string = "";
  @Input() isBilling: boolean = false;
  @Input() resetOutstanding: boolean = false
	@Output() editClicked = new EventEmitter<void>();
	@Output() printClicked = new EventEmitter<void>();
	@Output() notificationClicked = new EventEmitter<void>();
	@Output() patientDetailResponse = new EventEmitter<PatientViewModel>();
	@Output() patientDetailError = new EventEmitter<any>();
	@Output() patientVisitResponse = new EventEmitter<VisitViewModel>();
	@Output() patientAdmissionResponse = new EventEmitter<IPDDoctorPatientListViewModel>();
	@Output() npoChanged = new EventEmitter<{ npo: number; admissionData: IPDDoctorPatientListViewModel }>();
	@Output() consultVisit = new EventEmitter<VisitViewModel>();
	@Output() loaderStatus: EventEmitter<boolean> = new EventEmitter<boolean>();
	genderEnum = GenderEnum;
	ageDisplayFormatEnum = AgeDisplayFormatEnum;
	patientDetailDrawerEnum = PatientDetailDrawerEnum;
  public opdVisitTypeEnum = OpdVisitTypeEnum;

	isPatientDetailsLoading = true;
	selectedDrawerPanel: string;
	patientDetail: PatientViewModel;
	patientVisitDetail: VisitViewModel;
	patientAdmitDetail: IPDDoctorPatientListViewModel;
	alertNoteCount: number;
	showFullHeight: boolean = true;
	isConcealPatient: boolean = false;
	bedId: number;
	consulted_doctors: IChipSet[];
  depositAmount: number;
  public outstandingAmount: number;
  public isOutStandingLoading: boolean
  private parentVisitId: string | null;
	public opdConsultDoctor: Person | null;
  public doctorNamesChipSet : IChipSet[] = [];
  public visitDoctorLoaded: boolean = false;

	public patientRegPrintOption: Array<AutoCompleteOption<any>>;
	public patientInfoIDOption: Array<AutoCompleteOption<any>>;
	public langEnumOption: Array<AutoCompleteOption<any>>;

	public npoChip: IChipStatus[] = [
		{
			id: "npo",
			value$: this.translocoService.selectTranslate("npo")
		}
	];

	public yesNoChipList: IChipStatus[] = [
		{
			id: 1,
			value$: this.translocoService.selectTranslate("yes")
		},
		{
			id: 0,
			value$: this.translocoService.selectTranslate("no")
		}
	];
	opdVisitId: string | undefined;
	pageConfigV1 = {
		sortField: '',
		sortType: '',
		q: {
			pageSize: 0
		}
	};

	isLoading: boolean;
  visit: VisitViewModel[];

  protected isPreventiveMedicine: boolean = false;
  
  protected readonly OpdVisitTypeEnum = OpdVisitTypeEnum;

	constructor(
		private matDialog: MatDialog,
		private activatedRoute: ActivatedRoute,
		private noteAlertWrapperService: NoteAlertWrapperService,
		private noteAlertStateService: NoteAlertStateService,
		private patientWrapperService: PatientWrapperService,
		private appointmentWrapperService: AppointmentWrapperService,
		private utilityService: UtilityService,
		private translocoService: TranslocoService,
		private sharedWrapperService: SharedWrapperService,
		private ipdWrapperService: IpdWrapperService,
		private ipdRequestStateService: IPDRequestStateService,
    private OpdRequestStateSerVice: OPDRequestStateService,
    private _cdr: ChangeDetectorRef,
    private _nameTranslationPipe: NameTranslationPipe,
	) {
		super();
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes["patientId"] && !changes["patientId"].firstChange) {
			this.fetchData();
		}

		if (
			(changes["visitId"] && !changes["visitId"].firstChange) ||
			(changes["admissionId"] && !changes["admissionId"].firstChange)
		) {
			this.loadPatientData();
		}

    if(!changes['resetOutstanding']?.firstChange && changes["resetOutstanding"] && this.isBilling){
      this.getOutstandingAmount()
    }
	}

	ngOnInit() {
		this.activatedRoute.queryParams
			.pipe(this.pickUntil())
			.subscribe(params => {
				this.bedId = params["bedId"];
				this.parentVisitId = params["parentVisitId"];
				this.opdVisitId= params["opd"]

				if (this.parentVisitId) {
					this.getParentVisitDetails();
				}

				if (this.opdVisitId) {
					this.getPatientOldVisits();
				}
			});
		this.fetchData();
		this.getPatientInfoEnum();
		this.updateAlertCount();
		this.reloadingPatientData();
	}

	private syncCurrentAdmissionData() {
		this.isPatientDetailsLoading = true;
		this.loaderStatus.emit(true);

		this.ipdRequestStateService._currentIPDAdmission$
			.pipe(
				this.pickUntil(),
				finalize(() => (this.isPatientDetailsLoading = false, this.loaderStatus.emit(false)))
			)
			.subscribe(res => {
				if (res) this.patientAdmitDetail = res;
				this.setupConsultedDoctors();
			});
	}

	private setupConsultedDoctors() {
		const doctorName = this.patientAdmitDetail?.doctor_name;
		const uniqueNames = new Set([doctorName]);
		const uniqueConsultedDoctors = this.filterAndMapUniqueDoctors(uniqueNames);
		this.consulted_doctors = [{ id: "chip-1", value: doctorName }, ...uniqueConsultedDoctors];
	}

	private filterAndMapUniqueDoctors(uniqueNames: Set<string>): IChipSet[] {
		return this.patientAdmitDetail?.consulted_doctor?.filter(name => {
			const isNew = !uniqueNames.has(name);
			uniqueNames.add(name);
			return isNew;
		})?.map((name, index) => ({
			id: `chip-${index + 2}`, // Adjust index to start from 2, since doctorName will be chip-1
			value: name
		})) ?? [];
	}

	public fetchData() {
		if (this.patientId) {
			this.getPatientNoteAlertCount();
			this.loadPatientData();
   //   this.getDepositAmount();
  //    this.subscribeDepositAmount();
		}
	}


  public getOutstandingAmount(){
    this.isOutStandingLoading = true
    this._cdr.markForCheck();
    this.patientWrapperService.getOutstandAmount(this.patientDetail.patientId)
    .pipe(this.pickFirstOrUntil()).subscribe(res => {
      this.outstandingAmount = res['Outstanding Amount'];
      this.OpdRequestStateSerVice.setOutStandingAmount(this.outstandingAmount);
      this.isOutStandingLoading = false;
      this._cdr.markForCheck();
    })
  }

  public subscribeDepositAmount(){
    this.OpdRequestStateSerVice.depositAmount$.pipe(this.pickUntil()).subscribe(res => {
      this.depositAmount = res!;
      this._cdr.markForCheck();
    })
  }


  public getDepositAmount(){
    this.patientWrapperService.getDepositAmount(this.patientId).pipe(this.pickFirstOrUntil()).subscribe(res => {
      this.depositAmount = res.amount;
      this.OpdRequestStateSerVice.setDepositAmount(this.depositAmount);
    })
  }

  public getDoctorNamesForChipSet(doctor: Person) : IChipSet[]{
    const chipSetData = {
      id: this._nameTranslationPipe.transform(doctor) as string,
      value: this._nameTranslationPipe.transform(doctor) as string
    }
    if(!this.visitDoctorLoaded){
      this.doctorNamesChipSet.push(chipSetData);
    }else{
      this.doctorNamesChipSet.unshift(chipSetData);
    }
    return this.doctorNamesChipSet;
  }

	public getPatientInfoEnum() {
		forkJoin([
			this.sharedWrapperService.getEnumType({ enum_type: EnumTypesApiEnum.PATIENT_REGISTRATION_PRINT }),
			this.sharedWrapperService.getEnumType({ enum_type: EnumTypesApiEnum.PATIENT_INFO_ID_CARD }),
			this.sharedWrapperService.getEnumType({ enum_type: EnumTypesApiEnum.LANGUAGE_TEMPLATE })
		])
			.pipe()
			.subscribe({
				next: response => {
					this.patientRegPrintOption = response[0] ?? [];
					this.patientInfoIDOption = response[1] ?? [];
					this.langEnumOption = response[2] ?? [];
				}
			});
	}

	loadPatientData() {
		this.isPatientDetailsLoading = true;
		this.loaderStatus.emit(true);

		const patientObs$ = (patientId: string) =>
			this.patientWrapperService
				.getPatient(patientId)
				.pipe(
					tap(patient => {
						this.patientDetail = patient;
						this.patientDetailResponse.emit(patient);
						if(this.isBilling){
							this.getOutstandingAmount();
						}
						this.isConcealPatient = this.patientDetail.isConcealPatient;
					}),
					catchError(err => {
						this.patientDetailError.emit(err);
						return throwError(() => err);
					})
				);

		const visitObs$ = (visitId: string) =>
			this.appointmentWrapperService.getVisitById(visitId).pipe(
				tap(visit => {
					// if (visit.visitOriginValue == "IPD") {
					// 	admissionObs$(visit.admitRequestId as number).subscribe();
					// } else {
						this.isAppointmentView = true;
						this.patientVisitDetail = visit;

            if (this.patientVisitDetail.visitTypeValue === OpdVisitTypeEnum.PREVENTIVE_MEDICINE) {
              this.isPreventiveMedicine = true;
            }

            if(this.parentVisitId && !this.visitDoctorLoaded) {
              this.getDoctorNamesForChipSet(this.patientVisitDetail.doctor);
              this.visitDoctorLoaded = true;
            }
           this.noteAlertStateService.patientVisitDetails$.next(this.patientVisitDetail)
					// }
					this.patientVisitResponse.emit(visit);
				})
			);

		const admissionObs$ = (admissionId: number) =>
			this.ipdWrapperService.getAdmissionById(admissionId).pipe(
				tap(admission => {
          if (this.bedId) {
            admission.bookedBed = admission?.bed.find(bed => bed?.bed_info?.id == this.bedId)!;
          } else {
            admission.bookedBed = admission?.bed.find(bed => bed?.admission_bed_status === BedOccupancyEnum.OCCUPIED)!
          }
					this.patientAdmissionResponse.emit(admission);
					this.patientAdmitDetail = admission;
					this.admissionId = admissionId;
					this.ipdRequestStateService.setCurrentIPDAdmission(admission);
					this.isAppointmentView = false;
				})
			);

		const request = [];

		if (this.admissionId) {
			request.push(admissionObs$(this.admissionId));
		}

		if (this.patientId) {
			request.push(patientObs$(this.patientId));
		}

		if (this.visitId) {
			request.push(visitObs$(this.visitId));
		}

		forkJoin(request)
			.pipe(
				defaultIfEmpty(null),
				this.pickFirstOrUntil(),
				finalize(() => (this.isPatientDetailsLoading = false, this.loaderStatus.emit(false)))
			)
			.subscribe({
				next: () => {},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	private getParentVisitDetails() {
		if(!this.parentVisitId) return;

		this.appointmentWrapperService
			.getVisitById(this.parentVisitId as string)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: res => {
          this.OpdRequestStateSerVice.setCurrentConsultVisit(res)
					this.opdConsultDoctor = res.doctor;
          this.getDoctorNamesForChipSet(this.opdConsultDoctor);
				}
			});
	}

	private getFilters(): ICommonFilters {
		return {
			q: {
				filters: {
					patientIdUlid: this.patientId,
					showInactiveNotes: false,
					validityStartDt: getUTCStartOfDay(),
					validityEndDt: getUTCEndOfDay()
				}
			}
		};
	}

	getPatientNoteAlertCount() {
		if (!this.patientId) {
			return;
		}
		const filters: ICommonFilters = this.getFilters();
		this.noteAlertWrapperService
			.getNoteAlertCount(filters)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: count => {
					this.alertNoteCount = count;
				}
			});
	}

	updateAlertCount() {
		this.noteAlertStateService.noteAlertCountUpdate$.pipe(this.pickUntil()).subscribe({
			next: (data: IPatientNoteCount) => {
				this.alertNoteCount = data.noteCount;
			}
		});
	}

	onEditClick() {
		this.editClicked.emit();
	}

	openPrintModule() {
		if (!this.patientId) {
			return;
		}

		// if (this.isAppointmentView) {
		// 	this.openPatientVisitPrintDialog();
		// 	return;
		// }
		this.openPatientInfoPrintDialog();
	}

	openPatientDialog() {
		if (!this.patientId || this.patientDetail?.isConcealPatient) {
			return;
		}
		this.matDialog.open(PatientDetailsModalComponent, {
			autoFocus: false,
			width: "900px",
			height: "462px",
			data: {
				patientId: this.patientId,
				currentLanguage: this.translocoService.getActiveLang()
			}
		});
	}

	private openPatientInfoPrintDialog() {
		this.matDialog
			.open(PatientInfoPrintModalComponent, {
				autoFocus: false,
				width: "920px",
				hasBackdrop: true,
				data: {
					patient_uuid: this.patientId,
          visit_uuid: this.visitId,
					printMenus: this.patientRegPrintOption,
					patientInfoMenu: this.patientInfoIDOption,
					languageMenu: this.langEnumOption
				}
			})
			.afterClosed()
			.subscribe(result => {});
	}

	private openPatientVisitPrintDialog() {
		this.matDialog.open(PatientVisitPrintModalComponent, {
			autoFocus: false,
			width: "900px",
			height: "462px",
			data: {
				patientId: this.patientId,
				currentLanguage: this.translocoService.getActiveLang()
			}
		});
	}

	togglePatientDrawer(selectedDrawerType: string) {
		if (this.patientDetail?.idUlid) {
			this.noteAlertStateService.onClickDrawerToggle$.next({ patientId: this.patientDetail?.idUlid });
		}
		this.noteAlertStateService.noteAlertDrawerToggle$.next({
			selectedDrawerPanel: selectedDrawerType,
			personId: this.patientDetail?.patientId,
			personDetail: this.patientDetail,
			currentOAId: "",
			appointmentId: this.appointmentId,
			visitId: this.visitId,
			showAllowVisitRestriction: false,
			hasWriteAccess: false,
			isCheckedInTab: false,
			isMergeHistoryLog: false,
			allowVisitRestriction: this.isAppointmentView,
			showFullHeight: this.showFullHeight
		});
	}

	openPaymentTypeDetailDialog(selectedPaymentMethod: IChipSet, patientDetail: PatientViewModel | VisitViewModel) {
		if (selectedPaymentMethod.value !== PaymentTypeEnum.SELF_PAY_SHORT_CODE) {
			this.matDialog.open(PaymentTypeDetailDialogWrapperComponent, {
				autoFocus: false,
				width: "898px",
				height: "405px",
				data: {
					patientId: patientDetail?.idUlid,
					selectedPaymentMethod
				}
			});
		}
	}

	private reloadingPatientData() {
		this.noteAlertStateService.reloadPatientBanner$.pipe(this.pickUntil()).subscribe({
			next: res => {
				this.fetchData();
			}
		});
	}

	public changeAdmissionNpoData(event: number | string | boolean) {
		this.patientAdmitDetail.npo = event as number;

		this.npoChanged.emit({ npo: this.patientAdmitDetail.npo, admissionData: this.patientAdmitDetail });
	}

	getPatientOldVisits() {
		if (!this.patientId || !this.pageConfigV1) return;

		this.pageConfigV1.sortField = "startDatetime";
		this.pageConfigV1.sortType = "desc";
		this.pageConfigV1.q.pageSize = 500;
		this.isLoading = true;

		this.appointmentWrapperService
			.getPatientVisit(this.patientId, this.pageConfigV1)
			.pipe(this.pickFirstOrUntil(), finalize(() => this.isLoading = false))
			.subscribe({
				next: response => {
					this.visit = response;

					const matchingVisit = this.visit.find(v => v.visitIdUlid === this.opdVisitId);
					if (matchingVisit) {
						this.consultVisit.emit(matchingVisit);
					}
				},
				error: err => {
					this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
				}
			});
	}
}
