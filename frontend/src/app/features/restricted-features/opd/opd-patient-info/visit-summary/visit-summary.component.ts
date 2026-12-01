import { Component, OnInit } from "@angular/core";
import { MatDialog } from "@angular/material/dialog";
import { MODAL_WIDTH, MODAL_WIDTH_SM } from "@shared/constants/utility";
import { getCurrentDateTime } from "@shared/functions/date.functions";
import { IChipSet, IChipStatus } from "@ui/chips/chips.interfaces";

import { PrintOptionDialogComponent } from "./print-option-dialog/print-option-dialog.component";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { BaseComponent } from "@shared/components/base/base.component";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { compact, flatten } from "lodash";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { OpdVisitStatusEnum } from "@shared/enums/appointment-status.enum";
import { OpdStaffType } from "@shared/enums/opd-staff.type";
import { Router, ActivatedRoute } from "@angular/router";
import { PrintModalComponent } from "@shared/components/feature/print-modal/print-modal.component";
import { VisitViewModel } from "@shared/models/view/visit.view";
import { finalize, forkJoin } from "rxjs";
import { AgeDisplayFormatEnum } from "@shared/enums/age-display-format.enum";
import { PatientOrderWrapperService } from "@shared/services/local-services/wrapper/patient-order-wrapper.service";
import { OPDRequestStateService } from "@shared/services/local-services/state/opd-request-state.service";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { formatDate } from "@shared/functions/date.functions";
import { DATE_PAYLOAD_FORMAT } from "@shared/constants/date-time";
import { CommonModule } from "@angular/common";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { ButtonComponent } from "@ui/button/button.component";
import { IconComponent } from "@ui/icon/icon.component";
import { TableBaseComponent } from "@ui/tables/table-base/table-base.component";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { UpdateAtInfoV2Component } from "@shared/components/wrapper/update-at-info-v2/update-at-info-v2.component";
import { TextInfoComponent } from "@ui/text/text-info/text-info.component";
import { TextBadgeComponent } from "@ui/text/text-badge/text-badge.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";
import { MatTooltipModule } from "@angular/material/tooltip";
import { PersonComponent } from "@shared/components/wrapper/person/person.component";
import { PatientInfoLayoutComponent } from "../patient-info-layout/patient-info-layout.component";
import { AgePipe } from "@shared/pipes/age.pipe";
import { OpdHttpService } from "@shared/services/local-services/http/opd-http.service";
import { CompanyHttpService } from "@shared/services/local-services/http/company-http.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { PatientOrderHttpService } from "@shared/services/local-services/http/patient-order-http.service";
@Component({
	selector: "app-visit-summary",
	templateUrl: "./visit-summary.component.html",
	styleUrls: ["./visit-summary.component.scss"],
	standalone: true,
	providers: [
		{ provide: TRANSLOCO_SCOPE, useValue: "opd" },
		CompanyHttpService,
		CompanyWrapperService,
		OpdHttpService,
		OpdWrapperService,
		PatientOrderHttpService,
		PatientOrderWrapperService
	],
	imports: [
		CommonModule,
		MatTooltipModule,
		TranslocoModule,
		BlockInfoComponent,
		ButtonComponent,
		IconComponent,
		TableBaseComponent,
		UpdateAtInfoV2Component,
		TextInfoComponent,
		TextBadgeComponent,
		LoaderContentComponent,
		PersonComponent,
		PatientInfoLayoutComponent,
		IsEmptyPipe,
		AgePipe
	]
})
export class VisitSummaryComponent extends BaseComponent implements OnInit {
	lastUpdatedAt = getCurrentDateTime();
	public patientVisit: VisitViewModel | any;
	public placedOrdersList:any;
	public patientOrder:any;
	public examinationNote:any;
  public vitalRangeData: any = [];
  public vitalSignList: any = {};
  public opdVisitStatusEnum = OpdVisitStatusEnum;
  public currentStaffType: string = OpdStaffType.NURSE;
  public opdStaffTypeEnum = OpdStaffType;
  isDoctor: boolean = false;
  public isLoading = true;
  public ageDisplayFormatEnum = AgeDisplayFormatEnum;
	public systematicReviewOptions: Array<AutoCompleteOption<any>>;
  public systematicReviewValueData: any[] = [];
  public systematicReview : {name: string, value: string, abnormalNote: string}[];
  public halfwayIndex : number = 0;
  public dobUnknown:boolean = false;
  public showCompleteVisit:boolean = false;

	constructor(
		private matDialog: MatDialog,
		private opdWrapperService: OpdWrapperService,
		private utilityService: UtilityService,
    private router: Router,
    private patientOrderWrapperService: PatientOrderWrapperService,
    private opdRequestStateService: OPDRequestStateService,
    private sharedWrapperService: SharedWrapperService,
		private _activatedRoute: ActivatedRoute,
  ) {
		super();
		this.showCompleteVisit = this._activatedRoute.snapshot.data["isViewOnly"] === true ? false : true;
	}

	openPrintOptionDialog() {
		this.matDialog
			.open(PrintOptionDialogComponent, {
				autoFocus: false,
				width: MODAL_WIDTH
			})
			.afterClosed();
	}

	chipList: IChipSet[] = [
		{
			id: "chip-1",
			value: "Cholesterol"
		},
		{
			id: "chip-2",
			value: "chip-2"
		}
	];
	chipStatus: IChipStatus[] = [
		{
			id: "status-1",
			value: "Normal",
			status: "active"
		},
		{
			id: "status-2",
			value: "status-2",
			status: "inactive"
		}
	];

	ngOnInit(): void {

    this.opdRequestStateService._currentOPDVisit$.pipe(this.pickUntil()).subscribe(res => {
			if(!res) return;
      this.patientVisit = res;
      const currentDate = formatDate(getCurrentDateTime(), DATE_PAYLOAD_FORMAT) as string;
      const dobStr = formatDate(this.patientVisit?.dateOfBirth,DATE_PAYLOAD_FORMAT) as string;
      this.dobUnknown = (currentDate === dobStr ) ? true : false;
      this.getEnumData();
      this.currentStaffType = this.opdRequestStateService.getCurrentOpdStaffType();
      this.getExaminationNote();
      this.fetchPlacedOrders();
      this.getVitalRangeData();
    });

    if(this.router.url.includes("doctor-opd")){ //TODO: For validating its doctor or nurse login
      this.isDoctor = true;
    }
	}

  private getEnumData() {
		const systematicReview: ICommonFiltersV2 = { enum_type: EnumTypesApiEnum.SYSTEMATIC_REVIEW };
		const systematicReviewValues: ICommonFiltersV2 = { enum_type: EnumTypesApiEnum.SYSTEMATIC_REVIEW_VALUES };

		forkJoin([
			this.sharedWrapperService.getEnumType(systematicReview),
			this.sharedWrapperService.getEnumType(systematicReviewValues)
		])
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: ([resp1, resp2]) => {
					this.systematicReviewOptions = resp1 ?? [];
					resp2.forEach(_x => {
						this.systematicReviewValueData.push({
							value: _x.id,
							label: _x.value.toString()
						});
					});
				}
			});
	}

  public get showCompletevisitButton(): boolean {
    return (this.patientVisit?.visitStatusValue === this.opdVisitStatusEnum.DOCTOR_COMPLETE && this.currentStaffType === this.opdStaffTypeEnum.DOCTOR) || this.patientVisit?.visitStatusValue === this.opdVisitStatusEnum.COMPLETED || this.isDoctor;
  }

	public getExaminationNote(): void {
		this.isLoading = true;
		this.opdWrapperService
			.getExaminationNote(this.patientVisit.visitIdUlid)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.examinationNote = response;
          this.setSystematicReviewValues();
          if (response?.vitals && response.vitals?.length) {
						this.vitalSignList = response.vitals[0];
					}
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

  setSystematicReviewValues(){
    if(this.examinationNote.systematic_review.length % 2 == 1){
      this.halfwayIndex = (Math.min(this.examinationNote.systematic_review.length, 14)/2) + 1;
    }else{
      this.halfwayIndex = Math.min(this.examinationNote.systematic_review.length, 14)/2;
    }

    this.systematicReview = this.examinationNote.systematic_review.map((review: { label_id: number; value_id: number; abnormal_note: string }) => {
      const nameOption = this.systematicReviewOptions.find(option => option.id == review.label_id)!;
      const name = nameOption.value;
      const valueOption = this.systematicReviewValueData.find(option => option.value == review.value_id)
      const value = valueOption.label;

      return {name, value, abnormalNote : review.abnormal_note};
    })
  }

  public getVitalRangeData(){
    this.opdWrapperService.getVitalRangeData({}).pipe(
      this.pickFirstOrUntil(),
    )
    .subscribe({
      next: response => {
        if (!response) return;
        this.vitalRangeData = response;
      },
      error: err => this.utilityService.displayErrorSnackbar(err)
    });
  }

  public validateRange(formValue: number, key: string){
    const pattern = new RegExp(key, 'i');
    let rangeData = this.vitalRangeData.find((vital: any)=>  pattern.test(vital.alert_name) );
    if(rangeData && formValue && !isNaN(formValue)){
      return (formValue >= Number(rangeData.min_range)) && (formValue <= Number(rangeData.max_range)) ? false : true;
    }
    return false;
  }

	private flattenArray(ordersList: any[]) {
		return compact(flatten(ordersList));
	}

	public fetchPlacedOrders() {
		this.isLoading = true;
		this.placedOrdersList = [];
		this.patientOrderWrapperService
			.getPlacedPatientOrders(this.patientVisit.visitIdUlid, {
				search_in: "lab,radiology,supply,service,medication,nutrition",
				search_text: ""
			})
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: res => {
					if(res){
						this.placedOrdersList = res.content ?? [];
						const result = {
							...this.placedOrdersList[0],
							organization_uuid: this.patientVisit.organizationIdUlid,
							radiology: this.flattenArray(this.placedOrdersList.map((row:any) => row.radiology)),
							lab: this.flattenArray(this.placedOrdersList.map((row:any) => row.lab)),
							nutrition: this.flattenArray(this.placedOrdersList.map((row:any) => row.nutrition)),
							service: this.flattenArray(this.placedOrdersList.map((row:any) => row.procedure)),
							supply: this.flattenArray(this.placedOrdersList.map((row:any) => row.supply)),
							medication: this.flattenArray(this.placedOrdersList.map((row:any) => row.medication))
						};
						this.placedOrdersList = result;
					}
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}
  public openPrintModal() {
    const dialogRef = this.matDialog.open(PrintModalComponent, {
        autoFocus: false,
        width: MODAL_WIDTH_SM,
        data: {
            fetchApi: this.printVisitSummaryReport,
            filters: {
                visitUUID: this.patientVisit.visitIdUlid,
            },
            showPrintLang: true
        }
    });

    dialogRef
    .afterOpened()
    .pipe()
    .subscribe(res => dialogRef.componentInstance.previewSelectedPDF());
}

  public printVisitSummaryReport = (filters: { visitUUID: string }) => {
    return this.opdWrapperService.printVisitSummaryReport(filters);
  };

}
